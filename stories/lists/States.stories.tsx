import type { Meta, StoryObj } from '@storybook/react-vite';
import { Inbox } from 'lucide-react';
import { Chip, ListRow, NavRow } from '../../src';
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
