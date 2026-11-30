import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Tokens } from '../stories/tokens/model';

// DD-039's type rules, checked on the tokens and on every component's CSS: whole-pixel sizes
// from one ramp, nothing under 11px, no 700 weight, and no letter spacing or uppercase outside
// the titles.
const root = new URL('..', import.meta.url).pathname;
const tokenDir = join(root, 'src/tokens');
const tokens = new Tokens(...readdirSync(tokenDir).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(tokenDir, f), 'utf8')));
const RAMP = [11, 12, 13, 15, 18, 20, 24];

function files(path: string): string[] {
  const full = join(root, path);
  if (statSync(full).isFile()) return [path];
  return readdirSync(full).flatMap((f) => files(join(path, f)));
}
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const SOURCES = [...files('src/tailwind'), ...files('src/tokens'), ...files('src/components')].filter((f) => /\.(css|tsx?)$/.test(f));
const sources = SOURCES.map((f) => [f, strip(readFileSync(join(root, f), 'utf8'))] as const);

/** Every value a source sets for a property, CSS (font-size: x) or React style (fontSize: x). */
function values(css: string, jsx: string): string[] {
  const out: string[] = [];
  for (const [f, text] of sources) {
    const re = f.endsWith('.css') ? new RegExp(`(?<![\\w-])${css}\\s*:\\s*([^;}\\n]+)`, 'g') : new RegExp(`\\b${jsx}\\s*:\\s*([^,}\\n]+)`, 'g');
    for (const m of text.matchAll(re)) out.push(`${f}: ${m[1].trim()}`);
  }
  return out;
}

describe('type (DD-039)', () => {
  it('has one size ramp, whole pixels only, each token named by its size', () => {
    const sizes = [...tokens.decls].filter(([n]) => n.startsWith('--fs-'));
    expect(sizes.map(([n]) => n)).toEqual(RAMP.map((n) => `--fs-${n}`));
    for (const [n, v] of sizes) expect(v, n).toBe(`${n.slice(5)}px`);
  });

  it('has no 700 weight: titles are 600, meta 450', () => {
    const weights = [...tokens.decls].filter(([n]) => n.startsWith('--fw-'));
    expect(Object.fromEntries(weights)).toEqual({ '--fw-regular': '400', '--fw-book': '450', '--fw-medium': '500', '--fw-semibold': '600' });
  });

  it("sets each component's font size from the ramp, never under 11px or between pixels", () => {
    const bad = values('font-size', 'fontSize').filter((v) => {
      const value = v.slice(v.indexOf(': ') + 2).replace(/^'|'$/g, '');
      const ok = (x: string) => /^var\(--fs-\d+\)$/.test(x) || x === 'inherit';
      // A React size may pick one of two values: size >= 24 ? 'var(--fs-12)' : 'var(--fs-11)'.
      const parts = value.includes('?') ? value.split(/[?:]/).slice(1).map((p) => p.trim().replace(/^'|'$/g, '')) : [value];
      return !parts.every(ok);
    });
    expect(bad).toEqual([]);
  });

  it("sets each component's font weight from a weight token, never 700 or bold", () => {
    const bad = values('font-weight', 'fontWeight').filter((v) => !/: var\(--fw-[a-z]+\)$/.test(v));
    expect(bad).toEqual([]);
  });

  it('sets no letter spacing and no uppercase in a component: labels are sentence case', () => {
    expect(values('letter-spacing', 'letterSpacing').filter((v) => !/: inherit$/.test(v))).toEqual([]);
    expect(values('text-transform', 'textTransform').filter((v) => /uppercase/.test(v))).toEqual([]);
  });

  it('writes no bold, uppercase, tracking or arbitrary size class in @apply or className', () => {
    const BAD = /(?<![\w-])(font-bold|font-black|uppercase|tracking-[\w-]+|text-\[[^\]]*\])(?![\w-])/g;
    const scanned = [...SOURCES, ...files('stories').filter((f) => /\.tsx?$/.test(f))].map((f) => [f, readFileSync(join(root, f), 'utf8')] as const);
    const found: string[] = [];
    for (const [f, text] of scanned) {
      const lists = f.endsWith('.css')
        ? [...text.matchAll(/@apply\s+([^;]+);/g)].map((m) => m[1])
        : [...text.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{'([^']*)'\})/g)].map((m) => m[1] ?? m[2] ?? m[3]);
      for (const list of lists) for (const m of list.matchAll(BAD)) found.push(`${f}: ${m[1]}`);
    }
    expect(scanned.length).toBeGreaterThan(30);
    expect(found).toEqual([]);
  });

  it("puts every text style in the theme on the ramp, at a weight that is not 700", () => {
    const theme = strip(readFileSync(join(root, 'src/tailwind/theme.css'), 'utf8'));
    const styles = [...theme.matchAll(/^\s*--text-([a-z]+):\s*([^;]+);/gm)].filter(([, n]) => n !== '*');
    expect(styles.length).toBeGreaterThan(10);
    for (const [, n, v] of styles) expect(v, `text-${n}`).toMatch(/^var\(--fs-(11|12|13|15|18|20|24)\)$/);
    for (const [, n, v] of theme.matchAll(/--text-([a-z]+)--font-weight:\s*([^;]+);/g)) expect(tokens.resolve(v), `text-${n}`).not.toBe('700');
  });
});
