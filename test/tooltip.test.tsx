// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { createRoot } from 'react-dom/client';
import * as Bob from '@terjeballestad/bob';

// Tooltip's behaviour from the built package (SB-038): the delays, the instant hide, Escape,
// keyboard focus, the aria-describedby link, the key chips and the flip. A real browser checks
// the keyboard and axe too (visual/keyboard.visual.ts).
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Each test unmounts what it rendered, even when it fails, so no tooltip is left in <body>.
const mounted: (() => void)[] = [];
function render(element: JSX.Element) {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  act(() => root.render(element));
  const trigger = host.querySelector('button')!;
  const unmount = () => (act(() => root.unmount()), host.remove());
  mounted.push(unmount);
  return { host, trigger };
}

const search = (props: Partial<Bob.TooltipProps> = {}) => (
  <Bob.Tooltip label="Search" keys={['⌘', 'K']} {...props}>
    <Bob.IconButton aria-label="Search">
      <svg viewBox="0 0 16 16" />
    </Bob.IconButton>
  </Bob.Tooltip>
);

// The tooltip while it shows. A closing one is marked data-closed at once, and bob.css hides it in
// that frame; Base UI unmounts it a frame or two later.
const tooltip = () => document.querySelector<HTMLElement>('[role="tooltip"]:not([data-closed])');

// A mouse comes to rest on the control: Base UI counts the delay from the last move.
function hover(el: HTMLElement) {
  act(() => {
    el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    el.dispatchEvent(new MouseEvent('mouseenter'));
    el.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
  });
}
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

// happy-dom names no real platform ("X11; Darwin arm64"). Each test says Mac unless it sets another.
function platform(name: string) {
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue(name);
}

describe('Tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    platform('MacIntel');
  });
  afterEach(() => {
    for (const unmount of mounted.splice(0)) unmount();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  for (const [delay, ms] of [['toolbar', 370], ['rail', 1000], [600, 600]] as const) {
    it(`delay ${JSON.stringify(delay)} shows it after ${ms}ms of hover, not before`, () => {
      const { trigger } = render(search({ delay }));
      hover(trigger);
      wait(ms - 1);
      expect(tooltip()).toBeNull();
      wait(1);
      expect(tooltip()?.textContent).toBe('Search·⌘K');
      });
  }

  it('the default delay is the toolbar one, 370ms', () => {
    const { trigger } = render(search());
    hover(trigger);
    wait(369);
    expect(tooltip()).toBeNull();
    wait(1);
    expect(tooltip()).not.toBeNull();
  });

  it('hides at once when the pointer leaves, with no close delay', () => {
    const { trigger } = render(search());
    hover(trigger);
    wait(370);
    expect(tooltip()).not.toBeNull();
    act(() => void trigger.dispatchEvent(new MouseEvent('mouseleave')));
    expect(tooltip()).toBeNull();
  });

  it('bob.css hides a closing tooltip in the frame it closes, with no transition', () => {
    const css = readFileSync('dist/bob.css', 'utf8');
    expect(css).toContain('.tooltip[data-closed]{visibility:hidden}');
    const rule = css.match(/\.tooltip\{([^}]*)\}/)![1];
    expect(rule).not.toMatch(/transition|animation/);
  });

  it('a touch does not show it', () => {
    const { trigger } = render(search());
    act(() => {
      trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
      trigger.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      trigger.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
    });
    wait(2000);
    expect(tooltip()).toBeNull();
  });

  it('Escape hides it', () => {
    const { trigger } = render(search());
    hover(trigger);
    wait(370);
    expect(tooltip()).not.toBeNull();
    act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(tooltip()).toBeNull();
  });

  it('keyboard focus shows it at once and keeps focus on the control; blur hides it', () => {
    const { trigger } = render(search({ delay: 'rail' }));
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      trigger.focus();
    });
    wait(0);
    expect(tooltip()).not.toBeNull();
    expect(document.activeElement).toBe(trigger);
    act(() => trigger.blur());
    wait(0);
    expect(tooltip()).toBeNull();
  });

  it('links the control to the tooltip with aria-describedby while it shows, and keeps its own', () => {
    const { trigger } = render(
      <Bob.Tooltip label="Archive">
        <Bob.Button aria-describedby="hint">Archive</Bob.Button>
      </Bob.Tooltip>,
    );
    expect(trigger.getAttribute('aria-describedby')).toBe('hint');
    hover(trigger);
    wait(370);
    const tip = tooltip()!;
    expect(tip.id).toBeTruthy();
    expect(trigger.getAttribute('aria-describedby')).toBe(`hint ${tip.id}`);
    act(() => void trigger.dispatchEvent(new MouseEvent('mouseleave')));
    expect(trigger.getAttribute('aria-describedby')).toBe('hint');
  });

  it('a forced-open tooltip is described too', () => {
    const { trigger } = render(search({ open: true }));
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip()!.id);
  });

  it('renders the label, a hidden " · ", and each key as its own md Kbd chip', () => {
    render(search({ open: true, keys: ['⇧', '⌘', 'F'] }));
    const tip = tooltip()!;
    expect(tip.className).toContain('tooltip');
    const chips = [...tip.querySelectorAll('kbd')];
    expect(chips.map((k) => k.textContent)).toEqual(['⇧', '⌘', 'F']);
    for (const k of chips) expect(k.className).toBe('kbd-md');
    expect(tip.querySelector('[aria-hidden="true"]')!.textContent).toBe('·');
  });

  it('with no keys it shows the label alone, as a description: no dot, no chips', () => {
    render(search({ open: true, keys: undefined, label: 'Paste a link to a task, email or website' }));
    const tip = tooltip()!;
    expect(tip.textContent).toBe('Paste a link to a task, email or website');
    expect(tip.querySelectorAll('kbd, [aria-hidden]')).toHaveLength(0);
  });

  it('renders in a portal at the end of <body>, so a parent\'s overflow cannot clip it', () => {
    const { host } = render(search({ open: true }));
    const tip = tooltip()!;
    expect(host.contains(tip)).toBe(false);
    expect(document.body.contains(tip)).toBe(true);
  });

  it('a plain <button> and an <a> work as the control, and keep their own ref', () => {
    for (const make of [
      (ref: React.RefObject<HTMLElement>) => <button ref={ref as React.RefObject<HTMLButtonElement>}>Archive</button>,
      (ref: React.RefObject<HTMLElement>) => <a ref={ref as React.RefObject<HTMLAnchorElement>} href="#archive">Archive</a>,
    ]) {
      const ref = React.createRef<HTMLElement>();
      const { host } = render(<Bob.Tooltip label="Archive" keys={['E']}>{make(ref)}</Bob.Tooltip>);
      const control = host.firstElementChild as HTMLElement;
      expect(ref.current).toBe(control);
      hover(control);
      wait(370);
      expect(tooltip()?.textContent).toBe('Archive·E');
      expect(control.getAttribute('aria-describedby')).toBe(tooltip()!.id);
      act(() => void control.dispatchEvent(new MouseEvent('mouseleave')));
      expect(tooltip()).toBeNull();
      for (const unmount of mounted.splice(0)) unmount();
    }
  });

  it('a pointer that leaves before the delay shows nothing, and the next hover waits the full delay again', () => {
    const { trigger } = render(search());
    hover(trigger);
    wait(300);
    act(() => void trigger.dispatchEvent(new MouseEvent('mouseleave')));
    hover(trigger);
    wait(300);
    expect(tooltip()).toBeNull();
    wait(70);
    expect(tooltip()).not.toBeNull();
  });

  it('no warm start: from one control to the next, the next waits its full delay', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() =>
      root.render(
        <>
          <Bob.Tooltip label="Search"><button>Search</button></Bob.Tooltip>
          <Bob.Tooltip label="Filter"><button>Filter</button></Bob.Tooltip>
        </>,
      ),
    );
    mounted.push(() => (act(() => root.unmount()), host.remove()));
    const [a, b] = host.querySelectorAll('button');
    hover(a);
    wait(370);
    expect(tooltip()?.textContent).toBe('Search');
    act(() => void a.dispatchEvent(new MouseEvent('mouseleave')));
    hover(b);
    expect(tooltip()).toBeNull();
    wait(369);
    expect(tooltip()).toBeNull();
    wait(1);
    expect(tooltip()?.textContent).toBe('Filter');
    // Base UI places the tooltip after a promise: let it settle inside act.
    await act(async () => void (await Promise.resolve()));
  });

  it('unmounting the control while its tooltip shows removes the tooltip, with no error', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { trigger } = render(search());
    hover(trigger);
    wait(370);
    expect(tooltip()).not.toBeNull();
    for (const unmount of mounted.splice(0)) unmount();
    wait(100);
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('sits 10px from the control on the side asked for, and flips to the other side with no room there', async () => {
    // happy-dom has no layout: the window is 1024x768, the control a 28px square at (300, top),
    // and the tooltip has no size.
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1024);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(768);
    const place = async (placement: Bob.TooltipPlacement, top: number) => {
      const rect = vi
        .spyOn(HTMLButtonElement.prototype, 'getBoundingClientRect')
        .mockReturnValue({ x: 300, y: top, top, left: 300, right: 328, bottom: top + 28, width: 28, height: 28, toJSON() {} } as DOMRect);
      render(search({ open: true, placement }));
      // Base UI places it after a promise.
      await act(async () => {
        vi.advanceTimersByTime(50);
        await Promise.resolve();
      });
      rect.mockRestore();
      const tip = tooltip()!;
      const got = `${tip.getAttribute('data-side')} ${(tip.parentElement as HTMLElement).style.transform}`;
      for (const unmount of mounted.splice(0)) unmount();
      return got;
    };
    expect(await place('top', 300)).toBe('top translate(314px, 290px)');
    expect(await place('top', 0)).toBe('bottom translate(314px, 38px)');
    expect(await place('bottom', 300)).toBe('bottom translate(314px, 338px)');
    expect(await place('bottom', 740)).toBe('top translate(314px, 730px)');
    expect(await place('left', 300)).toBe('left translate(290px, 314px)');
    vi.restoreAllMocks();
  });

  it('in a Modal, one Escape hides the tooltip and leaves the Modal open; a second closes the Modal (SB-042)', () => {
    const onClose = vi.fn();
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() =>
      root.render(
        <Bob.Modal title="New ticket" onClose={onClose}>
          <Bob.Input aria-label="Title" defaultValue="Weekly review" />
          <Bob.Tooltip label="Attach a file">
            <Bob.IconButton aria-label="Attach a file">
              <svg viewBox="0 0 16 16" />
            </Bob.IconButton>
          </Bob.Tooltip>
        </Bob.Modal>,
      ),
    );
    mounted.push(() => (act(() => root.unmount()), host.remove()));
    const field = document.querySelector<HTMLInputElement>('input[aria-label="Title"]')!;
    const attach = document.querySelector<HTMLButtonElement>('button[aria-label="Attach a file"]')!;
    act(() => field.focus());
    hover(attach);
    wait(370);
    expect(tooltip()).not.toBeNull();
    const escape = () => act(() => void field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    escape();
    expect(tooltip()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field);
    escape();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Escape with no tooltip showing goes on to the page', () => {
    render(search());
    const seen = vi.fn();
    document.addEventListener('keydown', seen);
    act(() => void document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    document.removeEventListener('keydown', seen);
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it('sits over a Modal: its positioner has tooltip-positioner, and bob.css puts that layer above the Modal\'s (SB-042)', () => {
    render(search({ open: true }));
    expect(tooltip()!.parentElement!.className).toContain('tooltip-positioner');
    const css = readFileSync('dist/bob.css', 'utf8');
    expect(css).toContain('.tooltip-positioner{z-index:var(--z-tooltip)}');
    const z = (name: string) => Number(css.match(new RegExp(`--z-${name}:\\s*(\\d+)`))![1]);
    expect(css).toMatch(/\.modal\{[^}]*z-index:var\(--z-modal\)/);
    expect(z('tooltip')).toBeGreaterThan(Math.max(z('modal'), z('menu'), z('toast')));
  });

  for (const [name, set] of [
    ['Windows', () => platform('Win32')],
    ['Linux', () => platform('Linux x86_64')],
    ['Windows (userAgentData)', () => void Object.defineProperty(navigator, 'userAgentData', { configurable: true, get: () => ({ platform: 'Windows' }) })],
  ] as const) {
    it(`on ${name}, ⌘ reads Ctrl: in a tooltip's chip and in a Kbd chord`, () => {
      set();
      try {
        render(search({ open: true }));
        expect([...tooltip()!.querySelectorAll('kbd')].map((k) => k.textContent)).toEqual(['Ctrl', 'K']);
        const { host } = render(<Bob.Kbd>⌘K</Bob.Kbd>);
        expect(host.textContent).toBe('Ctrl+K');
      } finally {
        delete (navigator as { userAgentData?: unknown }).userAgentData;
      }
    });
  }

  it('on a Mac, and in an iPad, ⌘ stays ⌘', () => {
    for (const name of ['MacIntel', 'iPad']) {
      platform(name);
      const { host } = render(<Bob.Kbd>⌘K</Bob.Kbd>);
      expect(host.textContent, name).toBe('⌘K');
      for (const unmount of mounted.splice(0)) unmount();
    }
  });
});

describe('NavRow and ListRow as a Tooltip\'s control (SB-042)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    for (const unmount of mounted.splice(0)) unmount();
    vi.useRealTimers();
  });

  it('NavRow takes a ref to its <button>, passes aria-* and data-* on, and shows a Tooltip', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    const { host } = render(
      <Bob.Tooltip label="Inbox" keys={['G', 'I']}>
        <Bob.NavRow ref={ref} label="Inbox" onClick={onClick} aria-describedby="hint" data-testid="inbox" />
      </Bob.Tooltip>,
    );
    const row = host.querySelector('button')!;
    expect(ref.current).toBe(row);
    expect(row.dataset.testid).toBe('inbox');
    expect(row.className).toBe('nav-row');
    hover(row);
    wait(370);
    expect(tooltip()?.textContent).toBe('Inbox·GI');
    expect(row.getAttribute('aria-describedby')).toBe(`hint ${tooltip()!.id}`);
    act(() => row.click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ListRow takes a ref to its <div>, passes aria-* on, shows a Tooltip, and still opens on Enter', () => {
    const ref = React.createRef<HTMLDivElement>();
    const onClick = vi.fn();
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() =>
      root.render(
        <Bob.Tooltip label="Open SB-042">
          <Bob.ListRow ref={ref} id="SB-042" title="The id counter" onClick={onClick} aria-label="SB-042 The id counter" />
        </Bob.Tooltip>,
      ),
    );
    mounted.push(() => (act(() => root.unmount()), host.remove()));
    const row = host.querySelector<HTMLDivElement>('.list-row')!;
    expect(ref.current).toBe(row);
    expect(row.getAttribute('aria-label')).toBe('SB-042 The id counter');
    expect(row.getAttribute('role')).toBe('button');
    hover(row);
    wait(370);
    expect(tooltip()?.textContent).toBe('Open SB-042');
    expect(row.getAttribute('aria-describedby')).toBe(tooltip()!.id);
    act(() => void row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
    expect(onClick).toHaveBeenCalledTimes(1);
    act(() => row.click());
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('a passive ListRow (no onClick, no id) stays passive: no role, no tabindex, no id text; its <div> carries the trigger id', () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() =>
      root.render(
        <Bob.Tooltip label="Hi">
          <Bob.ListRow title="x" />
        </Bob.Tooltip>,
      ),
    );
    mounted.push(() => (act(() => root.unmount()), host.remove()));
    const row = host.querySelector<HTMLDivElement>('.list-row')!;
    expect(row.hasAttribute('role')).toBe(false);
    expect(row.hasAttribute('tabindex')).toBe(false);
    expect(row.querySelector('.list-row-id')!.textContent).toBe('');
    expect(row.id).toMatch(/^base-ui-/);
    hover(row);
    wait(370);
    expect(tooltip()?.textContent).toBe('Hi');
  });

  it('a ListRow with an id keeps it as its text, and its <div> carries the trigger id', () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() =>
      root.render(
        <Bob.Tooltip label="Hi">
          <Bob.ListRow id="SB-042" title="x" onClick={() => {}} />
        </Bob.Tooltip>,
      ),
    );
    mounted.push(() => (act(() => root.unmount()), host.remove()));
    const row = host.querySelector<HTMLDivElement>('.list-row')!;
    expect(row.querySelector('.list-row-id')!.textContent).toBe('SB-042');
    expect(row.id).toMatch(/^base-ui-/);
    expect(row.getAttribute('role')).toBe('button');
  });

  it('a native control keeps its own id', () => {
    const { trigger } = render(
      <Bob.Tooltip label="Archive">
        <button id="archive">Archive</button>
      </Bob.Tooltip>,
    );
    expect(trigger.id).toBe('archive');
  });
});

describe('a controlled tooltip in a Modal (SB-042 review)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    for (const unmount of mounted.splice(0)) unmount();
    vi.useRealTimers();
  });

  it('with open and onOpenChange, one Escape closes only the tooltip; a second closes the Modal', () => {
    const onClose = vi.fn();
    function Controlled() {
      const [open, setOpen] = React.useState(false);
      return (
        <Bob.Modal title="New ticket" onClose={onClose}>
          <Bob.Input aria-label="Title" />
          <Bob.Tooltip label="Attach a file" open={open} onOpenChange={setOpen}>
            <Bob.IconButton aria-label="Attach a file">
              <svg viewBox="0 0 16 16" />
            </Bob.IconButton>
          </Bob.Tooltip>
        </Bob.Modal>
      );
    }
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() => root.render(<Controlled />));
    mounted.push(() => (act(() => root.unmount()), host.remove()));
    const field = document.querySelector<HTMLInputElement>('input[aria-label="Title"]')!;
    act(() => field.focus());
    hover(document.querySelector<HTMLButtonElement>('button[aria-label="Attach a file"]')!);
    wait(370);
    expect(tooltip()).not.toBeNull();
    const escape = () => act(() => void field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    escape();
    expect(tooltip()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    escape();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
