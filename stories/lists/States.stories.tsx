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
export const Rows: StoryObj = {
  parameters: {
    pseudo: { hover: cells(['row', 'done'], 'hover'), focusVisible: cells(['row', 'done'], 'focus') },
    docs: { source: { code: '<ListRow id="SB-042" title="The id counter" meta={<Chip mono>task</Chip>} onClick={open} />' } },
  },
  render: () => (
    <StateGrid
      states={ROW_STATES}
      rows={['row', 'done']}
      width={210}
      cell={(r) => <ListRow id="SB-042" title="The id counter" meta={<Chip mono>task</Chip>} done={r === 'done'} onClick={noop} />}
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
