// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { renderHtml, samples } from './samples';

// A Tailwind app that adds Bob with one import (DD-031), built the way @tailwindcss/vite builds
// it: compile the app's CSS, scan the sources it names, build the candidates. The app's own
// files are left out, so every Bob class in the output was found through Bob's `@source`.
// `px-8` stands in for a utility the app uses.
const APP_CSS = `
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
@import "@terjeballestad/bob/tailwind.css";
@source inline("px-8");
`;

async function buildApp(extra: string[] = []) {
  const compiler = await compile(APP_CSS, { base: process.cwd(), onDependency: () => {} });
  const scanner = new Scanner({ sources: compiler.sources });
  return compiler.build([...scanner.scan(), ...extra]);
}

// Base UI's own classes (base-ui-disable-scrollbar) come with Base UI's own <style>.
const classesOf = (html: string) =>
  [...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c && !c.startsWith('base-ui-'));

describe('the Tailwind entry', () => {
  it("builds every class Bob's components render, from Bob's built JS", async () => {
    const css = await buildApp();
    const missing: string[] = [];
    for (const [name, sample] of Object.entries(samples)) {
      for (const cls of classesOf(renderHtml(sample()))) {
        if (!css.includes(`.${cls} {`) && !css.includes(`.${cls}:`)) missing.push(`${name}: ${cls}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("puts Bob's classes with the app's utilities, so a utility after them wins", async () => {
    const css = await buildApp();
    const utilities = css.slice(css.indexOf('@layer utilities {'));
    expect(utilities.indexOf('.btn-md {')).toBeGreaterThan(0);
    expect(utilities.indexOf('.px-8 {')).toBeGreaterThan(utilities.indexOf('.btn-md {'));
  });

  // Button's icon rule (:has, specificity 0,4,0) sets only a variable, so no Bob rule that pads a
  // button outranks an app's single-class px-* or pl-*, and those come later (DD-041 review).
  it("lets an app's padding class win over a Button's padding, with an icon too", async () => {
    const css = await buildApp(['pl-6', 'px-6']);
    const utilities = css.slice(css.indexOf('@layer utilities {'));
    const rules = [...utilities.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ at: m.index!, sel: m[1].trim(), body: m[2] }));
    const padders = rules.filter((r) => /\.btn/.test(r.sel) && /(^|[\s;])padding(-left|-inline|-inline-start)?\s*:/.test(r.body));
    expect(padders.map((r) => r.sel).sort()).toEqual(['.btn-md', '.btn-sm', '.btn-text', '.btn-xs']);
    for (const app of ['.pl-6', '.px-6']) {
      const at = rules.find((r) => r.sel === app)!.at;
      for (const r of padders) expect(at, `${app} after ${r.sel}`).toBeGreaterThan(r.at);
    }
  });

  // A modifier class sets some of the same properties as its base class, so it must come
  // later in the stylesheet. Tailwind sorts utilities by its own rules, not by file order.
  const ORDER: [string, string][] = [
    ['btn', 'btn-primary'], ['btn', 'btn-secondary'], ['btn', 'btn-ghost'], ['btn', 'btn-danger-ghost'], ['btn', 'btn-danger-tint'], ['btn', 'btn-text'],
    ['btn', 'btn-xs'], ['btn', 'btn-sm'], ['btn', 'btn-md'],
    ['chip', 'chip-mono'], ['card', 'card-action'], ['seg-opt', 'seg-active'], ['search', 'search-expand'], ['toast', 'toast-error'], ['nav-row', 'nav-row-active'],
  ];
  const ruleAt = (css: string, cls: string) => css.search(new RegExp(`\\.${cls}\\s*\\{`));

  it('writes each modifier class after its base class, in the app build and in bob.css', async () => {
    for (const css of [await buildApp(), readFileSync('dist/bob.css', 'utf8')]) {
      for (const [base, mod] of ORDER) {
        expect(ruleAt(css, base), base).toBeGreaterThan(-1);
        expect(ruleAt(css, mod), `${mod} after ${base}`).toBeGreaterThan(ruleAt(css, base));
      }
    }
  });

  it('writes no theme variable that refers to itself', async () => {
    const css = await buildApp();
    expect(css).not.toMatch(/(--[\w-]+):\s*var\(\1\)/);
  });

  it("the precompiled stylesheet holds Bob's classes in the base layer, under an app's utilities", () => {
    const sheet = readFileSync('dist/bob.css', 'utf8');
    const start = sheet.indexOf('@layer base{');
    let depth = 0;
    let end = start;
    for (let i = start; i < sheet.length; i++) {
      if (sheet[i] === '{') depth++;
      if (sheet[i] === '}' && --depth === 0) {
        end = i;
        break;
      }
    }
    const layer = sheet.slice(start, end);
    const outside = sheet.slice(0, start) + sheet.slice(end);
    for (const rule of [':root{', '.btn{', '.btn-md{', '.chip{']) expect(layer).toContain(rule);
    // Outside the layer: only the webfont import and Tailwind's @property fallbacks.
    expect(outside.match(/(^|})\.[\w-]+[{:]/g)).toBeNull();
  });

  it('makes each colour role one class of its own property, and each scale step a class of every utility (DD-033)', async () => {
    const yes: [string, string][] = [
      ['bg-card', 'background-color: var(--bg-card)'],
      ['text-primary', 'color: var(--text-primary)'],
      ['text-reading', 'color: var(--text-reading)'],
      ['border-subtle', 'border-color: var(--border-subtle)'],
      ['decoration-strike', 'text-decoration-color: var(--decoration-strike)'],
      ['outline-focus', 'outline-color: var(--outline-focus)'],
      ['bg-gray-3', 'background-color: var(--gray-3)'],
      ['text-indigo-9', 'color: var(--indigo-9)'],
      ['text-indigo-10', 'color: var(--indigo-10)'],
      ['border-red-9-a50', 'border-color: var(--red-9-a50)'],
      ['text-white', 'color: var(--white)'],
    ];
    const no = ['text-card', 'bg-primary', 'border-primary', 'bg-gray-500', 'text-text-2', 'bg-surface-card', 'border-border'];
    const css = await buildApp([...yes.map(([c]) => c), ...no]);
    for (const [cls, decl] of yes) {
      const rule = css.match(new RegExp(`\\.${cls} \\{([^}]*)\\}`))?.[1] ?? '';
      expect(rule.trim(), cls).toBe(`${decl};`);
    }
    for (const cls of no) expect(css, cls).not.toContain(`.${cls} {`);
    // Clearing the default palette keeps the colour keywords.
    const keywords = await buildApp(['bg-transparent', 'text-current', 'border-transparent']);
    for (const cls of ['bg-transparent', 'text-current', 'border-transparent']) expect(keywords, cls).toContain(`.${cls} {`);
  });

  // DD-038: one class sets the whole style. [class, font size, line height, letter spacing, weight];
  // null leaves the property to the parent. Each value reads a Bob token, except `normal`.
  const STYLES: [string, string, string, string | null, string | null][] = [
    ['text-micro', '--fs-11', 'normal', null, '--fw-medium'],
    ['text-tiny', '--fs-12', 'normal', null, '--fw-book'],
    ['text-id', '--fs-12', 'normal', null, '--fw-book'],
    ['text-label', '--fs-12', 'normal', null, '--fw-medium'],
    ['text-caption', '--fs-12', 'normal', null, '--fw-book'],
    ['text-note', '--fs-12', '--lh-note', null, '--fw-book'],
    ['text-figure', '--fs-12', 'normal', null, '--fw-semibold'],
    ['text-body', '--fs-13', 'normal', null, null],
    ['text-subhead', '--fs-13', 'normal', null, '--fw-semibold'],
    ['text-item', '--fs-13', 'normal', null, '--fw-medium'],
    ['text-base', '--fs-13', 'normal', null, null],
    ['text-heading', '--fs-13', 'normal', null, '--fw-semibold'],
    ['text-prose', '--fs-15', '--lh-prose', null, null],
    ['text-title', '--fs-15', '--lh-heading', '--ls-heading', '--fw-semibold'],
    ['text-headline', '--fs-18', '--lh-heading', '--ls-heading', '--fw-semibold'],
    ['text-display', '--fs-24', '--lh-heading', '--ls-heading', '--fw-semibold'],
  ];
  const v = (t: string) => (t.startsWith('--') ? `var(${t})` : t);

  it("makes each of Bob's text styles one class that sets size, line height, letter spacing and weight (DD-038)", async () => {
    const css = await buildApp([...STYLES.map(([c]) => c), 'tracking-heading', 'tracking-label', 'text-doc', 'text-primary', 'text-muted']);
    for (const [cls, size, lh, ls, fw] of STYLES) {
      const decls = [
        `font-size: ${v(size)};`,
        `line-height: var(--tw-leading, ${v(lh)});`,
        ls && `letter-spacing: var(--tw-tracking, ${v(ls)});`,
        fw && `font-weight: var(--tw-font-weight, ${v(fw)});`,
      ].filter(Boolean);
      const rule = css.match(new RegExp(`\\.${cls} \\{([^}]*)\\}`))?.[1] ?? '';
      expect(rule.trim().replace(/\s+/g, ' '), cls).toBe(decls.join(' '));
    }
    // tracking-heading stays; 2.0 removes tracking-label and text-doc. A colour role next to the
    // styles stays a colour.
    for (const cls of ['tracking-label', 'text-doc']) expect(css, cls).not.toContain(`.${cls} {`);
    for (const [cls, decls] of [
      ['tracking-heading', '--tw-tracking: var(--ls-heading); letter-spacing: var(--ls-heading);'],
      ['text-primary', 'color: var(--text-primary);'],
      ['text-muted', 'color: var(--text-muted);'],
    ]) {
      const rule = css.match(new RegExp(`\\.${cls} \\{([^}]*)\\}`))?.[1] ?? '';
      expect(rule.trim().replace(/\s+/g, ' '), cls).toBe(decls);
    }
    // Every style in the theme is in the table above.
    const theme = readFileSync('src/tailwind/theme.css', 'utf8');
    const keys = [...theme.matchAll(/^\s*--text-([a-z]+):/gm)].map((m) => `text-${m[1]}`);
    expect(keys.sort()).toEqual(STYLES.map(([c]) => c).sort());
    // No style key is a colour key: a class with both would lose its font size (DD-033).
    const colours = new Set([...theme.matchAll(/--text-color-([\w-]+):/g)].map((m) => m[1]));
    for (const [cls] of STYLES) expect(colours.has(cls.slice(5)), cls).toBe(false);
    // Tailwind's own sizes are cleared, as its colours and radii are: only Bob's styles build.
    // Bob's colour roles in the text namespace stay. The leading-* classes stay Tailwind's.
    const defaults = ['xs', 'sm', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl'].map((k) => `text-${k}`);
    const tw = await buildApp([...defaults, 'text-primary', 'leading-loose']);
    for (const cls of defaults) expect(tw, cls).not.toContain(`.${cls} {`);
    expect(tw).not.toMatch(/--text-(xs|sm|lg|\d?xl)(--line-height)?:/);
    expect(tw).toContain('.text-primary {');
    expect(tw).toMatch(/--leading-loose: 2;/);
  });

  it("sets ListRow's title with text-item, in the app build and in bob.css (1.3)", async () => {
    const item = 'font-size: var(--fs-13); line-height: var(--tw-leading, normal); font-weight: var(--tw-font-weight, var(--fw-medium));';
    const flat = (r: string) => r.replace(/\s+/g, ' ').replace(/ ?([:;,]) ?/g, '$1 ').trim().replace(/;?$/, ';');
    for (const css of [await buildApp(), readFileSync('dist/bob.css', 'utf8')]) {
      const rule = (cls: string) => flat(css.match(new RegExp(`\\.${cls} ?\\{([^}]*)\\}`))?.[1] ?? '');
      expect(rule('list-row-title').startsWith(flat(item)), 'list-row-title').toBe(true);
    }
  });

  it("makes each of Bob's shadows a shadow-* class that reads its token, and drops 1.x's floating shadows", async () => {
    const names = ['card', 'floating', 'panel', 'button', 'dialog'];
    const css = await buildApp(names.map((n) => `shadow-${n}`));
    const layout = readFileSync('src/tokens/layout.css', 'utf8');
    for (const n of names) {
      expect(layout, `--shadow-${n}`).toMatch(new RegExp(`--shadow-${n}:`));
      expect(css, `shadow-${n}`).toMatch(new RegExp(`\\.shadow-${n} \\{\\s*--tw-shadow: var\\(--shadow-${n}\\);`));
    }
    const gone = await buildApp(['shadow-toast', 'shadow-popup', 'shadow-modal', 'shadow-overlay']);
    for (const n of ['toast', 'popup', 'modal', 'overlay']) expect(gone, `shadow-${n}`).not.toContain(`.shadow-${n} {`);
  });

  it("owns the radius scale: Tailwind's radii are cleared, and rounded-md is Bob's 6px (DD-038, DD-039)", async () => {
    const yes: [string, string][] = [
      ['rounded', '--radius'],
      ['rounded-xs', '--radius-xs'],
      ['rounded-sm', '--radius-sm'],
      ['rounded-md', '--radius'],
      ['rounded-lg', '--radius-lg'],
      ['rounded-xl', '--radius-xl'],
      ['rounded-btn', '--radius-btn'],
      ['rounded-chip', '--radius-chip'],
      ['rounded-kbd', '--radius-kbd'],
    ];
    const no = ['rounded-2xl', 'rounded-3xl', 'rounded-4xl'];
    const css = await buildApp([...yes.map(([c]) => c), ...no, 'rounded-full', 'rounded-none']);
    for (const [cls, token] of yes) {
      const rule = css.match(new RegExp(`\\.${cls} \\{([^}]*)\\}`))?.[1] ?? '';
      expect(rule.trim(), cls).toBe(`border-radius: var(${token});`);
    }
    for (const cls of no) expect(css, cls).not.toContain(`.${cls} {`);
    expect(css).toContain('.rounded-full {');
    expect(css).toContain('.rounded-none {');
    // Tailwind's own radius values are not written: an app gets only Bob's.
    expect(css).not.toMatch(/--radius-(md|lg|xl): 0\./);
  });

  it("lets an app's font, size, colour and tracking utilities win over btn-text", async () => {
    const css = await buildApp(['text-tiny', 'text-muted', 'font-mono', 'tracking-heading', 'uppercase']);
    for (const cls of ['text-tiny', 'text-muted', 'font-mono', 'tracking-heading', 'uppercase'])
      expect(ruleAt(css, cls), `${cls} after btn-text`).toBeGreaterThan(ruleAt(css, 'btn-text'));
  });

  it("makes Bob's animations theme keys: animate-* classes, with a keyframe only when used", async () => {
    const plain = await buildApp();
    // Bob's components use the live pulse and toast-in, under motion-safe.
    expect(plain).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.status-dot-live \{\s*animation: var\(--animate-live\)/);
    expect(plain).toContain('@keyframes live-pulse');
    expect(plain).not.toContain('@keyframes card-in');
    const app = await buildApp(['animate-card-in', 'animate-slide-in', 'animate-slide-out', 'animate-modal-in', 'animate-pulse']);
    expect(app).toContain('.animate-card-in {');
    for (const k of ['card-in', 'slide-in', 'slide-out', 'modal-in']) expect(app).toContain(`@keyframes ${k}`);
    // Tailwind's animate-pulse keeps its own keyframe: Bob does not define one named pulse.
    expect(app.match(/@keyframes pulse \{[\s\S]*?\n {2}\}/)?.[0]).toContain('opacity: 0.5');
  });
});
