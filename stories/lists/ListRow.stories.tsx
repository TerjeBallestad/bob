import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chip, ListRow } from '../../src';

export default {
  title: 'Lists/ListRow',
  component: ListRow,
  argTypes: {
    id: { control: 'text', description: 'The record id, in mono.' },
    title: { control: 'text', description: 'The record title. It truncates with an ellipsis.' },
    meta: { control: false, description: 'Anything small after the title, usually a Chip.' },
    age: { control: 'text', description: 'Time since the last change, right-aligned.' },
    done: { control: 'boolean', description: 'Strikes the title through and dims the row.' },
    selected: { control: 'boolean', description: 'The selected row, such as the record open in the detail panel: the selection tint and `aria-current`.' },
    onClick: { description: 'Called on a click on the row.' },
    style: { control: false, description: 'Inline styles, merged last.' },
  },
} satisfies Meta<typeof ListRow>;

export const Default: StoryObj<typeof ListRow> = {
  render: (args) => (
    <div className="w-120">
      <ListRow {...args} />
    </div>
  ),
  args: { id: 'SB-042', title: 'The id counter refuses a second SB-042', meta: <Chip mono>task</Chip>, age: '2d' },
};

export const Rows: StoryObj = {
  render: () => (
    <div className="w-120">
      <ListRow id="SB-042" title="The id counter refuses a second SB-042" meta={<Chip mono>task</Chip>} age="2d" />
      <ListRow id="DD-001" title="One server holds every board" age="1d" selected />
      <ListRow id="SB-030" title="A done row" age="9d" done />
    </div>
  ),
};
