// The axe check's configuration (visual/a11y.visual.ts): WCAG 2.2 AA, with 2.5.8 target size.
export const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// The token pages show colour on purpose, failing pairs included (the contrast tables mark them).
// axe checks every other rule there, but not colour contrast.
export const NO_CONTRAST_CHECK = /^tokens--/;

// Known contrast failures. Every failure that matches none of these fails the test. An entry
// matches a color-contrast node by the text colour axe measured (fg), and optionally the
// background (bg) or a class on the element or an ancestor (within). Bob 2.0 (DD-039) lifted
// the meta grey to pass AA and moved the danger chip to --text-danger-soft, so their entries went.
export type Known = { why: string; fg: string; bg?: string; within?: string };
export const KNOWN_CONTRAST: Known[] = [
  // Found by TASK-031.
  { why: 'Button danger: --text-on-solid on --bg-danger, 3.9', fg: '#ffffff', bg: '#e5484d' },
  // A done ListRow is at 50% opacity (DD-039), so its text fails at rest. Hover brings it back.
  { why: 'ListRow done: the row is at opacity 0.5', fg: '', within: 'list-row-done' },
];

// Base UI's focus guards: aria-hidden spans with tabindex 0 at the ends of an open popup (Select's
// list, Modal's dialog). Tab lands on one and Base UI moves focus on at once, so no focus stays
// on hidden content. axe's aria-hidden-focus cannot see that, so the checks leave them out.
export const FOCUS_GUARDS = '[data-base-ui-focus-guard]';
