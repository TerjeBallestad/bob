import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconButton } from '../../src';
import { Ellipsis, Plus, X } from 'lucide-react';

export default {
  title: 'Core/IconButton',
  component: IconButton,
  argTypes: {
    'aria-label': { control: 'text', description: 'Required. The button shows no text, so this is its name: "Close", "More actions".' },
    size: { control: 'inline-radio', options: ['sm', 'xs'], description: '`sm` 28px, the default, for toolbars and headers; `xs` 24px, inside a dense row.' },
    disabled: { control: 'boolean', description: 'The native attribute. The button leaves the tab order.' },
    icon: { control: false, description: "The app's icon component, such as a lucide-react icon, drawn at 14px: `icon={X}`." },
    children: { control: false, description: 'The icon as an `<svg>` element, sized to 14px, as in 2.1. Pass `icon` or `children`.' },
    className: { control: 'text', description: 'Tailwind utilities that win over Bob\'s classes, for example `ml-auto`.' },
  },
} satisfies Meta<typeof IconButton>;

export const Default: StoryObj<typeof IconButton> = {
  render: (args) => <IconButton {...args} />,
  args: { 'aria-label': 'More actions', icon: Ellipsis },
};

// The two sizes, in a toolbar and in a row, with lucide-react icons (DD-042).
export const Sizes: StoryObj = {
  render: () => (
    <div className="grid w-80 gap-3">
      <div className="flex items-center gap-1 rounded-xl surface-panel px-3 py-2">
        <span className="text-item text-primary">Inbox</span>
        <IconButton aria-label="Add a ticket" icon={Plus} className="ml-auto" />
        <IconButton aria-label="More actions" icon={Ellipsis} />
      </div>
      <div className="flex items-center gap-2 rounded-sm surface-card px-3 py-1 shadow-card">
        <span className="text-caption text-secondary">09:00 to 10:30, design review</span>
        <IconButton aria-label="Delete entry" icon={X} size="xs" className="ml-auto" />
      </div>
    </div>
  ),
};
