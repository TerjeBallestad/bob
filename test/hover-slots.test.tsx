// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { createRoot } from 'react-dom/client';
import * as Bob from '@terjeballestad/bob';

const css = readFileSync('dist/bob.css', 'utf8');
// As render.test.tsx's: the declarations of every rule whose selector list holds `selector`.
function declarations(selector: string, from = css): string {
  return [...from.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => m[1].split(',').map((s) => s.trim()).includes(selector))
    .map((m) => m[2])
    .join(';');
}
// bob.css with every motion-safe block cut out: what a user who asks for reduced motion gets.
const MOTION_SAFE = '@media(prefers-reduced-motion:no-preference){';
function reducedMotionCss(): string {
  let out = css;
  for (let i = out.indexOf(MOTION_SAFE); i >= 0; i = out.indexOf(MOTION_SAFE)) {
    let depth = 0;
    let j = i + MOTION_SAFE.length - 1;
    do {
      if (out[j] === '{') depth++;
      else if (out[j] === '}') depth--;
      j++;
    } while (depth > 0);
    out = out.slice(0, i) + out.slice(j);
  }
  return out;
}

// SB-040 (2.5), from the built package: ListRow's check and actions slots, quiet meta, CheckButton
// and Button's keyHint. A real browser checks the keyboard, the hover and the motion too
// (visual/keyboard.visual.ts, visual/motion.visual.ts).
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: (() => void)[] = [];
function render(element: JSX.Element) {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  act(() => root.render(element));
  mounted.push(() => (act(() => root.unmount()), host.remove()));
  return host;
}
afterEach(() => {
  for (const unmount of mounted.splice(0)) unmount();
  vi.restoreAllMocks();
});
const key = (el: Element, k: string) => act(() => void el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })));
const click = (el: Element) => act(() => void (el as HTMLElement).click());

function renderRow(props: Partial<Bob.ListRowProps> = {}) {
  const onRow = vi.fn();
  const onCopy = vi.fn();
  const onCheck = vi.fn();
  const host = render(
    <Bob.ListRow
      check={<Bob.CheckButton aria-label="Complete SB-042" onCheckedChange={onCheck} />}
      id="SB-042"
      title="The id counter"
      actions={<Bob.IconButton aria-label="Copy id" size="xs" onClick={onCopy}>⧉</Bob.IconButton>}
      onClick={onRow}
      {...props}
    />,
  );
  return { host, row: host.querySelector('.list-row')!, onRow, onCopy, onCheck };
}

describe('ListRow check and actions (SB-040)', () => {
  it('the row content is the button, and the check and the actions sit beside it, not inside', () => {
    const { row } = renderRow();
    const main = row.querySelector('.list-row-main')!;
    expect(row.hasAttribute('role')).toBe(false);
    expect(row.hasAttribute('tabindex')).toBe(false);
    expect(main.getAttribute('role')).toBe('button');
    expect(main.getAttribute('tabindex')).toBe('0');
    expect([...row.children].map((c) => c.className)).toEqual(['list-row-check', 'list-row-main', 'list-row-actions']);
    // Nothing focusable inside the row's button (axe's nested-interactive).
    expect(main.querySelectorAll('button, [tabindex]')).toHaveLength(0);
  });

  it('keyboard reach: every control is a tab stop, in order check, row, actions; hidden is not unfocusable', () => {
    const { row } = renderRow();
    const stops = [...row.querySelectorAll<HTMLElement>('button, [tabindex="0"]')].filter((e) => e.tabIndex >= 0 && !e.hasAttribute('disabled'));
    expect(stops.map((e) => e.getAttribute('aria-label') ?? e.className)).toEqual(['Complete SB-042', 'list-row-main', 'Copy id']);
    // Hidden by opacity, never by display, visibility or inertness, so Tab still reaches them.
    const actions = row.querySelector('.list-row-actions')!;
    expect(actions.hasAttribute('hidden') || actions.hasAttribute('inert') || actions.getAttribute('aria-hidden') === 'true').toBe(false);
    expect(declarations('.list-row-actions')).toContain('opacity:0');
    expect(declarations('.list-row-actions')).not.toMatch(/display:none|visibility:hidden/);
    // Focus anywhere in the row shows them, and a control that holds a menu open keeps them shown.
    expect(declarations('.list-row:has(:focus-visible)>.list-row-actions')).toBe('opacity:1');
    expect(declarations('.list-row:hover>.list-row-actions')).toBe('opacity:1');
    expect(declarations('.list-row-actions:has([aria-expanded=true])')).toBe('opacity:1');
  });

  it('Enter on the row opens it; a click or Enter on a control runs the control only', () => {
    const { row, onRow, onCopy, onCheck } = renderRow();
    key(row.querySelector('.list-row-main')!, 'Enter');
    expect(onRow).toHaveBeenCalledTimes(1);
    click(row.querySelector('[aria-label="Copy id"]')!);
    expect(onCopy).toHaveBeenCalledTimes(1);
    click(row.querySelector('[aria-label="Complete SB-042"]')!);
    expect(onCheck).toHaveBeenCalledWith(true);
    key(row.querySelector('[aria-label="Copy id"]')!, 'Enter');
    expect(onRow).toHaveBeenCalledTimes(1);
    // A click on the row's own content still opens it.
    click(row.querySelector('.list-row-title')!);
    expect(onRow).toHaveBeenCalledTimes(2);
  });

  it('ref, classes, aria-* and selected: the ref and classes on the row, the name and aria-current on its button', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { row } = renderRow({ ref, selected: true, done: true, 'aria-label': 'SB-042 The id counter', 'data-testid': 'r' } as Partial<Bob.ListRowProps>);
    const main = row.querySelector('.list-row-main')!;
    expect(ref.current).toBe(row);
    expect(row.className).toBe('list-row list-row-done list-row-selected');
    expect(row.getAttribute('data-testid')).toBe('r');
    expect(main.getAttribute('aria-label')).toBe('SB-042 The id counter');
    expect(main.getAttribute('aria-current')).toBe('true');
    expect(row.hasAttribute('aria-current')).toBe(false);
  });

  it('a done row with a check takes no done mark of its own: the checked check says done', () => {
    const { row } = renderRow({ done: true, check: <Bob.CheckButton aria-label="Complete SB-042" checked /> });
    expect(row.querySelectorAll('.status-shape-done')).toHaveLength(1);
    expect(row.querySelector('.list-row-status')).toBeNull();
    // A status the app passes still shows.
    const { row: canceled } = renderRow({ done: true, status: <Bob.StatusDot shape="canceled" label="Canceled" /> });
    expect(canceled.querySelector('.list-row-status .status-shape-canceled')).not.toBeNull();
  });

  it('a row with no onClick has no button; its slots still render', () => {
    const { row } = renderRow({ onClick: undefined, selected: true });
    expect(row.querySelector('[role="button"]')).toBeNull();
    expect(row.getAttribute('aria-current')).toBe('true');
    expect(row.querySelector('.list-row-actions button')).not.toBeNull();
  });

  it('in a Tooltip, the row shows it on hover, and its button carries the description', () => {
    vi.useFakeTimers();
    try {
      const host = render(
        <Bob.Tooltip label="Open SB-042">
          <Bob.ListRow id="SB-042" title="x" actions={<Bob.IconButton aria-label="Copy id" size="xs">⧉</Bob.IconButton>} onClick={() => {}} />
        </Bob.Tooltip>,
      );
      const r = host.querySelector<HTMLElement>('.list-row')!;
      act(() => {
        r.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
        r.dispatchEvent(new MouseEvent('mouseenter'));
        r.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
      });
      act(() => void vi.advanceTimersByTime(370));
      const tip = document.querySelector('[role="tooltip"]:not([data-closed])')!;
      expect(tip.textContent).toBe('Open SB-042');
      expect(r.querySelector('.list-row-main')!.getAttribute('aria-describedby')).toBe(tip.id);
      expect(r.hasAttribute('aria-describedby')).toBe(false);
    } finally {
      for (const unmount of mounted.splice(0)) unmount();
      vi.useRealTimers();
    }
  });

  it('a row with no check and no actions renders as in 2.4', () => {
    const host = render(<Bob.ListRow id="SB-042" title="x" onClick={() => {}} />);
    const r = host.querySelector('.list-row')!;
    expect(r.getAttribute('role')).toBe('button');
    expect(r.querySelector('.list-row-main')).toBeNull();
  });

  it('quiet meta brightens under the pointer and on focus, with no transition (DD-039)', () => {
    expect(declarations('.list-row:has(:focus-visible):not(.list-row-selected)')).toContain('--text-muted:var(--text-secondary)');
    expect(declarations('.list-row:hover:not(.list-row-selected)')).toContain('--text-muted:var(--text-secondary)');
    expect(declarations('.list-row-quiet')).toBe('opacity:.5');
    expect(declarations('.list-row:hover .list-row-quiet')).toBe('opacity:1');
    expect(declarations('.list-row:has(:focus-visible) .list-row-quiet')).toBe('opacity:1');
    for (const c of ['.list-row', '.list-row-actions', '.list-row-quiet', '.list-row-main']) expect(declarations(c), c).not.toMatch(/transition/);
  });
});

describe('CheckButton (SB-040)', () => {
  it('is a checkbox button that toggles, grey at rest and green only under the pointer', () => {
    const onChange = vi.fn();
    const host = render(<Bob.CheckButton aria-label="Complete SB-042" onCheckedChange={onChange} />);
    const b = host.querySelector('button')!;
    expect(b.getAttribute('role')).toBe('checkbox');
    expect(b.getAttribute('aria-checked')).toBe('false');
    expect(b.getAttribute('type')).toBe('button');
    click(b);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(declarations('.check-btn')).toContain('color:var(--text-muted)');
    expect(declarations('.check-btn:hover:not(:disabled):not([aria-checked=true])')).toBe('color:var(--text-green)');
    const checked = render(<Bob.CheckButton aria-label="Complete SB-041" checked />).querySelector('button')!;
    expect(checked.getAttribute('aria-checked')).toBe('true');
    expect(checked.querySelector('.status-shape-done')).not.toBeNull();
  });
});

describe('Button keyHint (SB-040)', () => {
  it('shows " · A" after the label, hidden from screen readers, and names the key in aria-keyshortcuts', () => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
    const b = render(<Bob.Button variant="ghost" keyHint="A">Add task</Bob.Button>).querySelector('button')!;
    expect(b.className).toBe('btn btn-md btn-ghost btn-keyed');
    expect(b.getAttribute('aria-keyshortcuts')).toBe('A');
    const hint = b.querySelector('.btn-key-hint')!;
    expect(hint.getAttribute('aria-hidden')).toBe('true');
    expect(hint.textContent).toBe('· A');
    expect(b.textContent).toBe('Add task· A');
    expect(render(<Bob.Button keyHint="⌘↵">Save</Bob.Button>).querySelector('button')!.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter');
    expect(render(<Bob.Button>Save</Bob.Button>).querySelector('button')!.hasAttribute('aria-keyshortcuts')).toBe(false);
  });

  it('off a Mac, ⌘ reads Ctrl in the hint and Control in aria-keyshortcuts', () => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32');
    const b = render(<Bob.Button keyHint="⌘K">Search</Bob.Button>).querySelector('button')!;
    expect(b.querySelector('.btn-key-hint')!.textContent).toBe('· Ctrl+K');
    expect(b.getAttribute('aria-keyshortcuts')).toBe('Control+K');
  });

  it('the hint is opacity 0 at rest and full under the pointer and on keyboard focus', () => {
    expect(declarations('.btn-key-hint')).toContain('opacity:0');
    expect(declarations('.btn:hover:not(:disabled)>.btn-key-hint')).toBe('opacity:1');
    expect(declarations('.btn:focus-visible>.btn-key-hint')).toBe('opacity:1');
  });

  it('the hint fades in and the label brightens in 200ms ease, only when the user allows motion', () => {
    expect(css).toContain('--dur-hint:.2s');
    expect(declarations('.btn-key-hint')).toContain('transition:opacity var(--dur-hint) var(--ease)');
    // The label colour: 200ms both ways, where other Buttons change at once on hover (DD-039).
    expect(declarations('.btn-keyed')).toBe('--btn-color-dur:var(--dur-hint);--btn-color-dur-in:var(--dur-hint)');
    expect(declarations('.btn')).toContain('color var(--btn-color-dur,var(--dur)) var(--ease)');
    expect(declarations('.btn:hover:not(:disabled)')).toContain('transition-duration:0s,0s,var(--btn-color-dur-in,0s)');
    // Under prefers-reduced-motion: reduce, none of it is left, so the hint shows at once, and
    // base.css makes btn's own transition instant.
    const reduced = reducedMotionCss();
    expect(declarations('.btn-key-hint', reduced)).not.toMatch(/transition/);
    expect(declarations('.btn-keyed', reduced)).toBe('');
    expect(reduced).toMatch(/@media\(prefers-reduced-motion:reduce\)\{\*,:before,:after\{transition-duration:0s!important/);
  });
});
