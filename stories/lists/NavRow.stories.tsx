import type { Meta, StoryObj } from '@storybook/react-vite';
import { Activity, FileText, Inbox, SquareKanban } from 'lucide-react';
import { NavRow, StatusDot } from '../../src';

export default {
  title: 'Lists/NavRow',
  component: NavRow,
  argTypes: {
    label: { control: 'text', description: 'The destination\'s name.' },
    count: { control: 'number', description: 'A count on the right. `null` or left out shows none; 0 shows 0.' },
    active: { control: 'boolean', description: 'The current destination: a lighter background and brighter text.' },
    icon: { control: false, description: "A 16px icon before the label, 6px from it: the app's icon component, such as a lucide-react icon (`icon={Inbox}`), or an `<svg>`. The active row keeps the outline icon." },
    dot: { control: false, description: 'A StatusDot before the label.' },
    onClick: { description: 'Called on a click or on Enter and Space: NavRow is a button.' },
    style: { control: false, description: 'Inline styles, merged last.' },
  },
} satisfies Meta<typeof NavRow>;

export const Default: StoryObj<typeof NavRow> = {
  render: (args) => (
    <div className="w-55">
      <NavRow {...args} />
    </div>
  ),
  args: { label: 'Inbox', count: 12, active: true, icon: Inbox },
};

export const Sidebar: StoryObj = {
  name: 'A sidebar',
  render: () => (
    <div className="w-55">
      <NavRow label="Inbox" count={12} active icon={Inbox} />
      <NavRow label="Tickets" count={4} icon={SquareKanban} />
      <NavRow label="Documents" icon={FileText} />
      <NavRow label="Activity" count={2} icon={Activity} />
    </div>
  ),
};

// The 2.1 sidebar: a StatusDot before the label, 8px from it. It still works.
export const WithDot: StoryObj = {
  name: 'With a dot',
  render: () => (
    <div className="w-55">
      <NavRow label="Inbox" count={12} active dot={<StatusDot state="live" color="var(--bg-green)" />} />
      <NavRow label="Planned" count={4} dot={<StatusDot state="outline" color="var(--text-muted)" size={7} />} />
      <NavRow label="Done" count={null} dot={<StatusDot state="solid" color="var(--text-muted)" size={7} />} />
    </div>
  ),
};
