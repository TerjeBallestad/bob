import type { Meta, StoryObj } from '@storybook/react-vite';
import { Archive, Inbox, Plus, Search, Settings } from 'lucide-react';
import { Icon } from '../../src';

export default {
  title: 'Core/Icon',
  component: Icon,
  argTypes: {
    icon: { control: false, description: "The app's icon component, such as a lucide-react icon: `icon={Inbox}`." },
    size: { control: 'inline-radio', options: ['sm', 'md'], description: '`sm` 14px, the default, in buttons and fields; `md` 16px, in nav rows.' },
    label: { control: 'text', description: 'A name, for an icon that means something on its own. Without one the icon is hidden from screen readers.' },
    fill: { control: 'inline-radio', options: ['none', 'tint', 'solid'], description: "Fills the icon's closed shapes: `solid`, `tint` (30%) or `none`, the default. An open path takes `none`." },
    className: { control: 'text', description: "Classes on the `<svg>`, after Bob's: a colour such as `text-accent`." },
  },
} satisfies Meta<typeof Icon>;

export const Default: StoryObj<typeof Icon> = {
  render: (args) => (
    <span className="text-secondary">
      <Icon {...args} />
    </span>
  ),
  args: { icon: Inbox, size: 'md' },
};

// The two sizes, in the colour of the text beside them (DD-042).
export const Sizes: StoryObj = {
  render: () => (
    <div className="grid gap-3 text-item text-secondary">
      {([['sm', '14px: buttons, IconButton, fields'], ['md', '16px: nav rows']] as const).map(([size, use]) => (
        <div key={size} className="flex items-center gap-1.5">
          {[Inbox, Archive, Plus, Search, Settings].map((i, n) => (
            <Icon key={n} icon={i} size={size} />
          ))}
          <span className="ml-2 text-caption text-muted">
            {size}, {use}
          </span>
        </div>
      ))}
    </div>
  ),
};
