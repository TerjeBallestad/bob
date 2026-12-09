import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { Copy, ExternalLink, Flag } from 'lucide-react';
import { CheckButton, Chip, Icon, IconButton, ListRow, StatusDot } from '../../src';

export default {
  title: 'Lists/ListRow',
  component: ListRow,
  argTypes: {
    status: { control: false, description: 'A StatusDot shape before the id (DD-042). A done row with no status shows the done shape.' },
    id: { control: 'text', description: 'The record id, in mono.' },
    title: { control: 'text', description: 'The record title. It truncates with an ellipsis.' },
    meta: { control: false, description: 'Anything small after the title, usually a Chip.' },
    age: { control: 'text', description: 'Time since the last change, right-aligned.' },
    check: { control: false, description: 'A control at the start of the row, such as a CheckButton. It sits outside the row\'s button.' },
    actions: { control: false, description: 'Controls at the end of the row, hidden at rest. They show under the pointer and on keyboard focus in the row, and keep their space at rest.' },
    done: { control: 'boolean', description: 'A closed record: the done shape in the accent before the id, and the row at 50%. No strike line.' },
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

// Open rows with a status shape, then the done group, as an app lists them (DD-042, DD-039).
export const WithStatus: StoryObj = {
  name: 'With status',
  render: () => (
    <div className="w-120">
      <ListRow status={<StatusDot shape="dashed" label="Not started" />} id="SB-051" title="Search reads the archive too" age="1h" />
      <ListRow status={<StatusDot shape="ring" progress={0.5} label="Half done" />} id="PLAN-091" title="Port the read side" meta="15/16 tasks" age="2d" />
      <ListRow status={<StatusDot shape="ring" progress={0.75} label="Three quarters done" />} id="PLAN-092" title="Port the write side" meta="20/21 tasks" age="3d" />
      <ListRow id="PLAN-009" title="Visual presentation" meta="10/10 tasks" age="9d" done />
      <ListRow id="PLAN-117" title="Port the animation grammar" meta="4/4 tasks" age="12d" done />
      <ListRow status={<StatusDot shape="canceled" label="Canceled" />} id="PLAN-116" title="A plan that was dropped" age="20d" done />
    </div>
  ),
};

// A check, quiet meta and hover controls (2.5, SB-037). Move the pointer over a row, or Tab
// through the list: the row's controls show, its flag goes to full and its time brightens.
function Task({ id, title, time }: { id: string; title: string; time: string }) {
  const [done, setDone] = React.useState(false);
  return (
    <ListRow
      check={<CheckButton aria-label={`Complete ${title}`} checked={done} onCheckedChange={setDone} />}
      id={id}
      title={title}
      meta={
        <>
          <Icon icon={Flag} className="list-row-quiet" />
          {time}
        </>
      }
      actions={
        <>
          <IconButton size="xs" aria-label={`Copy ${id}`} icon={Copy} />
          <IconButton size="xs" aria-label={`Open ${id} in a new tab`} icon={ExternalLink} />
        </>
      }
      done={done}
      onClick={() => {}}
    />
  );
}
export const HoverSlots: StoryObj = {
  name: 'Hover slots',
  render: () => (
    <div className="w-120">
      <Task id="SB-040" title="Row hover slots" time="09:30" />
      <Task id="SB-041" title="A key hint on the main button" time="11:00" />
      <Task id="SB-042" title="The id counter" time="14:15" />
    </div>
  ),
};
