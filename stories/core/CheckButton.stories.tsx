import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { CheckButton } from '../../src';

export default {
  title: 'Core/CheckButton',
  component: CheckButton,
  argTypes: {
    'aria-label': { control: 'text', description: 'Required: what a click does, such as "Complete SB-042".' },
    checked: { control: 'boolean', description: 'Checked: the done shape in the accent. Unchecked: an empty grey ring.' },
    onCheckedChange: { description: 'Called with the new value on a click, Enter or Space.' },
    disabled: { control: 'boolean', description: 'The native attribute. Half opacity, and out of the tab order.' },
  },
} satisfies Meta<typeof CheckButton>;

export const Default: StoryObj<typeof CheckButton> = {
  render: (args) => <CheckButton {...args} />,
  args: { 'aria-label': 'Complete SB-042', checked: false },
};

// Click it, or Tab to it and press Space.
export const Toggle: StoryObj = {
  render: function Toggle() {
    const [done, setDone] = React.useState(false);
    return (
      <div className="flex items-center gap-1 text-item">
        <CheckButton aria-label="Complete Weekly review" checked={done} onCheckedChange={setDone} />
        Weekly review
      </div>
    );
  },
};
