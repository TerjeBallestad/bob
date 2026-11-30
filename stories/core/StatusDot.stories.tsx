import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusDot } from '../../src';

export default {
  title: 'Core/StatusDot',
  component: StatusDot,
  argTypes: {
    state: {
      control: 'select',
      options: ['dashed', 'outline', 'staged', 'live', 'solid'],
      description: 'dashed: inbox or unset. outline: in progress. staged: staged. solid: done. live: an agent works on it now (pulses).',
    },
    shape: {
      control: 'select',
      options: [undefined, 'dashed', 'ring', 'done', 'canceled', 'live'],
      description: 'A drawn status shape (DD-042), in place of the dot. dashed: not started. ring: a pie that fills by `progress`. done: a disc with a cut-out check. canceled: a disc with a cut-out x. live: a full pie that pulses.',
    },
    progress: { control: { type: 'range', min: 0, max: 1, step: 0.05 }, description: 'How far the `ring` shape\'s pie is filled, 0 to 1.' },
    label: { control: 'text', description: 'A name for screen readers ("Done"). Without one the dot or shape is hidden from them.' },
    color: { control: 'text', description: 'The colour, a role such as `var(--bg-green)`. A dot is green by default; `dashed` ignores it and uses `--text-muted`. A shape takes its state\'s colour: grey, the accent for done, green for live.' },
    size: { control: 'number', description: 'Diameter in px. A dot is 10 by default, a shape 14.' },
    square: { control: 'boolean', description: 'A rounded square instead of a circle.' },
    className: { control: false, description: "Classes for the dot, after Bob's: `className=\"self-center\"`." },
    style: { control: false, description: 'Inline styles, merged last.' },
  },
} satisfies Meta<typeof StatusDot>;

export const Default: StoryObj<typeof StatusDot> = {
  render: (args) => <StatusDot {...args} />,
  args: { state: 'live', color: 'var(--bg-green)', size: 9 },
};

export const States: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2.5">
      <StatusDot state="dashed" color="var(--bg-green)" size={9} />
      <StatusDot state="outline" color="var(--bg-green)" size={9} />
      <StatusDot state="staged" color="var(--bg-green)" size={9} />
      <StatusDot state="live" color="var(--bg-green)" size={9} />
      <StatusDot state="solid" color="var(--bg-green)" size={9} />
      <StatusDot state="solid" square color="var(--bg-accent)" size={9} />
    </div>
  ),
};

// The drawn shapes (DD-042), as Linear's status icons, at 14px. The ring's pie fills by progress.
const SHAPES = [
  { shape: 'dashed', label: 'Not started' },
  { shape: 'ring', progress: 0, label: 'Open' },
  { shape: 'ring', progress: 0.25, label: 'A quarter done' },
  { shape: 'ring', progress: 0.5, label: 'Half done' },
  { shape: 'ring', progress: 0.75, label: 'Three quarters done' },
  { shape: 'ring', progress: 1, label: 'All parts done' },
  { shape: 'done', label: 'Done' },
  { shape: 'canceled', label: 'Canceled' },
  { shape: 'live', label: 'Running now' },
] as const;

export const Shapes: StoryObj = {
  render: () => (
    <div className="grid w-140 grid-cols-3 gap-x-6 gap-y-2.5">
      {SHAPES.map((s) => (
        <div key={s.label} className="flex items-center gap-2 text-item text-secondary">
          <StatusDot shape={s.shape} progress={'progress' in s ? s.progress : undefined} label={s.label} />
          {s.label}
        </div>
      ))}
    </div>
  ),
};

// An app colours a state that needs you, such as work in progress, with color.
export const ShapeColours: StoryObj = {
  name: 'Shape colours',
  render: () => (
    <div className="flex items-center gap-3">
      <StatusDot shape="ring" progress={0.5} color="var(--text-yellow)" label="In progress" />
      <StatusDot shape="ring" progress={0.75} color="var(--text-green)" label="In review" />
      <StatusDot shape="done" label="Done" />
      <StatusDot shape="done" size={16} label="Done" />
      <StatusDot shape="canceled" size={16} label="Canceled" />
    </div>
  ),
};

// Each shape on each surface level and on the selection tint: 3:1 or more on all of them (WCAG 1.4.11).
const SURFACE_CLASS: Record<string, string> = {
  frame: 'surface-app',
  panel: 'surface-panel',
  card: 'surface-card shadow-card',
  floating: 'surface-floating border border-strong',
  selected: 'surface-panel bg-selected',
};
export const OnSurfaces: StoryObj = {
  name: 'Shapes on surfaces',
  render: () => (
    <div className="grid w-110 gap-2">
      {Object.entries(SURFACE_CLASS).map(([name, cls]) => (
        <div key={name} className={`flex items-center gap-3 rounded-sm px-3 py-2 ${cls}`}>
          {SHAPES.filter((s) => !('progress' in s) || s.progress === 0.5).map((s) => (
            <StatusDot key={s.label} shape={s.shape} progress={'progress' in s ? s.progress : undefined} label={s.label} />
          ))}
          <span className="ml-auto text-caption text-secondary">{name}</span>
        </div>
      ))}
    </div>
  ),
};
