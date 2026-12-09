// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import * as Bob from '@terjeballestad/bob';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderHtml, samples } from './samples';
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

/** The declarations of every rule in the built bob.css whose selector list holds `selector`
 *  exactly. The minifier may merge two rules with the same body into one selector list. */
export function declarations(selector: string): string {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => splitSelectors(m[1]).includes(selector))
    .map((m) => m[2])
    .join(';');
}


describe('render', () => {
  const components = Object.keys(Bob).filter((k) => /^[A-Z]/.test(k));

  it('has a render sample for every component', () => {
    expect(Object.keys(samples).sort()).toEqual(components.sort());
  });

  for (const name of Object.keys(samples)) {
    // Every class a component renders is one of Bob's component classes, defined in the
    // built bob.css. Base UI adds a class of its own, with its own <style>, to Select's list
    // (base-ui-disable-scrollbar). The minifier merges two rules with the same body into one
    // selector list (.list-row-age,.nav-row-count{), so a class may end in a comma.
    it(`${name} renders from the built package with Bob's class names`, () => {
      const html = renderHtml(samples[name]());
      const classes = [...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c && !c.startsWith('base-ui-'));
      expect(classes.length).toBeGreaterThan(0);
      for (const cls of classes) expect(css, cls).toMatch(new RegExp(`\\.${cls}[{:,]`));
    });
  }

  it('the stylesheet holds the tokens, and importing the package loads it', () => {
    expect(readFileSync('dist/bob.css', 'utf8')).toContain('--bg-accent:');
    expect(readFileSync('dist/index.js', 'utf8').startsWith("import './bob.css';")).toBe(true);
  });
});

describe('Button', () => {
  const button = (el: JSX.Element) => {
    const host = document.createElement('div');
    host.innerHTML = renderHtml(el);
    return host.querySelector('button')!;
  };

  it('text renders btn and btn-text, with no size class, and is type="button" unless the app says otherwise', () => {
    const text = button(<Bob.Button variant="text" size="sm" className="text-muted">stop</Bob.Button>);
    expect(text.className).toBe('btn btn-text text-muted');
    expect(text.getAttribute('type')).toBe('button');
    expect(button(<Bob.Button variant="text" type="submit">send</Bob.Button>).getAttribute('type')).toBe('submit');
  });

  it('danger-tint at size xs renders btn-xs and btn-danger-tint, for a stop button in a row', () => {
    const stop = button(<Bob.Button variant="danger-tint" size="xs" className="font-mono">stop</Bob.Button>);
    expect(stop.className).toBe('btn btn-xs btn-danger-tint font-mono');
  });

  it('every variant is type="button" unless the app says otherwise (1.2)', () => {
    const save = button(<Bob.Button variant="ghost">Save</Bob.Button>);
    expect(save.className).toBe('btn btn-md btn-ghost');
    expect(save.getAttribute('type')).toBe('button');
    expect(button(<Bob.Button>Save</Bob.Button>).getAttribute('type')).toBe('button');
    expect(button(<Bob.Button type="submit">Save</Bob.Button>).getAttribute('type')).toBe('submit');
  });
});

describe('refs (2.3)', () => {
  // A Tooltip's trigger needs a ref to its element, so Button and IconButton pass theirs on.
  it('Button and IconButton give their ref to the <button>', () => {
    const button = React.createRef<HTMLButtonElement>();
    const icon = React.createRef<HTMLButtonElement>();
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() =>
      root.render(
        <>
          <Bob.Button ref={button}>Save</Bob.Button>
          <Bob.IconButton ref={icon} aria-label="More">⋯</Bob.IconButton>
        </>,
      ),
    );
    expect(button.current?.tagName).toBe('BUTTON');
    expect(button.current?.textContent).toBe('Save');
    expect(icon.current?.getAttribute('aria-label')).toBe('More');
    act(() => root.unmount());
    host.remove();
  });

  it('Kbd md is 12px at 500, 18px high', () => {
    const kbd = new DOMParser().parseFromString(renderHtml(<Bob.Kbd size="md">K</Bob.Kbd>), 'text/html').querySelector('kbd')!;
    expect(kbd.className).toBe('kbd-md');
    expect(declarations('.kbd-md')).toMatch(/height:18px.*font-size:var\(--fs-12\).*font-weight:var\(--fw-medium\)/);
  });
});

describe('Button look (DD-041)', () => {
  it('secondary, ghost and danger-ghost draw no border of their own: only btn\'s transparent one', () => {
    for (const v of ['secondary', 'ghost', 'danger-ghost']) expect(declarations(`.btn-${v}`), v).not.toMatch(/border/);
    expect(declarations('.btn')).toContain('border:1px solid #0000');
  });

  it('primary is indigo 8 with white text and the button shadow, and the deprecated accent looks the same', () => {
    expect(declarations('.btn-primary')).toBe('background:var(--bg-accent-strong);color:var(--text-on-solid);box-shadow:var(--shadow-button)');
    expect(declarations('.btn-accent')).toBe(declarations('.btn-primary'));
    expect(declarations('.btn-accent:hover:not(:disabled)')).toBe(declarations('.btn-primary:hover:not(:disabled)'));
  });

  it('no Button variant has a pressed style: pressed looks the same as hover', () => {
    expect(css).not.toMatch(/\.btn[a-z-]*:active/);
  });
});

describe('Button icon and IconButton (DD-041)', () => {
  const host = (el: JSX.Element) => {
    const div = document.createElement('div');
    div.innerHTML = renderHtml(el);
    return div;
  };

  it('Button puts its icon in a 14px slot before the label, hidden from screen readers', () => {
    const button = host(<Bob.Button icon={<svg viewBox="0 0 16 16" />}>Add task</Bob.Button>).querySelector('button')!;
    const slot = button.firstElementChild!;
    expect(slot.className).toBe('btn-icon');
    expect(slot.getAttribute('aria-hidden')).toBe('true');
    expect(slot.querySelector('svg')).not.toBeNull();
    expect(button.textContent).toBe('Add task');
    expect(host(<Bob.Button>Add task</Bob.Button>).querySelector('.btn-icon')).toBeNull();
    expect(declarations('.btn-icon')).toMatch(/width:14px;height:14px/);
    expect(declarations('.btn:not(.btn-text):has(>.btn-icon:first-child)')).toBe('--btn-pad-start:8px');
    expect(declarations('.btn-md')).toContain('padding-inline:var(--btn-pad-start,12px) 12px');
  });

  it('IconButton is a square ghost button, 28px by default and 24px at xs, named by its aria-label', () => {
    const sm = host(<Bob.IconButton aria-label="More actions"><svg viewBox="0 0 16 16" /></Bob.IconButton>).querySelector('button')!;
    expect(sm.className).toBe('btn btn-ghost icon-btn icon-btn-sm');
    expect(sm.getAttribute('aria-label')).toBe('More actions');
    expect(sm.getAttribute('type')).toBe('button');
    const xs = host(<Bob.IconButton aria-label="Close" size="xs" className="ml-auto">×</Bob.IconButton>).querySelector('button')!;
    expect(xs.className).toBe('btn btn-ghost icon-btn icon-btn-xs ml-auto');
    expect(declarations('.icon-btn-sm')).toBe('width:var(--control-sm);height:var(--control-sm)');
    expect(declarations('.icon-btn-xs')).toBe('width:var(--control-xs);height:var(--control-xs)');
  });
});

describe('fields (DD-041)', () => {
  it('Input, Textarea, SearchInput and the Select trigger put the focus ring on their border', () => {
    for (const f of ['input', 'textarea', 'search', 'select-trigger'])
      expect(declarations(`.${f}:focus-visible`), f).toBe('outline-offset:calc(-1 * var(--focus-ring-width))');
  });

  it('with an error, the ring stays 2px outside, so the red border still shows', () => {
    for (const f of ['input', 'textarea', 'search', 'select-trigger'])
      expect(declarations(`.${f}[aria-invalid=true]:focus-visible`), f).toBe('outline-offset:var(--focus-ring-offset)');
  });

  it('a disabled Input, Textarea or SearchInput is at half opacity, as Button and Select', () => {
    for (const f of ['input', 'textarea', 'search']) expect(declarations(`.${f}:disabled`), f).toBe('opacity:.5;cursor:not-allowed');
  });

  it('SearchInput is 13px, with a 14px search glyph drawn on the input; it renders the one <input> as in 2.0', () => {
    const div = document.createElement('div');
    div.innerHTML = renderHtml(<Bob.SearchInput placeholder="Filter" className="w-50" aria-label="Filter tickets" />);
    const input = div.querySelector('.search')!;
    expect(input.tagName).toBe('INPUT');
    expect(div.querySelectorAll('span, svg').length).toBe(0);
    expect(input.className).toBe('search w-50');
    const search = declarations('.search');
    expect(search).toContain('font-size:var(--fs-13)');
    expect(search).toContain('padding:0 8px 0 28px');
    expect(search).toMatch(/background-image:url\("data:image\/svg\+xml,[^"]*stroke='%23909193'/);
    expect(search).toContain('background-position:8px');
    expect(search).toContain('background-size:14px 14px');
  });
});

describe('Card and ListRow: focus and selected (DD-041)', () => {
  const host = (el: JSX.Element) => {
    const div = document.createElement('div');
    div.innerHTML = renderHtml(el);
    return div;
  };

  it('a selected Card takes card-selected and aria-current; the focus ring sits on its edge', () => {
    const card = host(<Bob.Card selected onClick={() => {}}>A card</Bob.Card>).querySelector('.card')!;
    expect(card.className).toBe('card card-action card-selected');
    expect(card.getAttribute('aria-current')).toBe('true');
    expect(host(<Bob.Card>A card</Bob.Card>).querySelector('.card')!.hasAttribute('aria-current')).toBe(false);
    expect(declarations('.card:focus-visible')).toBe('outline-offset:0');
    expect(declarations('.card-selected')).toBe('background-image:linear-gradient(var(--bg-selected),var(--bg-selected));--text-muted:var(--surface-selected-text,var(--text-secondary))');
    // Hover keeps the selected fill, as on the active NavRow.
    expect(declarations('.card-action:hover:not(.card-selected)')).toContain('background-color:var(--bg-card-hover)');
    expect(declarations('.card')).not.toMatch(/(^|;)background:/);
  });

  it('a selected ListRow takes list-row-selected and aria-current', () => {
    const row = host(<Bob.ListRow id="SB-042" title="A ticket" selected onClick={() => {}} />).querySelector('.list-row')!;
    expect(row.className).toBe('list-row list-row-selected');
    expect(row.getAttribute('aria-current')).toBe('true');
    expect(host(<Bob.ListRow id="SB-042" title="A ticket" done />).querySelector('.list-row')!.className).toBe('list-row list-row-done');
    expect(declarations('.list-row-selected')).toBe('background-image:linear-gradient(var(--bg-selected),var(--bg-selected));--text-muted:var(--surface-selected-text,var(--text-secondary))');
    expect(declarations('.list-row')).not.toMatch(/(^|;)background:/);
  });

  it('a surface names the meta text of a selected item on it: primary on a floating surface, secondary elsewhere', () => {
    for (const c of ['.surface-floating', '.modal-box', '.toast', '.select-popup'])
      expect(declarations(c), c).toContain('--surface-selected-text:var(--text-primary)');
    for (const c of ['.surface-app', '.surface-panel', '.surface-card', '.card'])
      expect(declarations(c), c).toContain('--surface-selected-text:var(--text-secondary)');
  });

  it('ListRow focus is the hover fill and a 1px inset accent line, not a ring; a done row comes back to full opacity', () => {
    expect(declarations('.list-row:focus-visible')).toBe('box-shadow:inset 0 0 0 var(--focus-ring-width) var(--outline-focus);outline:none');
    expect(declarations('.list-row:focus-visible:not(.list-row-selected)')).toBe('background-color:var(--surface-hover,var(--bg-panel-hover))');
    expect(declarations('.list-row-done:focus-visible')).toBe('opacity:1');
  });
});

describe('className on Modal, SectionLabel and StatusDot', () => {
  const host = (el: JSX.Element) => {
    const div = document.createElement('div');
    div.innerHTML = renderHtml(el);
    return div;
  };

  it("Modal puts it on the box, after Bob's class", () => {
    const box = host(<Bob.Modal open title="Title" className="w-[720px]">Body</Bob.Modal>).querySelector('[role="dialog"]')!;
    expect(box.className).toBe('modal-box modal-box-md w-[720px]');
    expect(host(<Bob.Modal open title="Title">Body</Bob.Modal>).querySelector('[role="dialog"]')!.className).toBe('modal-box modal-box-md');
  });

  it('Modal takes a size: sm 400px, md 560px (the default, as 2.0), lg 720px (DD-041)', () => {
    const box = (size: 'sm' | 'md' | 'lg') => host(<Bob.Modal open size={size} title="Title">Body</Bob.Modal>).querySelector('[role="dialog"]')!.className;
    expect(box('sm')).toBe('modal-box modal-box-sm');
    expect(box('lg')).toBe('modal-box modal-box-lg');
    expect(declarations('.modal-box')).toContain('width:min(var(--modal-width,560px),92vw)');
    expect(declarations('.modal-box-sm')).toBe('--modal-width:400px');
    expect(declarations('.modal-box-md')).toBe('--modal-width:560px');
    expect(declarations('.modal-box-lg')).toBe('--modal-width:720px');
  });

  it("Modal has Linear's five-layer shadow, a 40% scrim, and fades in with @starting-style however it mounts (DD-041)", () => {
    expect(declarations('.modal-box')).toContain('box-shadow:var(--shadow-dialog)');
    expect(css).toContain('--shadow-dialog:0 4px 40px var(--black-a10), 0 3px 20px var(--black-a12), 0 3px 12px var(--black-a12), 0 2px 8px var(--black-a12), 0 1px 1px var(--black-a12)');
    // Its own 40% scrim; --bg-scrim keeps 55% for an app's other backdrops.
    expect(css).toMatch(/--bg-scrim-modal:var\(--black-a40\)/);
    expect(css).toMatch(/--bg-scrim:var\(--black-a55\)/);
    expect(declarations('.modal')).toContain('background:var(--bg-scrim-modal)');
    expect(css).toContain('@media (prefers-reduced-motion:no-preference){.modal-box{transition:opacity var(--dur) var(--ease),transform var(--dur) var(--ease)}.modal-box[data-starting-style]{opacity:0;transform:scale(.98)}@starting-style{.modal-box{opacity:0;transform:scale(.98)}}}'.replace('@media (', '@media('));
  });

  it("SectionLabel puts it on the label, after Bob's class", () => {
    expect(host(<Bob.SectionLabel className="mt-5">Planned</Bob.SectionLabel>).querySelector('[class^="section-label"]')!.className).toBe('section-label mt-5');
    expect(host(<Bob.SectionLabel>Planned</Bob.SectionLabel>).querySelector('[class^="section-label"]')!.className).toBe('section-label');
  });

  it("StatusDot puts it on the dot, after Bob's classes, in every state (1.4)", () => {
    const dot = (el: JSX.Element) => host(el).querySelector('.status-dot')!.className;
    for (const state of ['dashed', 'outline', 'staged', 'solid'] as const) {
      expect(dot(<Bob.StatusDot state={state} className="self-center" />), state).toBe('status-dot self-center');
      expect(dot(<Bob.StatusDot state={state} />), state).toBe('status-dot');
    }
    expect(dot(<Bob.StatusDot state="live" className="self-center" />)).toBe('status-dot status-dot-live self-center');
    expect(dot(<Bob.StatusDot state="live" />)).toBe('status-dot status-dot-live');
  });
});
