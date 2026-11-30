import type { Meta, StoryObj } from '@storybook/react-vite';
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
// the detail panel) keeps its tint under the pointer and on focus (DD-041). A done row keeps its
// strike line and fade until the icon set pass (SB-028).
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

export const NavRows: StoryObj = {
  name: 'NavRow',
  parameters: {
    pseudo: { hover: cells(['nav-row', 'active'], 'hover'), focusVisible: cells(['nav-row', 'active'], 'focus') },
    docs: { source: { code: '<NavRow label="Inbox" count={12} active onClick={goToInbox} />' } },
  },
  render: () => (
    <StateGrid
      states={ROW_STATES}
      rows={['nav-row', 'active']}
      width={180}
      cell={(r) => <NavRow label="Inbox" count={12} active={r === 'active'} />}
    />
  ),
};
