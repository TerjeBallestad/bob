import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, Chip, ProgressBar, StatusDot } from '../../src';

export default {
  title: 'Core/Card',
  component: Card,
  argTypes: {
    children: { control: false, description: 'What the card holds. An app builds it from Bob\'s text styles and parts.' },
    onClick: { control: false, description: 'Makes the card a control: role button, Tab, Enter and Space, a hover fill and the focus ring.' },
    selected: { control: 'boolean', description: 'The selected card, such as the record open in the detail panel: the selection tint and `aria-current`.' },
    className: { control: 'text', description: 'Goes on the card, after Bob\'s classes: `className="w-68"`.' },
    style: { control: false, description: 'Inline styles, merged last.' },
  },
} satisfies Meta<typeof Card>;

export const Default: StoryObj<typeof Card> = {
  render: (args) => (
    <Card {...args} className="w-68">
      <div className="text-item">Weekly review</div>
      <div className="mt-1 text-caption text-muted">Fridays at 15:00</div>
    </Card>
  ),
};

// A clickable card hovers to the card's hover fill. Hover it in the canvas.
export const Clickable: StoryObj<typeof Card> = {
  render: () => (
    <Card className="w-68" onClick={() => {}}>
      <div className="text-item">Open the weekly review</div>
      <div className="mt-1 text-caption text-muted">A clickable card is a button</div>
    </Card>
  ),
};

// The card whose record is open in the detail panel takes the selection tint.
export const Selected: StoryObj = {
  render: () => (
    <div className="grid w-68 gap-3">
      <Card onClick={() => {}}>
        <div className="font-mono text-id text-muted">SB-041</div>
        <div className="mt-1 text-item">Weekly review notes</div>
      </Card>
      <Card selected onClick={() => {}}>
        <div className="font-mono text-id text-muted">SB-042</div>
        <div className="mt-1 text-item">The id counter refuses a second SB-042</div>
      </Card>
    </div>
  ),
};

// Cards an app composes from Card and Bob's parts. The domain (a kind, a stage) stays in the app.
export const Composed: StoryObj = {
  render: () => (
    <div className="grid w-68 gap-3">
      <Card onClick={() => {}}>
        <div className="mb-1 flex items-baseline gap-2">
          <StatusDot state="live" size={7} className="self-center" />
          <span className="font-mono text-id text-muted">PLAN-005</span>
          <span className="ml-auto font-mono text-tiny text-muted">2d</span>
        </div>
        <div className="text-item">Design pass for the dashboard</div>
        <div className="mt-2 flex items-center gap-2">
          <ProgressBar value={3} max={7} width="100%" color="var(--bg-green)" label="Tasks done" />
          <span className="font-mono text-tiny text-secondary">3/7</span>
        </div>
      </Card>
      <Card>
        <div className="text-subhead">Invoice draft</div>
        <div className="mt-1 text-caption text-muted">Three entries, not sent</div>
        <div className="mt-3 flex gap-2">
          <Button variant="secondary" size="sm">Edit</Button>
          <Button variant="ghost" size="sm">Discard</Button>
          <Chip mono tone="orange" className="ml-auto self-center">due</Chip>
        </div>
      </Card>
    </div>
  ),
};
