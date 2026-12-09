import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, ExternalLink, Flag, Inbox } from 'lucide-react';
import { CheckButton, Chip, Icon, IconButton, ListRow, NavRow } from '../../src';
import { StateGrid, cells } from '../shared/StateGrid';

// Rows and nav rows in each state. A row with onClick is a keyboard control
// (role button, Tab, Enter and Space), so it shows the focus ring too.
export default { title: 'Lists/States', tags: ['!autodocs'] } satisfies Meta;

// Counts clicks in window.bobClicks, for the keyboard checks in visual/keyboard.visual.ts.
const noop = () => {
  const w = window as unknown as { bobClicks?: number };
  w.bobClicks = (w.bobClicks ?? 0) + 1;
};
const ROW_STATES = ['rest', 'hover', 'focus'] as const;

// The grids are test fixtures, so each code block shows the control as an app writes it.
// Focus is the hover fill and a 1px accent line inside the row. A selected row (the record open in
// the detail panel) keeps its tint under the pointer and on focus (DD-041). A done row shows the
// done shape and fades to 50%, with no strike line (DD-042).
const ROWS = ['row', 'selected', 'done'] as const;
export const Rows: StoryObj = {
  parameters: {
    pseudo: { hover: cells(ROWS, 'hover'), focusVisible: cells(ROWS, 'focus') },
    docs: { source: { code: '<ListRow id="SB-042" title="The id counter" meta={<Chip mono>task</Chip>} onClick={open} />\n<ListRow id="SB-042" title="The id counter" selected onClick={open} />' } },
  },
  render: () => (
    <StateGrid
      states={ROW_STATES}
      rows={ROWS}
      width={210}
      cell={(r) => (
        <ListRow id="SB-042" title="The id counter" meta={<Chip mono>task</Chip>} done={r === 'done'} selected={r === 'selected'} onClick={noop} />
      )}
    />
  ),
};

// With an icon, the active row fills it with the 30% tint, the default for now (DD-042).
const NAV_ROWS = ['nav-row', 'active', 'icon', 'icon-active'] as const;
export const NavRows: StoryObj = {
  name: 'NavRow',
  parameters: {
    pseudo: { hover: cells(NAV_ROWS, 'hover'), focusVisible: cells(NAV_ROWS, 'focus') },
    docs: { source: { code: '<NavRow label="Inbox" count={12} active onClick={goToInbox} />\n<NavRow label="Inbox" icon={Inbox} count={12} active onClick={goToInbox} />' } },
  },
  render: () => (
    <StateGrid
      states={ROW_STATES}
      rows={NAV_ROWS}
      width={180}
      cell={(r) => <NavRow label="Inbox" count={12} active={r.endsWith('active')} icon={r.startsWith('icon') ? Inbox : undefined} />}
    />
  ),
};

// A selected row on each surface (DD-041). Its id, meta and age take the surface's
// --surface-selected-text: the secondary grey on the panel and a card, primary on a floating
// surface, where secondary fails AA on the tint. axe checks each (visual/a11y.visual.ts).
const SURFACES = ['panel', 'card', 'floating'] as const;
const SURFACE_CLASS: Record<string, string> = {
  panel: 'surface-panel rounded-xl',
  card: 'surface-card rounded-sm shadow-card',
  floating: 'surface-floating rounded-xl border border-strong shadow-floating',
};
export const SelectedOnSurfaces: StoryObj = {
  name: 'Selected row on surfaces',
  parameters: { docs: { source: { code: '<div className="surface-floating …">\n  <ListRow id="SB-042" title="The id counter" age="2d" selected onClick={open} />\n</div>' } } },
  render: () => (
    <div className="grid w-110 gap-3">
      {SURFACES.map((s) => (
        <div key={s} className={`p-2 ${SURFACE_CLASS[s]}`}>
          <ListRow id="SB-041" title={`A row on the ${s}`} meta={<Chip mono>task</Chip>} age="1d" onClick={noop} />
          <ListRow id="SB-042" title={`The selected row on the ${s}`} meta={<Chip mono>task</Chip>} age="2d" selected onClick={noop} />
        </div>
      ))}
    </div>
  ),
};

// Counts clicks on a row's hover controls in window.bobActions, for visual/keyboard.visual.ts.
const countAction = () => {
  const w = window as unknown as { bobActions?: number };
  w.bobActions = (w.bobActions ?? 0) + 1;
};

// A row with a check, quiet meta and hover controls (2.5, SB-037). At rest the controls are
// hidden and keep their space, the flag is at 50% and the time in the meta grey. Under the
// pointer and on keyboard focus in the row the controls show, the flag goes to full and the time
// to the secondary grey, all at once. Focus here is on the row's own button (list-row-main).
const SLOT_ROWS = ['slots', 'done', 'selected'] as const;
function SlotRow({ done = false, selected = false, title = 'Weekly review' }: { done?: boolean; selected?: boolean; title?: string }) {
  return (
    <ListRow
      check={<CheckButton aria-label={`Complete ${title}`} checked={done} onCheckedChange={countAction} />}
      id="SB-042"
      title={title}
      meta={
        <>
          <Icon icon={Flag} className="list-row-quiet" />
          09:30
        </>
      }
      actions={
        <>
          <IconButton size="xs" aria-label="Copy id" icon={Copy} onClick={countAction} />
          <IconButton size="xs" aria-label="Open in a new tab" icon={ExternalLink} onClick={countAction} />
        </>
      }
      done={done}
      selected={selected}
      onClick={noop}
    />
  );
}
export const HoverSlots: StoryObj = {
  name: 'Hover slots',
  parameters: {
    pseudo: { hover: cells(SLOT_ROWS, 'hover') },
    docs: {
      source: {
        code: '<ListRow\n  check={<CheckButton aria-label="Complete SB-042" checked={done} onCheckedChange={setDone} />}\n  id="SB-042"\n  title="Weekly review"\n  meta={<><Icon icon={Flag} className="list-row-quiet" />09:30</>}\n  actions={<IconButton size="xs" aria-label="Copy id" icon={Copy} onClick={copy} />}\n  onClick={open}\n/>',
      },
    },
  },
  render: () => <StateGrid states={['rest', 'hover']} rows={SLOT_ROWS} width={300} cell={(r) => <SlotRow done={r === 'done'} selected={r === 'selected'} />} />,
};

// Keyboard focus in a row with slots. On the row's own button (list-row-main) the row draws the
// focus line; on a control the control draws Bob's ring. Either way the row takes the hover fill
// and shows its controls. The check under the pointer is green (CheckButton).
const FOCUS_ROWS = ['row', 'check', 'action'] as const;
export const HoverSlotsFocus: StoryObj = {
  name: 'Hover slots focus',
  parameters: {
    pseudo: {
      focusVisible: ['#row-focus .list-row-main', '#check-focus .check-btn', '#action-focus .list-row-actions .btn:first-child'],
      // The pointer on a control is on its row too.
      hover: ['#row-hover > *', '#check-hover > *', '#check-hover .check-btn', '#action-hover > *', '#action-hover .list-row-actions .btn:first-child'],
    },
  },
  render: () => <StateGrid states={['hover', 'focus']} rows={FOCUS_ROWS} width={300} cell={() => <SlotRow />} />,
};
