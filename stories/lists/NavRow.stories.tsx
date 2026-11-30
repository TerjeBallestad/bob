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
import { Icon, NavRow, StatusDot, type IconComponent } from '../../src';

export default {
  title: 'Lists/NavRow',
  component: NavRow,
  argTypes: {
    label: { control: 'text', description: 'The destination\'s name.' },
    count: { control: 'number', description: 'A count on the right. `null` or left out shows none; 0 shows 0.' },
    active: { control: 'boolean', description: 'The current destination: a lighter background and brighter text.' },
    icon: { control: false, description: "A 16px icon before the label, 6px from it: the app's icon component, such as a lucide-react icon (`icon={Inbox}`), or an `<svg>`." },
    iconSolid: { control: 'boolean', description: 'The active row draws its icon solid (DD-042). `false` keeps the outline. Default `true`.' },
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

// The solid active icon on every nav item pm-board and Makron need (DD-042, map.mjs). For each
// icon: the row at rest, the active row with the icon solid (Bob's default), the active row with
// the outline (iconSolid={false}), the active row with a 30% fill (a proposal, drawn by this
// story's CSS only), then the outline, solid and 30% fill at 3x so each shape reads. Terje picks
// the rule by eye.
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
// The 30% fill: the proposal column only.
const TINT_CSS = '.nav-solid-tint .nav-row-icon > svg, .nav-solid-tint > svg { fill-opacity: 0.3 }';

function SolidStudy({ items }: { items: [string, IconComponent][] }) {
  const big = (icon: IconComponent, solid: boolean, tint = false) => (
    <span className={tint ? 'nav-solid-tint text-primary' : 'text-primary'} style={{ zoom: 3, display: 'inline-flex' }}>
      <Icon icon={icon} size="md" solid={solid} />
    </span>
  );
  return (
    <div className="surface-app p-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 132px) repeat(3, 48px)', gap: '6px 10px', alignItems: 'center' }}>
      <style>{TINT_CSS}</style>
      {['rest', 'active, solid', 'active, outline', 'active, 30% fill', 'outline', 'solid', '30%'].map((h) => (
        <span key={h} style={HEAD}>
          {h}
        </span>
      ))}
      {items.map(([label, icon]) => (
        <React.Fragment key={label}>
          <NavRow label={label} icon={icon} />
          <NavRow label={label} icon={icon} active />
          <NavRow label={label} icon={icon} active iconSolid={false} />
          <div className="nav-solid-tint">
            <NavRow label={label} icon={icon} active />
          </div>
          {big(icon, false)}
          {big(icon, true)}
          {big(icon, true, true)}
        </React.Fragment>
      ))}
    </div>
  );
}

export const SolidPmBoard: StoryObj = {
  name: 'Solid active icon, pm-board',
  render: () => <SolidStudy items={PM_NAV} />,
};

export const SolidMakron: StoryObj = {
  name: 'Solid active icon, Makron',
  render: () => <SolidStudy items={MAKRON_NAV} />,
};
