import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import * as Bob from '@terjeballestad/bob';

// One render of each component, from the built package. render.test.tsx checks that the list
// covers every component; tailwind.test.ts builds Bob's classes for them in a Tailwind app.
export const samples: Record<string, () => JSX.Element> = {
  Avatar: () => <Bob.Avatar initials="TB" />,
  Button: () => (
    <>
      <Bob.Button variant="secondary" size="sm">Save</Bob.Button>
      <Bob.Button variant="text">stop</Bob.Button>
      <Bob.Button variant="danger-tint" size="xs">stop</Bob.Button>
      <Bob.Button icon={<svg viewBox="0 0 16 16" />}>Add</Bob.Button>
      <Bob.Button variant="ghost" keyHint="A">Add task</Bob.Button>
    </>
  ),
  Icon: () => <Bob.Icon icon={SampleIcon} size="md" />,
  IconButton: () => (
    <>
      <Bob.IconButton aria-label="More"><svg viewBox="0 0 16 16" /></Bob.IconButton>
      <Bob.IconButton aria-label="Close" size="xs">×</Bob.IconButton>
    </>
  ),
  Chip: () => <Bob.Chip mono tone="green">admin</Bob.Chip>,
  Kbd: () => (
    <>
      <Bob.Kbd>⌘K</Bob.Kbd>
      <Bob.Kbd size="md">K</Bob.Kbd>
    </>
  ),
  ProgressBar: () => <Bob.ProgressBar value={3} max={7} />,
  SegToggle: () => <Bob.SegToggle options={['day', 'week']} value="day" />,
  StatusDot: () => (
    <>
      <Bob.StatusDot state="live" />
      {(['dashed', 'ring', 'done', 'canceled', 'live'] as const).map((shape) => <Bob.StatusDot key={shape} shape={shape} progress={0.5} />)}
    </>
  ),
  FormRow: () => <Bob.FormRow label="Name"><Bob.Input /></Bob.FormRow>,
  Input: () => <Bob.Input placeholder="name" />,
  SearchInput: () => <Bob.SearchInput kbd="/" />,
  Select: () => <OpenSelect />,
  SelectContent: () => <OpenSelect />,
  SelectGroup: () => <OpenSelect />,
  SelectItem: () => <OpenSelect />,
  SelectLabel: () => <OpenSelect />,
  SelectSeparator: () => <OpenSelect />,
  SelectTrigger: () => <OpenSelect />,
  SelectValue: () => <OpenSelect />,
  Textarea: () => <Bob.Textarea />,
  Modal: () => <Bob.Modal open title="Title">Body</Bob.Modal>,
  ToastStack: () => <Bob.ToastStack><AddToasts /></Bob.ToastStack>,
  ListRow: () => (
    <>
      <Bob.ListRow id="SB-042" title="A ticket" />
      <Bob.ListRow
        check={<Bob.CheckButton aria-label="Complete SB-042" />}
        id="SB-042"
        title="A ticket"
        meta="09:30"
        actions={<Bob.IconButton aria-label="Copy" size="xs">⧉</Bob.IconButton>}
        onClick={() => {}}
      />
    </>
  ),
  CheckButton: () => (
    <>
      <Bob.CheckButton aria-label="Complete SB-042" />
      <Bob.CheckButton aria-label="Complete SB-041" checked />
    </>
  ),
  NavRow: () => <Bob.NavRow label="Inbox" count={3} active icon={SampleIcon} />,
  SectionLabel: () => <Bob.SectionLabel>Planned</Bob.SectionLabel>,
  Card: () => <Bob.Card onClick={() => {}}>A card</Bob.Card>,
  // Open, the tooltip renders in a portal (in the browser only), so its classes are in the page.
  Tooltip: () => (
    <Bob.Tooltip label="Search" keys={['⌘', 'K']} open>
      <Bob.IconButton aria-label="Search"><svg viewBox="0 0 16 16" /></Bob.IconButton>
    </Bob.Tooltip>
  ),
};

// An app's icon component, as lucide-react's: it spreads Bob's props onto the <svg>.
function SampleIcon({ size, strokeWidth, ...rest }: Bob.IconSourceProps) {
  return <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...rest}><path d="M4 12h16" /></svg>;
}

// Select's parts work only together. Open, the list renders in a portal (in the browser only),
// so every part's class is in the page.
function OpenSelect() {
  const items = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
  return (
    <Bob.Select items={items} defaultValue="a" defaultOpen>
      <Bob.SelectTrigger aria-label="Letter"><Bob.SelectValue /></Bob.SelectTrigger>
      <Bob.SelectContent>
        <Bob.SelectGroup>
          <Bob.SelectLabel>Letters</Bob.SelectLabel>
          <Bob.SelectItem value="a">A</Bob.SelectItem>
          <Bob.SelectSeparator />
          <Bob.SelectItem value="b">B</Bob.SelectItem>
        </Bob.SelectGroup>
      </Bob.SelectContent>
    </Bob.Select>
  );
}

// A toast comes from a call. The effect runs in the browser only, so on the server the stack
// renders empty.
function AddToasts() {
  const toast = Bob.useToastManager();
  React.useEffect(() => {
    toast.add({ title: 'Saved', description: 'SB-042' });
    toast.add({ title: 'Could not save', type: 'error' });
  }, []);
  return null;
}

// Renders a sample in the DOM (the test files run in happy-dom) and returns the page's HTML.
// Server rendering is not enough: Modal draws its dialog in a portal at the end of <body>
// (Base UI), and a portal renders only in a browser.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
export function renderHtml(element: JSX.Element): string {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  act(() => root.render(element));
  const html = document.body.innerHTML;
  act(() => root.unmount());
  host.remove();
  return html;
}
