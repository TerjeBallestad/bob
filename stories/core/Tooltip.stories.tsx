import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, IconButton, Tooltip } from '../../src';
import { Calendar, Ellipsis, Filter, Link, Plus, Search } from 'lucide-react';

// The stories show the tooltip held open (`open`), so the screenshot has it. Toolbar is the one
// left to the pointer and the keyboard: visual/keyboard.visual.ts hovers and tabs through it.
export default {
  title: 'Core/Tooltip',
  component: Tooltip,
  argTypes: {
    label: { control: 'text', description: 'The action: "Search". With no `keys`, a short description of what the control does.' },
    keys: { control: 'object', description: 'The shortcut, one key per item: `[\'⌘\', \'K\']`. Each key is its own chip after " · ".' },
    delay: { control: 'inline-radio', options: ['toolbar', 'rail'], description: '`toolbar` 370ms (the default), `rail` 1000ms, or milliseconds. Keyboard focus shows it at once.' },
    placement: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'], description: 'The side it prefers. With no room there it flips to the other side.' },
    open: { control: 'boolean', description: 'Holds it open or closed, for a story or a test. Leave it out in an app.' },
    onOpenChange: { control: false, description: 'Called when it would open or close.' },
    children: { control: false, description: 'One focusable element that takes a ref: a Button, an IconButton or a native element.' },
  },
} satisfies Meta<typeof Tooltip>;

export const Default: StoryObj<typeof Tooltip> = {
  render: (args) => (
    <div className="grid h-24 w-64 place-items-end justify-center">
      <Tooltip {...args}>
        <IconButton aria-label="Search" icon={Search} />
      </Tooltip>
    </div>
  ),
  args: { label: 'Search', keys: ['⌘', 'K'], open: true },
};

/** A control with no key: the tooltip says what it does. A long one wraps at 280px. */
export const Description: StoryObj = {
  render: () => (
    <div className="grid h-28 w-80 place-items-end justify-center">
      <Tooltip label="Paste a link to a task, email or website" open>
        <IconButton aria-label="Add a link" icon={Link} />
      </Tooltip>
    </div>
  ),
};

/** The four sides, each 10px from its control. */
export const Placements: StoryObj = {
  render: () => (
    <div className="grid grid-cols-2 gap-x-48 gap-y-24 p-12">
      <div className="flex justify-center">
        <Tooltip label="New ticket" keys={['C']} placement="top" open>
          <IconButton aria-label="New ticket" icon={Plus} />
        </Tooltip>
      </div>
      <div className="flex justify-center">
        <Tooltip label="Filter" keys={['⇧', 'F']} placement="bottom" open>
          <IconButton aria-label="Filter" icon={Filter} />
        </Tooltip>
      </div>
      <div className="flex justify-end">
        <Tooltip label="Calendar" keys={['⇧', 'C']} placement="left" open>
          <IconButton aria-label="Calendar" icon={Calendar} />
        </Tooltip>
      </div>
      <div className="flex justify-start">
        <Tooltip label="More actions" placement="right" open>
          <IconButton aria-label="More actions" icon={Ellipsis} />
        </Tooltip>
      </div>
    </div>
  ),
};

/** Asked for the top at the top edge of the window, it flips below the control. */
export const Flip: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div className="flex justify-center p-1">
      <Tooltip label="Search" keys={['⌘', 'K']} placement="top" open>
        <IconButton aria-label="Search" icon={Search} />
      </Tooltip>
    </div>
  ),
};

/** On a Button with a label, the tooltip teaches its key. */
export const OnButton: StoryObj = {
  render: () => (
    <div className="grid h-24 place-items-end justify-center">
      <Tooltip label="New ticket" keys={['C']} open>
        <Button variant="secondary" size="sm" icon={Plus}>New ticket</Button>
      </Tooltip>
    </div>
  ),
};

/** A toolbar left to the pointer and the keyboard: hover a button for 370ms, or Tab to it. The
 *  rail button waits 1000ms. */
export const Toolbar: StoryObj = {
  render: () => (
    <div className="flex items-center gap-1 rounded-xl surface-panel px-3 py-2">
      <span className="mr-6 text-item text-primary">Inbox</span>
      <Tooltip label="Search" keys={['⌘', 'K']}>
        <IconButton aria-label="Search" icon={Search} />
      </Tooltip>
      <Tooltip label="Filter" keys={['⇧', 'F']}>
        <IconButton aria-label="Filter" icon={Filter} />
      </Tooltip>
      <Tooltip label="Calendar" keys={['⇧', 'C']} delay="rail">
        <IconButton aria-label="Calendar" icon={Calendar} />
      </Tooltip>
    </div>
  ),
};

/** Any element that takes a ref and passes its props on can be the control: a native <button>,
 *  a link. visual/keyboard.visual.ts hovers each, and the disabled Button. */
export const Controls: StoryObj = {
  render: () => (
    <div className="flex items-center gap-2 rounded-xl surface-panel px-3 py-2">
      <Tooltip label="Archive" keys={['E']}>
        <button type="button" className="btn btn-sm btn-ghost">
          Archive
        </button>
      </Tooltip>
      <Tooltip label="Open the docs" keys={['?']}>
        <a className="btn btn-sm btn-ghost" href="#docs">
          Docs
        </a>
      </Tooltip>
      <Tooltip label="Delete" keys={['⌫']}>
        <Button variant="secondary" size="sm" disabled>
          Delete
        </Button>
      </Tooltip>
    </div>
  ),
};
