import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from '../../src';

export default {
  title: 'Core/Kbd',
  component: Kbd,
  argTypes: {
    children: { control: 'text', description: 'The key or chord, as the user types it: `⌘K`, `/`, `Esc`.' },
    size: { control: 'inline-radio', options: ['sm', 'md'], description: '`sm` 11px mono, the default, inline in text; `md` 12px at 500, 18px high, one key in a Tooltip or a menu row.' },
    style: { control: false, description: 'Inline styles, merged last.' },
  },
} satisfies Meta<typeof Kbd>;

export const Default: StoryObj<typeof Kbd> = {
  render: (args) => <Kbd {...args} />,
  args: { children: '⌘K' },
};

export const Keys: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2.5">
      <Kbd>⌘K</Kbd>
      <Kbd>/</Kbd>
      <Kbd>Esc</Kbd>
    </div>
  ),
};

/** `md` is one key per chip, as a Tooltip shows a shortcut: 12px at 500, 18px high, 4px apart. */
export const Sizes: StoryObj = {
  render: () => (
    <div className="grid gap-3">
      <div className="flex items-center gap-2.5">
        <Kbd>⌘K</Kbd>
        <Kbd>Esc</Kbd>
      </div>
      <div className="flex items-center gap-1">
        <Kbd size="md">⌘</Kbd>
        <Kbd size="md">K</Kbd>
        <span className="w-2" />
        <Kbd size="md">⇧</Kbd>
        <Kbd size="md">F</Kbd>
        <span className="w-2" />
        <Kbd size="md">Esc</Kbd>
      </div>
    </div>
  ),
};
