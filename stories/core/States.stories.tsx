import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, CheckButton, IconButton, SegToggle } from '../../src';
import { Ellipsis, Plus } from 'lucide-react';
import { StateGrid, cells } from '../shared/StateGrid';

// Each control in each state, in one screenshot. Hover and keyboard focus are forced with
// storybook-addon-pseudo-states (the `pseudo` parameter), so the screenshot test needs no mouse.
export default { title: 'Core/States', tags: ['!autodocs'] } satisfies Meta;

const BUTTONS = ['primary', 'secondary', 'ghost', 'danger', 'danger-ghost', 'danger-tint'] as const;

// The grid is a test fixture, so the code block shows the states as an app writes them.
export const Buttons: StoryObj = {
  parameters: {
    pseudo: { hover: cells(BUTTONS, 'hover'), focusVisible: cells(BUTTONS, 'focus') },
    docs: { source: { code: '<Button variant="primary">Save</Button>\n<Button variant="primary" disabled>Save</Button>' } },
  },
  render: () => (
    <StateGrid
      states={['rest', 'hover', 'focus', 'disabled']}
      rows={BUTTONS}
      cell={(v, s) => (
        <Button variant={v as (typeof BUTTONS)[number]} disabled={s === 'disabled'}>
          Save
        </Button>
      )}
    />
  ),
};

// IconButton at both sizes: a ghost button, so hover is the surface's hover fill.
const ICON_SIZES = ['sm', 'xs'] as const;
export const IconButtons: StoryObj = {
  name: 'IconButton',
  parameters: {
    pseudo: { hover: cells(ICON_SIZES, 'hover'), focusVisible: cells(ICON_SIZES, 'focus') },
    docs: { source: { code: '<IconButton aria-label="More actions" icon={Ellipsis} />\n<IconButton aria-label="More actions" icon={Ellipsis} size="xs" />' } },
  },
  render: () => (
    <StateGrid
      states={['rest', 'hover', 'focus', 'disabled']}
      rows={ICON_SIZES}
      cell={(size, s) => (
        <IconButton aria-label="More actions" icon={Ellipsis} size={size as (typeof ICON_SIZES)[number]} disabled={s === 'disabled'} />
      )}
    />
  ),
};

// The text variant has no fill or border to change, so hover is the app's (here hover:text-primary).
// Focus is Bob's ring; disabled is Bob's opacity.
const TEXT_ROWS = ['text'] as const;
export const TextButton: StoryObj = {
  name: 'Text button',
  parameters: {
    pseudo: { hover: cells(TEXT_ROWS, 'hover'), focusVisible: cells(TEXT_ROWS, 'focus') },
    docs: { source: { code: '<Button variant="text" className="text-caption text-muted hover:text-primary">sign out</Button>' } },
  },
  render: () => (
    <StateGrid
      states={['rest', 'hover', 'focus', 'disabled']}
      rows={TEXT_ROWS}
      cell={(_, s) => (
        <Button variant="text" disabled={s === 'disabled'} className="text-caption text-muted hover:text-primary">
          sign out
        </Button>
      )}
    />
  ),
};

// Secondary and ghost Buttons on each surface level (DD-039). Each surface sets the hover and
// raised fills its controls read (surface-app, surface-panel, surface-card, surface-floating), so
// a button lifts one level above whatever it sits on.
const SURFACES = ['app', 'panel', 'card', 'floating'] as const;
const SURFACE_CLASS: Record<string, string> = {
  app: 'surface-app',
  panel: 'surface-panel rounded-xl',
  card: 'surface-card rounded-sm shadow-card',
  floating: 'surface-floating rounded-xl border border-strong shadow-floating',
};
export const ButtonsOnSurfaces: StoryObj = {
  name: 'Buttons on surfaces',
  parameters: {
    pseudo: { hover: SURFACES.map((r) => `#${r}-hover .btn`) },
    docs: { source: { code: '<div className="surface-card rounded-sm shadow-card">\n  <Button variant="secondary">Cancel</Button>\n  <Button variant="ghost">Edit</Button>\n</div>' } },
  },
  render: () => (
    <div className="surface-app p-4">
      <StateGrid
        states={['rest', 'hover']}
        rows={SURFACES}
        width={240}
        cell={(r) => (
          <div className={`flex gap-2 p-4 ${SURFACE_CLASS[r]}`}>
            <Button variant="secondary" size="sm">Cancel</Button>
            <Button variant="ghost" size="sm">Edit</Button>
          </div>
        )}
      />
    </div>
  ),
};

export const SegToggleFocus: StoryObj = {
  name: 'SegToggle focus',
  parameters: { pseudo: { focusVisible: ['#seg-focus button:first-child', '#seg-focus-active button:nth-child(2)'] } },
  render: () => (
    <div className="grid gap-3">
      <div id="seg-focus">
        <SegToggle options={['day', 'week', 'month']} value="week" />
      </div>
      <div id="seg-focus-active">
        <SegToggle options={['day', 'week', 'month']} value="week" />
      </div>
    </div>
  ),
};

// SegToggle with no value: no segment is active, and Tab lands on the first one
// (visual/keyboard.visual.ts).
export const SegToggleNoValue: StoryObj = {
  name: 'SegToggle no value',
  render: () => <SegToggle options={['day', 'week', 'month']} />,
};

// Counts clicks in window.bobClicks, for the keyboard checks in visual/keyboard.visual.ts.
const countClick = () => {
  const w = window as unknown as { bobClicks?: number };
  w.bobClicks = (w.bobClicks ?? 0) + 1;
};
// A card and a selected card (the record open in the detail panel). Focus is the ring on the
// card's edge; a selected card keeps its tint under the pointer (DD-041).
const CARDS = ['card', 'selected'] as const;
export const Cards: StoryObj = {
  parameters: {
    pseudo: { hover: cells(CARDS, 'hover'), focusVisible: cells(CARDS, 'focus') },
    docs: { source: { code: '<Card onClick={open}>…</Card>\n<Card selected onClick={open}>…</Card>' } },
  },
  render: () => (
    <StateGrid
      states={['rest', 'hover', 'focus']}
      rows={CARDS}
      width={200}
      cell={(r) => (
        <Card onClick={countClick} selected={r === 'selected'}>
          <div className="text-item">Weekly review</div>
          <div className="mt-1 text-caption text-muted">Fridays at 15:00</div>
        </Card>
      )}
    />
  ),
};

// The key hint on the one main action of a screen (2.5, SB-037): " · A" after the label under the
// pointer and on keyboard focus. The ghost and secondary label brightens to primary; the key fades
// in. At rest the hint is hidden and keeps its space. The screenshots show the end of the 200ms.
const KEYED = ['primary', 'secondary', 'ghost'] as const;
export const KeyHint: StoryObj = {
  name: 'Key hint',
  parameters: {
    pseudo: { hover: cells(KEYED, 'hover'), focusVisible: cells(KEYED, 'focus') },
    docs: { source: { code: '<Button variant="ghost" icon={Plus} keyHint="A" onClick={addTask}>Add task</Button>' } },
  },
  render: () => (
    <StateGrid
      states={['rest', 'hover', 'focus']}
      rows={KEYED}
      cell={(v) => (
        <Button variant={v as (typeof KEYED)[number]} icon={Plus} keyHint="A">
          Add task
        </Button>
      )}
    />
  ),
};

// CheckButton (2.5): grey at rest, green only under the pointer (SB-037), Bob's ring on keyboard
// focus. Checked is the done shape in the accent, and the pointer leaves it as it is.
const CHECKS = ['unchecked', 'checked'] as const;
export const CheckButtons: StoryObj = {
  name: 'CheckButton',
  parameters: {
    pseudo: { hover: cells(CHECKS, 'hover'), focusVisible: cells(CHECKS, 'focus') },
    docs: { source: { code: '<CheckButton aria-label="Complete SB-042" checked={done} onCheckedChange={setDone} />' } },
  },
  render: () => (
    <StateGrid
      states={['rest', 'hover', 'focus', 'disabled']}
      rows={CHECKS}
      width={40}
      cell={(r, s) => <CheckButton aria-label="Complete SB-042" checked={r === 'checked'} disabled={s === 'disabled'} onCheckedChange={countClick} />}
    />
  ),
};
