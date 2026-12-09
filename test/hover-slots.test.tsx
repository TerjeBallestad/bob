// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import * as Bob from '@terjeballestad/bob';

const css = readFileSync('dist/bob.css', 'utf8');

/** A selector list split at its top-level commas: `:is(a,b) c, d` is two selectors. */
function splitSelectors(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '(') depth++;
    else if (list[i] === ')') depth--;
    else if (list[i] === ',' && depth === 0) {
      out.push(list.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(list.slice(start).trim());
  return out;
}
// As render.test.tsx's: the declarations of every rule whose selector list holds `selector`.
function declarations(selector: string, from = css): string {
  return [...from.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => splitSelectors(m[1]).includes(selector))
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

  it('a row with no onClick has no button; its slots still render, and aria-current is on its content', () => {
    const { row } = renderRow({ onClick: undefined, selected: true });
    expect(row.querySelector('[role="button"]')).toBeNull();
    expect(row.querySelector('.list-row-main')!.getAttribute('aria-current')).toBe('true');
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

  // The markup of these two rows from the published 2.4.0 package (renderToStaticMarkup).
  const MARKUP_2_4 = {
    clickable: "<div aria-current=\"true\" aria-label=\"SB-042\" data-testid=\"r\" tabindex=\"0\" role=\"button\" class=\"list-row list-row-done list-row-selected x\"><span class=\"list-row-status\"><svg role=\"img\" aria-label=\"Done\" viewBox=\"0 0 14 14\" width=\"14\" height=\"14\" focusable=\"false\" class=\"status-shape status-shape-done\"><mask id=\"bob-status-R1\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"14\" height=\"14\"><rect width=\"14\" height=\"14\" fill=\"white\"></rect><path d=\"M11 4.25 5.5 9.75 3 7.25\" fill=\"none\" stroke=\"black\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></mask><circle cx=\"7\" cy=\"7\" r=\"6.75\" fill=\"currentColor\" mask=\"url(#bob-status-R1)\"></circle></svg></span><span class=\"list-row-id\">SB-042</span><span class=\"list-row-title\">The id counter</span><span class=\"list-row-meta\">09:30</span><span class=\"list-row-age\">2d</span></div>",
    passive: "<div aria-current=\"true\" class=\"list-row list-row-done list-row-selected\"><span class=\"list-row-status\"><svg role=\"img\" aria-label=\"Done\" viewBox=\"0 0 14 14\" width=\"14\" height=\"14\" focusable=\"false\" class=\"status-shape status-shape-done\"><mask id=\"bob-status-R1\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"14\" height=\"14\"><rect width=\"14\" height=\"14\" fill=\"white\"></rect><path d=\"M11 4.25 5.5 9.75 3 7.25\" fill=\"none\" stroke=\"black\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></mask><circle cx=\"7\" cy=\"7\" r=\"6.75\" fill=\"currentColor\" mask=\"url(#bob-status-R1)\"></circle></svg></span><span class=\"list-row-id\">SB-042</span><span class=\"list-row-title\">The id counter</span></div>",
  };
  it('a row with no check and no actions, or with them false or null, renders exactly as in 2.4.0', () => {
    for (const slots of [{}, { check: false, actions: false }, { check: null, actions: null }, { check: undefined, actions: false }]) {
      const clickable = (
        <Bob.ListRow id="SB-042" title="The id counter" meta="09:30" age="2d" selected done onClick={() => {}} aria-label="SB-042" data-testid="r" className="x" tabIndex={-1} role="link" {...slots} />
      );
      const passive = <Bob.ListRow id="SB-042" title="The id counter" done selected {...slots} />;
      expect(renderToStaticMarkup(clickable), JSON.stringify(slots)).toBe(MARKUP_2_4.clickable);
      expect(renderToStaticMarkup(passive), JSON.stringify(slots)).toBe(MARKUP_2_4.passive);
    }
  });

  it('quiet meta brightens under the pointer and on focus, in the id, meta and age only, with no transition (DD-039)', () => {
    const on = ':is(.list-row:hover:not(.list-row-selected),.list-row:focus-visible:not(.list-row-selected),.list-row:has(:focus-visible):not(.list-row-selected))';
    for (const part of ['.list-row-id', '.list-row-meta', '.list-row-age']) expect(declarations(`${on} ${part}`), part).toBe('--text-muted:var(--text-secondary)');
    // Nothing sets it on the row itself, so a status shape, a CheckButton and the app's content keep the meta grey.
    expect(css.match(/--text-muted:var\(--text-secondary\)/g)).toHaveLength(1);
    for (const c of ['.list-row:hover:not(.list-row-selected)', '.list-row:has(:focus-visible):not(.list-row-selected)', '.list-row:focus-visible:not(.list-row-selected)'])
      expect(declarations(c), c).not.toContain('--text-muted');
    expect(declarations('.list-row-quiet')).toBe('opacity:.5');
    expect(declarations('.list-row:hover .list-row-quiet')).toBe('opacity:1');
    expect(declarations('.list-row:has(:focus-visible) .list-row-quiet')).toBe('opacity:1');
    for (const c of ['.list-row', '.list-row-actions', '.list-row-quiet', '.list-row-main']) expect(declarations(c), c).not.toMatch(/transition/);
  });

  it('where a finger can tap, with no hover or any coarse pointer, the controls always show', () => {
    expect(css).toContain('@media(hover:none),(any-pointer:coarse){.list-row-actions{opacity:1}');
  });

  it('a click on a control is not stopped: a listener on the document sees it, the row does not', () => {
    const { row, onRow } = renderRow();
    const seen = vi.fn();
    document.addEventListener('click', seen);
    try {
      click(row.querySelector('[aria-label="Copy id"]')!);
      click(row.querySelector('[aria-label="Complete SB-042"]')!);
      expect(seen).toHaveBeenCalledTimes(2);
      expect(onRow).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener('click', seen);
    }
  });

  it("the app's onKeyDown gets the row's own keys, not a control's", () => {
    const onKey = vi.fn();
    const { row, onRow } = renderRow({ onKeyDown: onKey });
    key(row.querySelector('[aria-label="Copy id"]')!, 'x');
    key(row.querySelector('[aria-label="Complete SB-042"]')!, 'x');
    expect(onKey).not.toHaveBeenCalled();
    key(row.querySelector('.list-row-main')!, 'x');
    expect(onKey).toHaveBeenCalledTimes(1);
    key(row.querySelector('.list-row-main')!, ' ');
    expect(onRow).toHaveBeenCalledTimes(1);
  });

  it("an app's role and tabIndex go to the row's content, never the outer <div>: one tab stop", () => {
    const { row } = renderRow({ onClick: undefined, role: 'option', tabIndex: 0 } as Partial<Bob.ListRowProps>);
    const main = row.querySelector('.list-row-main')!;
    expect(row.hasAttribute('role')).toBe(false);
    expect(row.hasAttribute('tabindex')).toBe(false);
    expect(main.getAttribute('role')).toBe('option');
    expect(main.getAttribute('tabindex')).toBe('0');
    // With onClick the row's button wins, as in 2.4.
    const { row: clickable } = renderRow({ role: 'link', tabIndex: -1 } as Partial<Bob.ListRowProps>);
    expect(clickable.hasAttribute('tabindex')).toBe(false);
    expect(clickable.querySelector('.list-row-main')!.getAttribute('role')).toBe('button');
    expect(clickable.querySelector('.list-row-main')!.getAttribute('tabindex')).toBe('0');
  });

  // A row's tooltip sits on the whole row, but focus lands on list-row-main. The keyboard path
  // through a row is check, row, actions (SB-040 review of a76e61a).
  describe("keyboard through a row in a Tooltip", () => {
    const setup = () => {
      vi.useFakeTimers();
      const host = render(
        <Bob.Tooltip label="Open SB-042">
          <Bob.ListRow
            id="SB-042"
            title="x"
            check={<Bob.CheckButton aria-label="Complete SB-042" />}
            actions={<Bob.IconButton aria-label="Copy id" size="xs">⧉</Bob.IconButton>}
            onClick={() => {}}
          />
        </Bob.Tooltip>,
      );
      const el = (sel: string) => host.querySelector<HTMLElement>(sel)!;
      return { main: el('.list-row-main'), check: el('[aria-label="Complete SB-042"]'), copy: el('[aria-label="Copy id"]') };
    };
    const tips = () => [...document.querySelectorAll('[role="tooltip"]:not([data-closed])')].map((t) => t.textContent);
    const tab = (el: HTMLElement, shift = false) => {
      act(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: shift, bubbles: true }));
        el.focus();
      });
      act(() => void vi.advanceTimersByTime(0));
    };
    afterEach(() => {
      for (const unmount of mounted.splice(0)) unmount();
      vi.useRealTimers();
    });

    it("Tab from the row to a plain action closes the row's tooltip and its description", () => {
      const { main, copy } = setup();
      tab(main);
      expect(tips()).toEqual(['Open SB-042']);
      expect(main.getAttribute('aria-describedby')).toBeTruthy();
      tab(copy);
      expect(tips()).toEqual([]);
      expect(main.hasAttribute('aria-describedby')).toBe(false);
    });

    it('Shift+Tab from an action back to the row opens it again', () => {
      const { main, copy } = setup();
      tab(main);
      tab(copy);
      expect(tips()).toEqual([]);
      tab(main, true);
      expect(tips()).toEqual(['Open SB-042']);
    });

    it('Tab from the check to the row opens it', () => {
      const { main, check } = setup();
      tab(check);
      expect(tips()).toEqual([]);
      tab(main);
      expect(tips()).toEqual(['Open SB-042']);
    });
  });

  it("keyboard focus on a control in a row's Tooltip does not open the row's tooltip; focus on the row does", () => {
    vi.useFakeTimers();
    try {
      const host = render(
        <Bob.Tooltip label="Open SB-042">
          <Bob.ListRow
            id="SB-042"
            title="x"
            check={<Bob.CheckButton aria-label="Complete SB-042" />}
            actions={
              <Bob.Tooltip label="Copy id" keys={['C']}>
                <Bob.IconButton aria-label="Copy id" size="xs">⧉</Bob.IconButton>
              </Bob.Tooltip>
            }
            onClick={() => {}}
          />
        </Bob.Tooltip>,
      );
      const tips = () => [...document.querySelectorAll('[role="tooltip"]:not([data-closed])')].map((t) => t.textContent);
      const tab = (el: HTMLElement) =>
        act(() => {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
          el.focus();
        });
      tab(host.querySelector<HTMLElement>('[aria-label="Copy id"]')!);
      act(() => void vi.advanceTimersByTime(0));
      expect(tips()).toEqual(['Copy id·C']);
      tab(host.querySelector<HTMLElement>('[aria-label="Complete SB-042"]')!);
      act(() => void vi.advanceTimersByTime(0));
      expect(tips()).toEqual([]);
      tab(host.querySelector<HTMLElement>('.list-row-main')!);
      act(() => void vi.advanceTimersByTime(0));
      expect(tips()).toEqual(['Open SB-042']);
    } finally {
      for (const unmount of mounted.splice(0)) unmount();
      vi.useRealTimers();
    }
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
