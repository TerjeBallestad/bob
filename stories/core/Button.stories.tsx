import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../src';
import { Play, Plus } from 'lucide-react';

export default {
  title: 'Core/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'danger', 'danger-ghost', 'danger-tint', 'text'],
      description: 'How much the button stands out. One `primary` per view; `danger` only for an action that destroys data; `text` for an action that reads as text. `accent` is deprecated: it renders as `primary`, and 3.0 removes it.',
    },
    icon: { control: false, description: 'A 14px icon before the label, 6px from it. Pass an `<svg>`.' },
    size: { control: 'inline-radio', options: ['md', 'sm', 'xs'], description: '`sm` for toolbars, rows and dense forms; `xs` for a button inside a dense row; `md` everywhere else. `text` ignores it.' },
    keyHint: { control: 'text', description: 'The key that runs this action, such as `A`: shown as " · A" under the pointer and on keyboard focus. Only for the one main action on a screen. The app binds the key.' },
    disabled: { control: 'boolean', description: 'The native attribute. The button leaves the tab order.' },
    children: { control: 'text', description: 'The label: a verb, or a verb and a noun.' },
    className: { control: 'text', description: 'Tailwind utilities that win over Bob\'s classes, for example `px-8`.' },
  },
} satisfies Meta<typeof Button>;

export const Default: StoryObj<typeof Button> = {
  render: (args) => <Button {...args} />,
  args: { variant: 'primary', children: 'Save' },
};

export const Variants: StoryObj = {
  render: () => (
    <div className="grid gap-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button variant="primary">primary</Button>
        <Button variant="secondary">secondary</Button>
        <Button variant="ghost">ghost</Button>
        <Button variant="danger">danger</Button>
        <Button variant="danger-ghost">danger-ghost</Button>
        <Button variant="danger-tint">danger-tint</Button>
        <Button disabled>disabled</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button variant="primary" size="sm">primary</Button>
        <Button variant="secondary" size="sm">secondary</Button>
        <Button variant="ghost" size="sm">ghost</Button>
        <Button variant="danger" size="sm">danger</Button>
        <Button variant="danger-ghost" size="sm">danger-ghost</Button>
        <Button variant="danger-tint" size="sm">danger-tint</Button>
        <Button size="sm" disabled>disabled</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button variant="primary" size="xs">primary</Button>
        <Button variant="secondary" size="xs">secondary</Button>
        <Button variant="ghost" size="xs">ghost</Button>
        <Button variant="danger" size="xs">danger</Button>
        <Button variant="danger-ghost" size="xs">danger-ghost</Button>
        <Button variant="danger-tint" size="xs">danger-tint</Button>
        <Button size="xs" disabled>disabled</Button>
      </div>
    </div>
  ),
};

// A 14px icon before the label, 6px from it, with 8px padding on the icon side. The icons are
// lucide-react's, as an app passes them (DD-042).
export const WithIcon: StoryObj = {
  name: 'With icon',
  render: () => (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button icon={Plus}>Add task</Button>
      <Button variant="secondary" icon={Play}>Start</Button>
      <Button variant="ghost" size="sm" icon={Plus}>Add task</Button>
      <Button variant="secondary" size="xs" icon={Play}>Start</Button>
    </div>
  ),
};

// The text variant where an app puts it: in a top bar, under a user's name, at the end of a row.
// It takes its font and colour from the classes beside it.
export const Text: StoryObj = {
  render: () => (
    <div className="grid w-80 gap-3">
      <div className="flex items-center justify-between rounded-btn border border-subtle bg-card px-3 py-2">
        <span className="text-caption text-secondary">Timer running · 0:42</span>
        <Button variant="text" className="text-label text-danger-soft">stop</Button>
      </div>
      <div className="grid gap-0.5 rounded-btn border border-subtle bg-sidebar px-3 py-2">
        <span className="text-body text-primary">Ada Park</span>
        <Button variant="text" className="justify-self-start text-caption text-muted hover:text-primary">sign out</Button>
      </div>
      <div className="flex items-center justify-between rounded-btn border border-subtle bg-card px-3 py-2">
        <span className="font-mono text-tiny text-secondary">12:30→ · running</span>
        <Button variant="danger-tint" size="xs" className="font-mono">stop</Button>
      </div>
      <div className="flex items-center justify-between rounded-btn border border-subtle bg-card px-3 py-2">
        <span className="font-mono text-tiny text-secondary">09:00–10:30 · design review</span>
        <Button variant="text" aria-label="Delete entry" className="text-base text-muted hover:text-danger-soft">×</Button>
      </div>
      <div className="flex items-center gap-3 text-caption text-secondary">
        <Button variant="text">inherits</Button>
        <Button variant="text" disabled>disabled</Button>
      </div>
    </div>
  ),
};

// The one main action on a screen, with its key (2.5, SB-037). Move the pointer over it, or Tab
// to it: " · A" fades in and the label brightens, in 200ms.
export const KeyHint: StoryObj = {
  name: 'Key hint',
  render: () => (
    <div className="flex items-center gap-2.5">
      <Button variant="ghost" icon={Plus} keyHint="A">Add task</Button>
      <Button variant="primary" keyHint="⌘↵">Save</Button>
    </div>
  ),
};
