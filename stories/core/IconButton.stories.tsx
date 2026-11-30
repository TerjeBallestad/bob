import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconButton } from '../../src';
import { CloseGlyph, MoreGlyph, PlusGlyph } from '../shared/glyphs';

export default {
  title: 'Core/IconButton',
  component: IconButton,
  argTypes: {
    'aria-label': { control: 'text', description: 'Required. The button shows no text, so this is its name: "Close", "More actions".' },
    size: { control: 'inline-radio', options: ['sm', 'xs'], description: '`sm` 28px, the default, for toolbars and headers; `xs` 24px, inside a dense row.' },
    disabled: { control: 'boolean', description: 'The native attribute. The button leaves the tab order.' },
    children: { control: false, description: 'The icon: an `<svg>`, sized to 14px.' },
    className: { control: 'text', description: 'Tailwind utilities that win over Bob\'s classes, for example `ml-auto`.' },
  },
} satisfies Meta<typeof IconButton>;

export const Default: StoryObj<typeof IconButton> = {
  render: (args) => (
    <IconButton {...args}>
      <MoreGlyph />
    </IconButton>
  ),
  args: { 'aria-label': 'More actions' },
};

// The two sizes, in a toolbar and in a row. The glyphs are placeholders until the icon set pass.
export const Sizes: StoryObj = {
  render: () => (
    <div className="grid w-80 gap-3">
      <div className="flex items-center gap-1 rounded-xl surface-panel px-3 py-2">
        <span className="text-item text-primary">Inbox</span>
        <IconButton aria-label="Add a ticket" className="ml-auto">
          <PlusGlyph />
        </IconButton>
        <IconButton aria-label="More actions">
          <MoreGlyph />
        </IconButton>
      </div>
      <div className="flex items-center gap-2 rounded-sm surface-card px-3 py-1 shadow-card">
        <span className="text-caption text-secondary">09:00 to 10:30, design review</span>
        <IconButton aria-label="Delete entry" size="xs" className="ml-auto">
          <CloseGlyph />
        </IconButton>
      </div>
    </div>
  ),
};
