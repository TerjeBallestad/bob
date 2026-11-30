// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { Activity, Inbox, Plus } from 'lucide-react';
import * as Bob from '@terjeballestad/bob';
import { renderHtml } from './samples';
import { readFileSync } from 'node:fs';
import { declarations } from './render.test';

const css = () => readFileSync('dist/bob.css', 'utf8');

const host = (el: JSX.Element) => {
  const div = document.createElement('div');
  div.innerHTML = renderHtml(el);
  return div;
};

describe('Icon (DD-042)', () => {
  it("draws an app's lucide-react icon at 14px, stroke 2, in currentColor, hidden from screen readers", () => {
    const svg = host(<Bob.Icon icon={Inbox} />).querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('height')).toBe('14');
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.hasAttribute('role')).toBe(false);
    expect(svg.classList.contains('icon')).toBe(true);
    expect(svg.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('md is 16px; a label makes it an image with that name; fill sets a class; className comes after Bob\'s', () => {
    const svg = host(<Bob.Icon icon={Inbox} size="md" label="Inbox" fill="tint" className="text-accent" />).querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Inbox');
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
    // The attribute stays none; the class fills it, and CSS wins over the attribute.
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('class')).toMatch(/(^| )icon icon-fill-tint text-accent$/);
    expect(host(<Bob.Icon icon={Inbox} fill="solid" />).querySelector('svg')!.getAttribute('class')).toMatch(/(^| )icon icon-fill-solid$/);
    expect(host(<Bob.Icon icon={Inbox} fill="none" />).querySelector('svg')!.getAttribute('class')).toMatch(/(^| )icon$/);
    expect(declarations('.icon-fill-solid')).toBe('fill:currentColor');
    expect(declarations('.icon-fill-tint')).toBe('fill:currentColor;fill-opacity:.3');
  });

  it('takes any <svg> component with the same props, so Bob does not need lucide-react', () => {
    const Own = ({ size, strokeWidth, ...rest }: Bob.IconSourceProps) => (
      <svg viewBox="0 0 16 16" width={size} height={size} strokeWidth={strokeWidth} {...rest}><path d="M2 2h12" /></svg>
    );
    const svg = host(<Bob.Icon icon={Own} size="md" />).querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('class')).toBe('icon');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('the icon class keeps it from shrinking in a flex row', () => {
    expect(declarations('.icon')).toContain('flex-shrink:0');
  });

  it('the built package does not import lucide-react', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('dist/index.js', 'utf8')).not.toContain('lucide');
  });
});

describe('Button and IconButton take an icon component (DD-042)', () => {
  it('Button draws icon={Plus} through Icon at 14px in its slot, 6px from the label', () => {
    const button = host(<Bob.Button icon={Plus}>Add task</Bob.Button>).querySelector('button')!;
    const slot = button.firstElementChild!;
    expect(slot.className).toBe('btn-icon');
    expect(slot.getAttribute('aria-hidden')).toBe('true');
    const svg = slot.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(button.textContent).toBe('Add task');
    expect(declarations('.btn')).toContain('gap:6px');
  });

  it('Button still takes an <svg> node, as in 2.1', () => {
    const slot = host(<Bob.Button icon={<svg viewBox="0 0 16 16" id="own" />}>Add</Bob.Button>).querySelector('.btn-icon')!;
    expect(slot.querySelector('svg')!.id).toBe('own');
  });

  it('IconButton draws icon={X} at 14px, named by its aria-label; children still work', () => {
    const button = host(<Bob.IconButton aria-label="Close" icon={Plus} />).querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Close');
    const svg = button.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(host(<Bob.IconButton aria-label="More">⋯</Bob.IconButton>).querySelector('button')!.textContent).toBe('⋯');
  });
});

describe('NavRow icon (DD-042)', () => {
  it('draws icon={Inbox} at 16px before the label, 6px from it, hidden from screen readers', () => {
    const row = host(<Bob.NavRow icon={Inbox} label="Inbox" count={3} />).querySelector('button')!;
    const slot = row.firstElementChild!;
    expect(slot.className).toBe('nav-row-icon nav-row-icon-tint');
    expect(slot.getAttribute('aria-hidden')).toBe('true');
    const svg = slot.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(row.textContent).toBe('Inbox3');
    expect(declarations('.nav-row:has(>.nav-row-icon)')).toBe('gap:6px');
    expect(declarations('.nav-row-icon')).toContain('width:16px;height:16px');
    // A row with only a dot keeps its 8px gap.
    expect(declarations('.nav-row')).toContain('gap:8px');
    expect(host(<Bob.NavRow label="Inbox" />).querySelector('.nav-row-icon')).toBeNull();
  });

  it('iconFill sets the active row\'s fill in CSS: tint by default, solid, or none', () => {
    const slot = (el: JSX.Element) => host(el).querySelector('.nav-row > span')!.className;
    expect(slot(<Bob.NavRow icon={Inbox} label="Inbox" active />)).toBe('nav-row-icon nav-row-icon-tint');
    expect(slot(<Bob.NavRow icon={Inbox} iconFill="solid" label="Inbox" active />)).toBe('nav-row-icon nav-row-icon-solid');
    expect(slot(<Bob.NavRow icon={Activity} iconFill="none" label="Activity" active />)).toBe('nav-row-icon');
    // Only the active row fills; the icon itself keeps the outline attribute.
    expect(declarations('.nav-row-icon-tint:where(.nav-row-active>*)>svg')).toBe('fill:currentColor;fill-opacity:.3');
    expect(declarations('.nav-row-icon-solid:where(.nav-row-active>*)>svg')).toBe('fill:currentColor');
    expect(host(<Bob.NavRow icon={Inbox} label="Inbox" active />).querySelector('svg')!.getAttribute('fill')).toBe('none');
  });
});

describe('StatusDot drawn shapes (DD-042)', () => {
  const shape = (el: JSX.Element) => host(el).querySelector('svg')!;

  it('ring: a 14px ring with a pie that fills by progress, from none at 0 to a full disc at 1', () => {
    const empty = shape(<Bob.StatusDot shape="ring" />);
    expect(empty.getAttribute('class')).toBe('status-shape status-shape-ring');
    expect(empty.getAttribute('width')).toBe('14');
    expect(empty.getAttribute('viewBox')).toBe('0 0 14 14');
    expect(empty.querySelectorAll('circle').length).toBe(1);
    const ring = empty.querySelector('circle')!;
    expect([ring.getAttribute('r'), ring.getAttribute('stroke-width')]).toEqual(['6', '1.5']);
    const dash = (p: number) => shape(<Bob.StatusDot shape="ring" progress={p} />).querySelectorAll('circle')[1].getAttribute('stroke-dasharray')!.split(' ').map(Number);
    const [half, c] = dash(0.5);
    expect(half / c).toBeCloseTo(0.5, 3);
    expect(dash(0.75)[0] / c).toBeCloseTo(0.75, 3);
    expect(dash(1)[0]).toBeCloseTo(c, 3);
    // The pie's outer radius is 4, as Linear's: a circle of radius 2 with a 4px line.
    const pie = shape(<Bob.StatusDot shape="ring" progress={0.5} />).querySelectorAll('circle')[1];
    expect([pie.getAttribute('r'), pie.getAttribute('stroke-width')]).toEqual(['2', '4']);
    // NaN draws no pie, as 0 does.
    expect(shape(<Bob.StatusDot shape="ring" progress={NaN} />).querySelectorAll('circle').length).toBe(1);
    // Out of range is clamped.
    expect(dash(7)[0]).toBeCloseTo(c, 3);
    expect(shape(<Bob.StatusDot shape="ring" progress={-1} />).querySelectorAll('circle').length).toBe(1);
  });

  it('dashed: an empty dashed ring', () => {
    const svg = shape(<Bob.StatusDot shape="dashed" />);
    expect(svg.querySelectorAll('circle').length).toBe(1);
    expect(svg.querySelector('circle')!.getAttribute('stroke-dasharray')).toBe('1.4 1.74');
  });

  it('done and canceled: a filled disc with a check or an x cut out by a mask with a unique id', () => {
    const div = host(<><Bob.StatusDot shape="done" /><Bob.StatusDot shape="canceled" /></>);
    const [done, canceled] = [...div.querySelectorAll('svg')];
    expect(done.getAttribute('class')).toBe('status-shape status-shape-done');
    const disc = done.querySelector('circle')!;
    expect(disc.getAttribute('fill')).toBe('currentColor');
    expect(disc.getAttribute('r')).toBe('6.75');
    const maskId = done.querySelector('mask')!.id;
    expect(disc.getAttribute('mask')).toBe(`url(#${maskId})`);
    expect(maskId).toMatch(/^bob-status-[\w-]+$/);
    expect(done.querySelector('mask path')!.getAttribute('d')).toBe('M11 4.25 5.5 9.75 3 7.25');
    expect(canceled.querySelector('mask path')!.getAttribute('d')).toBe('M10 4 4 10M4 4l6 6');
    expect(canceled.querySelector('mask')!.id).not.toBe(maskId);
  });

  it('the colour comes from the state: grey, the accent for done, green for live; color wins', () => {
    expect(declarations('.status-shape-done')).toBe('color:var(--text-accent)');
    for (const s of ['dashed', 'ring', 'canceled']) expect(declarations(`.status-shape-${s}`), s).toBe('color:var(--text-muted)');
    expect(declarations('.status-shape-live')).toContain('color:var(--bg-green)');
    // The live pulse runs only under motion-safe.
    expect(css()).toMatch(/prefers-reduced-motion:no-preference\)\{[^@{}]*\.status-shape-live[,{][^@{}]*\{animation:var\(--animate-live\)\}/);
    expect(shape(<Bob.StatusDot shape="ring" progress={0.5} color="var(--text-yellow)" />).getAttribute('style')).toBe('color: var(--text-yellow);');
  });

  it('is hidden from screen readers unless it has a label; a label makes it an image with that name', () => {
    expect(shape(<Bob.StatusDot shape="done" />).getAttribute('aria-hidden')).toBe('true');
    const named = shape(<Bob.StatusDot shape="done" label="Done" />);
    expect(named.getAttribute('role')).toBe('img');
    expect(named.getAttribute('aria-label')).toBe('Done');
    expect(named.hasAttribute('aria-hidden')).toBe(false);
  });

  it('the 2.1 dot is unchanged: a span with inline styles, 10px and green by default', () => {
    const dot = host(<Bob.StatusDot />).querySelector('.status-dot') as HTMLElement;
    expect(dot.tagName).toBe('SPAN');
    expect(dot.getAttribute('style')).toBe('width: 10px; height: 10px; border-radius: 50%; background: var(--bg-green);');
    expect(dot.hasAttribute('aria-hidden')).toBe(false);
    const square = host(<Bob.StatusDot state="solid" square size={7} color="var(--text-muted)" />).querySelector('.status-dot')!;
    expect(square.getAttribute('style')).toBe('width: 7px; height: 7px; border-radius: 2px; background: var(--text-muted);');
    expect(host(<Bob.StatusDot state="dashed" label="Not started" />).querySelector('.status-dot')!.getAttribute('aria-label')).toBe('Not started');
  });
});

describe('ListRow done mark and status (DD-042)', () => {
  it('a done row shows the done shape before its id, named Done, fades, and has no strike line', () => {
    const row = host(<Bob.ListRow id="SB-042" title="A ticket" done />).querySelector('.list-row')!;
    expect(row.className).toBe('list-row list-row-done');
    const slot = row.firstElementChild!;
    expect(slot.className).toBe('list-row-status');
    const mark = slot.querySelector('svg')!;
    expect(mark.getAttribute('class')).toBe('status-shape status-shape-done');
    expect(mark.getAttribute('aria-label')).toBe('Done');
    expect(row.querySelector('.list-row-title')!.className).toBe('list-row-title');
    expect(row.querySelector('.list-row-title-done')).toBeNull();
    expect(declarations('.list-row-done')).toBe('opacity:.5');
    // The deprecated class still ships, for an app that sets it.
    expect(declarations('.list-row-title-done')).toContain('line-through');
  });

  it('status sets the shape before the id; an open row with no status has no slot, as in 2.1', () => {
    const row = host(<Bob.ListRow status={<Bob.StatusDot shape="ring" progress={0.5} />} id="SB-042" title="A ticket" />).querySelector('.list-row')!;
    expect(row.querySelector('.list-row-status svg')!.getAttribute('class')).toBe('status-shape status-shape-ring');
    const done = host(<Bob.ListRow status={<Bob.StatusDot shape="canceled" />} id="SB-042" title="A ticket" done />).querySelector('.list-row')!;
    expect(done.querySelectorAll('svg').length).toBe(1);
    expect(done.querySelector('svg')!.getAttribute('class')).toContain('status-shape-canceled');
    expect(host(<Bob.ListRow id="SB-042" title="A ticket" />).querySelector('.list-row-status')).toBeNull();
  });

  it('status={null} or status={false} hides the done mark; only undefined takes it', () => {
    for (const status of [null, false]) {
      const row = host(<Bob.ListRow status={status} id="SB-042" title="A ticket" done />).querySelector('.list-row')!;
      expect(row.querySelector('.list-row-status'), String(status)).toBeNull();
      expect(row.className).toBe('list-row list-row-done');
    }
    expect(host(<Bob.ListRow status={undefined} id="SB-042" title="A ticket" done />).querySelector('.list-row-status svg')).not.toBeNull();
  });
});

describe("Bob's own glyphs follow Lucide (DD-042)", () => {
  const paths = (root: Element) => [...root.querySelectorAll('path')].map((p) => p.getAttribute('d'));
  const lucide = (svg: Element) => [svg.getAttribute('viewBox'), svg.getAttribute('stroke-width'), svg.getAttribute('width')];

  it("Modal's close is Lucide's x at 14px, stroke 2, inside the button named Close", () => {
    const close = host(<Bob.Modal open title="Title">Body</Bob.Modal>).querySelector('.modal-close')!;
    expect(close.getAttribute('aria-label')).toBe('Close');
    expect(close.textContent).toBe('');
    const svg = close.querySelector('svg')!;
    expect(lucide(svg)).toEqual(['0 0 24 24', '2', '14']);
    expect(paths(svg)).toEqual(['M18 6 6 18', 'm6 6 12 12']);
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it("Select's chevron and check are Lucide's, at 14px", () => {
    const div = host(
      <Bob.Select items={[{ value: 'a', label: 'A' }]} defaultValue="a" defaultOpen>
        <Bob.SelectTrigger aria-label="Letter"><Bob.SelectValue /></Bob.SelectTrigger>
        <Bob.SelectContent><Bob.SelectItem value="a">A</Bob.SelectItem></Bob.SelectContent>
      </Bob.Select>,
    );
    const chevron = div.querySelector('.select-icon svg')!;
    expect(lucide(chevron)).toEqual(['0 0 24 24', '2', '14']);
    expect(paths(chevron)).toEqual(['m6 9 6 6 6-6']);
    expect(paths(div.querySelector('.select-item-indicator svg')!)).toEqual(['M20 6 9 17l-5-5']);
  });

  it("SearchInput's glyph is Lucide's search, stroke 2, in the meta grey", () => {
    const search = declarations('.search');
    expect(search).toContain("viewBox='0 0 24 24'");
    expect(search).toContain("stroke-width='2'");
    expect(search).toContain("d='m21 21-4.34-4.34'");
    expect(search).toContain("cx='11' cy='11' r='8'");
  });

  it("the package ships Lucide's licence notice", async () => {
    const { readFileSync } = await import('node:fs');
    expect(JSON.parse(readFileSync('package.json', 'utf8')).files).toContain('LICENSE-lucide.txt');
    expect(readFileSync('LICENSE-lucide.txt', 'utf8')).toMatch(/^ISC License\n\nCopyright \(c\) 2026 Lucide Icons and Contributors/);
  });
});
