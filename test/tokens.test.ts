import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import {
  COLOR_LITERAL,
  LEVELS,
  NO_META,
  PAIRS,
  ROLE_GROUPS,
  SURFACES,
  TEXT_ROLES,
  Tokens,
  contrast,
  lch,
  luminance,
  pairBackground,
  parseColor,
  parseDecls,
  stepOf,
} from '../stories/tokens/model';

const dir = new URL('../src/tokens/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.css'));
const css = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]));
const tokens = new Tokens(...Object.values(css));
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');

describe('colour tokens', () => {
  it('name each role like its class: --bg-*, --border-*, --text-*, --decoration-*, --outline-*', () => {
    for (const r of tokens.roles().filter((r) => !r.startsWith('--shadow') && !r.startsWith('--glow')))
      expect(r, r).toMatch(/^--(bg|border|text|decoration|outline)-[a-z0-9-]+$/);
  });

  it('hold colour literals only in scale steps', () => {
    for (const [file, text] of Object.entries(css)) {
      const outside = strip(text).replace(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi, (decl, name: string) => (stepOf(name, '') ? '' : decl));
      const literals = outside.replace(/@import[^;]+;|var\(--[a-z0-9-]+\)/g, '').match(COLOR_LITERAL) ?? [];
      expect(literals, file).toEqual([]);
    }
  });

  it('make each scale step one colour, and point each role at a step', () => {
    for (const s of tokens.steps()) expect(parseColor(s.value), s.name).not.toBeNull();
    const colorRoles = [...tokens.decls.keys()].filter((n) => !stepOf(n, '') && parseColor(tokens.resolve(`var(${n})`)));
    expect(colorRoles.length).toBeGreaterThan(40);
    for (const r of colorRoles) expect(tokens.stepFor(r), r).toBeDefined();
  });

  it('show every colour role on the colour page, once', () => {
    const shown = ROLE_GROUPS.flatMap((g) => g.roles);
    expect([...shown].sort()).toEqual(tokens.roles().filter((r) => !r.startsWith('--shadow') && !r.startsWith('--glow')).sort());
  });

  it('make an alpha step its solid step at that opacity', () => {
    for (const s of tokens.steps().filter((s) => s.alpha !== undefined)) {
      const c = parseColor(s.value)!;
      expect(c.a, s.name).toBeCloseTo(s.alpha! / 100, 5);
      if (s.scale === 'black') expect([c.r, c.g, c.b], s.name).toEqual([0, 0, 0]);
      else {
        const solid = parseColor(tokens.decls.get(`--${s.scale}-${s.step}`) ?? '');
        expect(solid, `--${s.scale}-${s.step}`).not.toBeNull();
        expect([c.r, c.g, c.b], s.name).toEqual([solid!.r, solid!.g, solid!.b]);
      }
    }
  });

  it('number the solid steps of each scale from dark to light', () => {
    const solids = tokens.steps().filter((s) => s.step !== undefined && s.alpha === undefined);
    for (const scale of new Set(solids.map((s) => s.scale))) {
      const steps = solids.filter((s) => s.scale === scale).sort((a, b) => a.step! - b.step!);
      const lum = steps.map((s) => luminance(parseColor(s.value)!));
      expect(lum, scale).toEqual([...lum].sort((a, b) => a - b));
      if (scale === 'gray') expect(steps.map((s) => s.step)).toEqual(steps.map((_, i) => i + 1));
      else expect(steps.every((s) => s.step! >= 1 && s.step! <= 12), scale).toBe(true);
    }
  });
});

describe('surfaces (DD-039)', () => {
  it('are four levels at L* 4.5, 8.5, 12.5 and 16.5, near-neutral at hue 275', () => {
    const want = [4.5, 8.5, 12.5, 16.5];
    LEVELS.forEach((level, i) => {
      const [L, C] = lch(tokens.color(level));
      expect(L, level).toBeCloseTo(want[i], 0);
      // Chroma 1.5 or less, give or take the rounding of an 8-bit value this dark.
      expect(C, level).toBeLessThan(2);
    });
  });

  it('give each level one hover fill: the next level up, and one step above floating', () => {
    const hovers = ['--bg-app-hover', '--bg-panel-hover', '--bg-card-hover', '--bg-floating-hover'];
    hovers.slice(0, 3).forEach((h, i) => expect(tokens.stepFor(h), h).toBe(tokens.stepFor(LEVELS[i + 1])));
    const [top] = lch(tokens.color('--bg-floating-hover'));
    expect(top).toBeGreaterThan(lch(tokens.color('--bg-floating'))[0] + 3);
  });

  it('map every background a surface uses onto a level or a hover fill', () => {
    const levelSteps = new Set([...LEVELS, '--bg-floating-hover'].map((l) => tokens.stepFor(l)));
    for (const bg of ['--bg-sunken', '--bg-sidebar', '--bg-rail', '--bg-overlay', '--bg-card-dim', '--bg-input', '--bg-modal', '--bg-toast'])
      expect(levelSteps.has(tokens.stepFor(bg)), bg).toBe(true);
  });

  it('give an input a visible border, at L* 20 or more', () => {
    expect(lch(tokens.color('--border-input'))[0]).toBeGreaterThanOrEqual(20);
  });
});

describe('contrast', () => {
  // The findings TOKENS.md states. A colour change that moves a pair across 4.5:1 fails here,
  // and the doc changes with it.
  const failsAA = (fg: string, bg: string) => contrast(tokens.color(fg), tokens.color(bg)) < 4.5;

  it('text-primary, text-reading and text-secondary pass AA on every surface', () => {
    for (const fg of ['--text-primary', '--text-reading', '--text-secondary'])
      for (const bg of SURFACES) expect(failsAA(fg, bg), `${fg} on ${bg}`).toBe(false);
  });

  it('text-muted, the meta grey, passes AA on every surface it sits on (DD-039)', () => {
    for (const bg of SURFACES.filter((b) => !NO_META.includes(b))) expect(failsAA('--text-muted', bg), `--text-muted on ${bg}`).toBe(false);
    expect(NO_META).toEqual(['--bg-floating-hover', '--bg-fill']);
  });

  it('text-faint fails AA on every surface: it is for placeholders and disabled text only', () => {
    for (const bg of SURFACES) expect(failsAA('--text-faint', bg), `--text-faint on ${bg}`).toBe(true);
    expect(TEXT_ROLES).toEqual(['--text-primary', '--text-reading', '--text-secondary', '--text-muted', '--text-faint']);
  });

  it('a selected row or card lifts its meta text: secondary on the panel and a card, primary on a floating surface (DD-041)', () => {
    const onTint = (fg: string, bg: string) => contrast(tokens.color(fg), pairBackground(tokens, { bg, tint: '--bg-selected' }));
    for (const bg of ['--bg-panel', '--bg-card']) expect(onTint('--text-secondary', bg), bg).toBeGreaterThanOrEqual(4.5);
    expect(onTint('--text-primary', '--bg-floating')).toBeGreaterThanOrEqual(4.5);
    // Why the lift: the meta grey fails on the tint, and secondary fails on a floating surface.
    expect(onTint('--text-muted', '--bg-card')).toBeLessThan(4.5);
    expect(onTint('--text-secondary', '--bg-floating')).toBeLessThan(4.5);
    // Every selected pair is in PAIRS, so the colour pairs test covers all three surfaces.
    const selected = PAIRS.filter((p) => / selected/.test(p.use) && p.tint === '--bg-selected' && /^(ListRow|Card)/.test(p.use)).map((p) => p.bg);
    expect(selected.sort()).toEqual(['--bg-card', '--bg-floating', '--bg-panel']);
  });

  it("ListRow's inset focus line passes 3:1 on a row's hover fill and on the selection tint (DD-041)", () => {
    const line = tokens.color('--outline-focus');
    for (const bg of ['--bg-panel-hover', '--bg-card-hover', '--bg-floating-hover']) expect(contrast(line, tokens.color(bg)), bg).toBeGreaterThanOrEqual(3);
    for (const bg of ['--bg-panel', '--bg-card', '--bg-floating']) expect(contrast(line, pairBackground(tokens, { bg, tint: '--bg-selected' })), bg).toBeGreaterThanOrEqual(3);
  });

  it("StatusDot's drawn shapes pass 3:1 on every surface level, its hover fill and the selection tint (DD-042, WCAG 1.4.11)", () => {
    // The colours status-shape-* sets in src/tailwind/core.css: the meta grey, the accent for done,
    // green for live.
    const levels = ['--bg-app', '--bg-panel', '--bg-card', '--bg-floating'];
    for (const fg of ['--text-muted', '--text-accent', '--bg-green']) {
      for (const bg of [...levels, '--bg-app-hover', '--bg-panel-hover', '--bg-card-hover', '--bg-floating-hover'])
        expect(contrast(tokens.color(fg), tokens.color(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(3);
      for (const bg of levels) expect(contrast(tokens.color(fg), pairBackground(tokens, { bg, tint: '--bg-selected' })), `${fg} on ${bg} selected`).toBeGreaterThanOrEqual(3);
    }
  });

  it('the colour pairs in use: these fail AA', () => {
    const failing = PAIRS.filter((p) => contrast(tokens.color(p.fg), pairBackground(tokens, p)) < 4.5).map((p) => p.use);
    expect(failing).toEqual(['Button danger']);
  });
});

it('parseDecls reads declarations in order, without comments', () => {
  expect(parseDecls(':root { /* --x: 1; */ --a: #fff; --b: var(--a); }')).toEqual([
    { name: '--a', value: '#fff' },
    { name: '--b', value: 'var(--a)' },
  ]);
});
