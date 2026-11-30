import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Activity,
  Archive,
  BookOpen,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  FileText,
  Inbox,
  ListChecks,
  ReceiptText,
  Scale,
  Settings,
  SquareKanban,
  Sun,
} from 'lucide-react';
import { Icon, NavRow, StatusDot, type IconComponent, type IconFill } from '../../src';

export default {
  title: 'Lists/NavRow',
  component: NavRow,
  argTypes: {
    label: { control: 'text', description: 'The destination\'s name.' },
    count: { control: 'number', description: 'A count on the right. `null` or left out shows none; 0 shows 0.' },
    active: { control: 'boolean', description: 'The current destination: a lighter background and brighter text.' },
    icon: { control: false, description: "A 16px icon before the label, 6px from it: the app's icon component, such as a lucide-react icon (`icon={Inbox}`), or an `<svg>`." },
    iconFill: { control: 'inline-radio', options: ['tint', 'solid', 'none'], description: "The active row's icon fill (DD-042): `tint` 30% (the default for now), `solid`, or `none`, the outline. Pass `none` for an open-path icon such as Activity." },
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
      <NavRow label="Activity" count={2} icon={Activity} iconFill="none" />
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

// The active icon's fill on every nav item pm-board and Makron need (DD-042, map.mjs). For each
// icon: the row at rest, then the active row with each iconFill (solid, tint, none), then the
// three at 3x so each shape reads. Terje picks the rule by eye; the default is tint for now.
const PM_NAV: [string, IconComponent][] = [
  ['Inbox', Inbox],
  ['Tickets', SquareKanban],
  ['Documents', FileText],
  ['Plans', ListChecks],
  ['Decisions', Scale],
  ['Glossary', BookOpen],
  ['Archive', Archive],
  ['Activity', Activity],
];
const MAKRON_NAV: [string, IconComponent][] = [
  ['Today', Sun],
  ['This week', CalendarDays],
  ['Reports', ChartColumn],
  ['Invoice', ReceiptText],
  ['Review', ClipboardCheck],
  ['Settings', Settings],
];
const HEAD: React.CSSProperties = { fontSize: 'var(--fs-11)', color: 'var(--text-secondary)', fontFamily: 'var(--sans)' };

function SolidStudy({ items }: { items: [string, IconComponent][] }) {
  const big = (icon: IconComponent, fill: IconFill) => (
    <span className="text-primary" style={{ zoom: 3, display: 'inline-flex' }}>
      <Icon icon={icon} size="md" fill={fill} />
    </span>
  );
  return (
    <div className="surface-app p-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 132px) repeat(3, 48px)', gap: '6px 10px', alignItems: 'center' }}>
      {['rest', 'active, solid', 'active, tint', 'active, none', 'solid', 'tint', 'none'].map((h) => (
        <span key={h} style={HEAD}>
          {h}
        </span>
      ))}
      {items.map(([label, icon]) => (
        <React.Fragment key={label}>
          <NavRow label={label} icon={icon} />
          <NavRow label={label} icon={icon} active iconFill="solid" />
          <NavRow label={label} icon={icon} active iconFill="tint" />
          <NavRow label={label} icon={icon} active iconFill="none" />
          {big(icon, 'solid')}
          {big(icon, 'tint')}
          {big(icon, 'none')}
        </React.Fragment>
      ))}
    </div>
  );
}

export const SolidPmBoard: StoryObj = {
  name: 'Active icon fill, pm-board',
  render: () => <SolidStudy items={PM_NAV} />,
};

export const SolidMakron: StoryObj = {
  name: 'Active icon fill, Makron',
  render: () => <SolidStudy items={MAKRON_NAV} />,
};
