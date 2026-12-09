# Changelog

## 2.5.0

A minor version: row hover controls, a check control and a key hint on the main button, from
Sunsama's micro-interactions (SB-040, measured in SB-037). Every new prop is optional, and no prop
or token is removed or renamed. One look changes with no prop: a row's meta brightens under the
pointer. Makron and pm-board see it when they bump.

### ListRow

- `actions` (new): controls at the end of the row, such as IconButtons at `size="xs"`. They are
  hidden at rest (opacity 0) and keep their space, so nothing moves. They show under the pointer,
  on keyboard focus anywhere in the row, and while one of them holds a menu open. Tab reaches
  each one. Where a finger can tap (no hover, or any coarse pointer) they always show.
- `check` (new): a control at the start of the row, such as a CheckButton. A done row with a
  check shows no done mark of its own.
- `null`, `undefined` and `false` in `check` or `actions` are no slot: the row renders as in 2.4.
- With `check` or `actions`, the row's content moves into a new `list-row-main` `<div>`, which
  is the row's button when it has `onClick`, and the controls sit beside it: a button cannot hold
  other controls. The outer `<div>` keeps the ref, the classes, `data-*` and a mouse click. The
  name, `aria-describedby`, `aria-current`, an app's `role` and `tabIndex`, and `onFocus` and
  `onBlur` go to the button, so a wrapping Tooltip opens on focus on the row's button, not on a
  control. A click or key on a control does not reach the row's `onClick` or `onKeyDown`; the
  event is not stopped, so document listeners see it. A row with neither renders as in 2.4.
- Quiet meta brightens: under the pointer and on keyboard focus in the row, the id, the meta and
  the age go from the meta grey to the secondary grey, at once (Sunsama: #7c7c7c to #a0a0a0). The
  rest of the row keeps its colours, and a selected row keeps its own. This applies to every row,
  with no prop.
- `list-row-quiet` (new class): a quiet mark of the app's own, such as a flag in `meta`, at 50%
  at rest and full under the pointer and on focus in the row.
- Keyboard focus on a control in the row gives the row the hover fill, and a done row comes back
  to full opacity, as on focus on the row itself.

### Tooltip

- A child that takes focus on an element inside it, as a ListRow with `check` or `actions`
  does on its `list-row-main`, closes the tooltip when focus leaves that element. Before, Tab
  from the row to an action in it left the row's tooltip open. A child that takes focus itself
  (Button, IconButton, NavRow, a native element) behaves as in 2.4.

### CheckButton (new)

- A 24px check control, as Sunsama's: an empty ring in the meta grey at rest, a green ring and
  check only under the pointer, at once. Checked, it is the done shape in the accent (DD-042).
  A native `<button role="checkbox">` with `aria-checked`, `checked` and `onCheckedChange`. It
  requires an `aria-label` and takes a ref. Space and Enter both toggle it, as on a button.

### Button

- `keyHint` (new), for the one main action on a screen: under the pointer and on keyboard focus
  the button shows " · A" after its label. The key fades in and the label brightens in 200ms ease,
  both ways. The hint keeps its space at rest. Bob sets `aria-keyshortcuts`; the app binds the
  key. Under `prefers-reduced-motion` it is instant.
- `.btn` reads two new variables for its label colour's timing, `--btn-color-dur` and
  `--btn-color-dur-in`. Unset, a Button behaves as in 2.4.

### Tokens

- `--dur-hint` .2s: the key hint's fade.

### Docs and checks

- Stories: Lists / States Hover slots and Hover slots focus, Core / States Key hint and
  CheckButton, ListRow Hover slots, Button Key hint, CheckButton.
- Keyboard checks for the hover controls and the key hint, motion checks for both, and unit
  tests (test/hover-slots.test.tsx).

## 2.4.0

A minor version: fixes found when pm-board and Makron moved to the 2.3 Tooltip (SB-042). It is
minor, not a patch, because it adds layer tokens, and a ref and optional props on NavRow and
ListRow. No prop or token is removed or renamed. Makron and pm-board see it when they bump, and
can then drop their BOB GAP workarounds.

### Tooltip

- Escape in a Modal closes only the tooltip. Before, a tooltip shown by hover, with focus in the
  Modal's field, closed on one Escape and the Modal closed with it, so the draft was lost. While
  the tooltip shows, Bob takes Escape first and stops it. A second Escape reaches the Modal. An
  app that holds `open` and listens with `onOpenChange` gets the same: Bob calls
  `onOpenChange(false)` and stops the Escape. A tooltip forced open with `open` alone leaves
  Escape alone.
- A tooltip that shows takes the first Escape anywhere on the page, by design: an app's global
  Escape handler, or an open Select list, gets the second one.
- Tooltip no longer adds a click handler to a control that has none, and it puts its trigger id
  on the element itself, not in the child's `id` prop. A child with its own `id` keeps it.
- The tooltip sits over a Modal, a Select's list and a toast. Its positioner has the new class
  `tooltip-positioner`, at `--z-tooltip`. pm-board's z-index 500 in app.css can go.

### Layer tokens (new)

- `--z-modal` 200, `--z-menu` 300, `--z-toast` 400, `--z-tooltip` 500. The Modal, the Select list
  and the toast stack take them, at the values they had.

### NavRow and ListRow

- Both take a `ref` (NavRow to its `<button>`, ListRow to its `<div>`) and pass other props
  (`aria-*`, `data-*`, `className`, handlers) on to it, as Button does since 2.3. A Tooltip can
  wrap them. ListRow's `id` and `title` stay its content, not HTML attributes.
- In a Tooltip, a ListRow with no `onClick` stays a plain row: no `role="button"`, no tab stop,
  and no generated id as its text.
- A ListRow opened with Enter or Space now passes the key event to `onClick`. An `onClick` that
  takes no argument sees no change.

### Kbd

- On Windows and Linux, `⌘` reads Ctrl: `⌘` alone shows `Ctrl`, `⌘K` shows `Ctrl+K`. This
  reaches a Tooltip's key chips too. Kbd reads the platform when it renders, never at import: the
  server and the first render of a hydrated page show `⌘`.

### Docs

- Introduction: the CSS code block after "Add one line after your Tailwind import" starts on its
  own line, so it renders as code.
- Tooltip stories: On rows, In modal, and In modal keyboard.

## 2.3.0

A minor version: a Tooltip (SB-038), measured on Sunsama's (SB-037). Shortcuts show on hover,
never as chips inside a button. Every new prop is optional, and no prop or token is removed or
renamed. Makron and pm-board see it when they bump.

### Tooltip (new)

- Wraps one control and shows a label, then " · ", then each key of `keys` as its own Kbd `md`
  chip: `<Tooltip label="Search" keys={['⌘', 'K']}>`. With no `keys`, the label is a short
  description, and it wraps at 280px.
- `delay`: `toolbar` 370ms (the default), `rail` 1000ms, or milliseconds. Keyboard focus shows it
  at once. Leaving, a click, blur and Escape hide it at once.
- No fade: it shows and hides in one frame, under any motion setting.
- No warm start: each control waits its full delay, as Sunsama does. A later version can add one
  with Base UI's `Tooltip.Provider`.
- `placement`: `top` (the default), `bottom`, `left` or `right`, 10px from the control. With no
  room on that side it flips.
- `open` and `onOpenChange` hold it open or closed, for a story or a test.
- A floating surface (DD-039): `--bg-floating`, a 1px `--border-strong` border,
  `--shadow-floating`, radius 4, 28px high, padding 4/8, 12px at 500 in `--text-muted`. No new
  token.
- `role="tooltip"` in a portal at the end of `<body>`. While it shows, the control's
  `aria-describedby` names it, after the control's own. It never takes focus, and a tap on a
  touch screen does not show it.
- Built on Base UI's Tooltip, as Modal is on its Dialog. No new dependency. Classes `tooltip`,
  `tooltip-keys`. Types `TooltipProps`, `TooltipDelay`, `TooltipPlacement`.

### Kbd

- New optional `size`: `sm`, the default, as in 2.2 (11px mono); `md`, one key in a Tooltip or a
  menu row: 12px at 500 in the UI font, 18px high, padding 0/4, radius 4, square for one key.
  Class `kbd-md`, used alone (not with `kbd`). Type `KbdSize`.

### Button and IconButton

- Both take a `ref`, which lands on their `<button>`. A Tooltip needs it to place itself.

### Docs

- A page for Tooltip, with stories for keys, a description, the four sides, a flip, a
  toolbar to hover and tab through, and a native button, a link and a disabled Button as the
  control. A Sizes story on the Kbd page.

## 2.2.0

A minor version: icons (DD-042). Bob takes Lucide through an Icon wrapper that each app passes
its icons to, draws the status shapes itself, and gives a done row its done mark. Every new prop
is optional, and no prop or token is removed or renamed. Some parts look different with no code edit, as
listed under each. Makron and pm-board see it when they bump.

### Deprecated

- The class `list-row-title-done`, ListRow's strike line. ListRow no longer renders it (a done
  row has no strike line), and it still ships in bob.css. 3.0 removes it. Neither app sets it: no
  `list-row-title-done` in pm-board's client/src or Makron (origin/main, 30 Nov).

### Icon (new)

- Takes an app's icon component, such as a lucide-react icon (`icon={Inbox}`), and draws it at
  `sm` 14px (the default) or `md` 16px, stroke 2, in `currentColor`. Hidden from screen readers
  unless it has a `label`, which makes it `role="img"` with that name. Class `icon`. Types
  `IconProps`, `IconSize`, `IconComponent`, `IconSourceProps`.
- Icons are outlines. Lucide has no filled set, and Bob does not fill line icons (DD-042).
- Bob does not depend on lucide-react: Icon takes any component with Lucide's props (`size`,
  `strokeWidth`, `className` and the other `<svg>` attributes). The app installs lucide-react.

### Button and IconButton

- Button's `icon` also takes an icon component: `icon={Plus}` draws it through Icon at 14px. An
  `<svg>` element still works, as in 2.1. The gap to the label stays 6px (DD-041).
- IconButton has a new optional `icon` prop for an icon component, drawn at 14px. `children`
  still takes an `<svg>`, and is now optional. With `icon` set, IconButton ignores `children`.

### NavRow

- New optional `icon`: a 16px icon before the label, 6px from it, in the label's colour. A row
  with only a `dot` keeps its 8px gap. Class `nav-row-icon`.
- The active row keeps the outline icon (DD-042). Its selection tint marks it.

### StatusDot

- New optional `shape`, Bob's drawn status shapes as Linear's, 14px: `dashed` (an empty dashed
  ring), `ring` (a ring with a pie that fills by the new `progress`, 0 to 1), `done` (a filled
  disc with a cut-out check), `canceled` (a disc with a cut-out x) and `live` (a full pie that
  pulses under motion-safe). The colour comes from the state: the meta grey, the accent for
  done, green for live; `color` wins. Each is 3:1 or more on every surface at full opacity; on a
  done row the mark fades to 50% with the row (DD-039). The `live` shape dips under 3:1 at the
  low point of its pulse, as the 2.1 live dot does; reduced motion stops the pulse. The pie's
  outer radius is 4, as Linear's. Classes
  `status-shape`, `status-shape-dashed`, `-ring`, `-done`, `-canceled`, `-live`. Type
  `StatusShape`.
- New optional `label`: a name for screen readers, on a dot or a shape. A shape with no label is
  `aria-hidden`; a dot with no label renders as in 2.1.
- `state`, `color`, `size` and `square` work as before.

### ListRow

- New optional `status`: a StatusDot shape before the id, in the new `list-row-status` slot.
- A done row shows the done shape in the accent before its id, named Done for screen readers,
  fades to 50% as before, and has no strike line (DD-041's done mark, settled by DD-042). `status`
  sets another shape; only a `status` left out takes the done mark, and `status={null}` or
  `status={false}` shows none. An open row with no status renders as in 2.1.
- The status slot moves the id 22px right (14px and the 8px gap), so in a list where some rows
  are done, their ids no longer line up with the open rows'. Pass `status` on every row of a list
  to keep the ids in line.

### Glyphs

- Select's chevrons and check, Modal's close and Toast's close are Lucide's chevron-down,
  chevron-up, check and x at 14px, stroke 2. The Select chevron and check were 12px at 1.5, and
  the closes a text ×.
- SearchInput's background glyph is Lucide's search, stroke 2, in the meta grey.
- Toast's close centres its glyph (`toast-close` is now `inline-flex`).
- The package ships Lucide's licence notice, LICENSE-lucide.txt (ISC, and Feather's MIT for the
  five glyphs above, which come from Feather).

### Docs

- A new page, Foundations, Icons: how an app passes lucide-react's icons to the wrapper, the sizes, the
  colour rule, the active nav icon and the status shapes. A page for Icon, and stories for each
  new prop. The stories use lucide-react's icons in place of Bob's placeholder glyphs.

### Tokens

- No token is new or changes value. TOKENS.md lists the icon sizes and the status shape colours.

## 2.1.0

A minor version: Bob takes the component choices of TASK-035 step 3 (DD-041). New props, a new
component and new tokens; no prop or token is removed or renamed. Some components look different
with no code edit, as listed under each part. Makron and pm-board see it when they bump.

### Deprecated

- Button's `accent` variant. Primary is now the same button (indigo 8, white text), so `accent`
  renders the same look as `primary` (class `btn-accent`, with the same rules as `btn-primary`).
  3.0 removes it: use `primary`. Neither app uses it: no `variant="accent"` or `btn-accent` in
  pm-board's client/src (origin/main 92662fe) or Makron's (origin/main a41006c).

### Button

- Primary is indigo 8 (`--bg-accent-strong`, `#4c56c0`) with white text, 6.2:1, and Linear's
  0.5px shadow (new `--shadow-button`). It was the accent indigo 9 with dark text. Indigo 9 stays
  the accent for focus and selection.
- Secondary, ghost and danger-ghost have no border. Secondary is a fill one level above its
  surface, as before; ghost has no fill until hover.
- Pressed looks the same as hover, as before (Linear).
- New optional `icon` prop: a 14px icon before the label, 6px from it, with 8px padding on that
  side. Bob hides it from screen readers.

### IconButton (new)

- A square ghost Button for one 14px icon: `size` `sm` 28px (the default) or `xs` 24px.
  `aria-label` is required in its type. Classes `icon-btn`, `icon-btn-sm`, `icon-btn-xs`.

### Fields

- The focus ring of Input, Textarea, SearchInput and the Select trigger sits on the field's
  border (offset -1px), so a focused field shows one line. This amends DD-039 for fields only:
  every other control keeps the ring 2px outside. A field with an error keeps the ring 2px outside, so its
  red border still shows.
- A disabled Input, Textarea or SearchInput is at 50% opacity, as Button and Select.
- SearchInput's text is 13px, not 12px, after a 14px search glyph in the meta grey. The glyph is
  a background image of `.search`, so SearchInput renders the same `<input>` as in 2.0.

### Card and ListRow

- Card's focus ring sits on its edge (offset 0).
- ListRow's keyboard focus is the hover fill and a 1px inset accent line, not a ring around the
  row. A focused done row is at full opacity, as under the pointer.
- New optional `selected` prop on both, for the record open in a detail panel: the 18%
  selection tint (`card-selected`, `list-row-selected`) and `aria-current`. Hover keeps the tint,
  as on the active NavRow. The meta grey fails AA on the tint, so inside a selected card or row
  `--text-muted` takes the surface's new `--surface-selected-text`: the secondary grey on the
  frame, the panel and a card, the primary text colour on a floating surface (Modal, Toast, the
  Select list, `surface-floating`), where secondary fails AA too (4.3:1).
- Card and ListRow set `background-color`, not the `background` shorthand.
- A done row keeps its strike line and 50% fade. DD-041's done mark waits for the icon set pass
  (SB-028).

### Modal

- New optional `size` prop: `sm` 400px, `md` 560px, `lg` 720px (classes `modal-box-sm`, `-md`,
  `-lg`). `md` is the default and is 2.0's width. An app's width utility in `className` still wins.
- Linear's five-layer modal shadow, new token `--shadow-dialog` (class `shadow-dialog`), in place
  of `--shadow-floating`.
- The Modal's backdrop is 40% black, not 55%, from a new role `--bg-scrim-modal` (class
  `bg-scrim-modal`). `--bg-scrim` keeps 55%, so an app's other backdrops (pm-board's detail panel
  and quick open) do not change.
- The box fades in over 150ms from 98% scale also when an app mounts the Modal already open, as
  Makron's task modal: CSS `@starting-style` gives the start values.
- Footer buttons are `sm` in the stories and the guide.

### Tokens

- New: `--black-a10`, `--black-a30`, `--bg-scrim-modal`, `--shadow-button`, `--shadow-dialog`.
  No token changes value.

### Glyphs

- Bob has no icon set yet. SearchInput's search glyph and the glyphs in the stories are
  placeholders until the icon set pass (SB-028) picks a set.

## 2.0.0

A major version: Bob takes DD-039's token rules, the design principles of the TASK-035 design
pass. Tokens change value, and some tokens and classes are gone or renamed. Makron and pm-board
change together when they bump. It also applies DD-040: Bob owns general parts, so TicketCard
leaves Bob and a general Card comes in. docs/migration-2.0.md lists every removed and renamed
token, class and prop, what replaces it, and what an app sees with no edit.

### Surfaces and colour

- The grey scale has 11 steps, not 26, near-neutral at hue 275. Steps 1 to 4 are the four
  surface levels at L* 4.5, 8.5, 12.5 and 16.5: frame `#0f0f12`, panel `#18181a`, card `#202123`,
  floating `#28292b`.
- New roles for the levels and their hover fills: `--bg-panel`, `--bg-floating`,
  `--bg-app-hover`, `--bg-panel-hover`, `--bg-floating-hover`. `--bg-card-hover` is the hover on
  a card. Every other background role points at a level.
- New `--bg-selected`: selection tints the fill with the accent, and keeps its weight. NavRow
  active, SegToggle pressed and the selected Select item use it.
- `--text-muted`, the meta grey, is `#909193` (L* 60) and passes AA on every surface it sits on.
  Terje chose L* 58.8; that is 4.4:1 on a floating surface, so 2.0 lifts it to 60.
- `--border-input` is L* 22, a visible 1px border. `--border-strong` is `#3c3d40`, the border of
  a floating surface. `--border-focus` is the one accent, indigo 9.
- `--border-subtle` is a translucent hairline (new scale step `--ivory-1-a8`, Notion's warm white
  at 8%), so it reads on every level. New `--border-translucent`, the same value, for the floating
  detail panel's edge.
- New `--bg-fill-hover` (gray 6): a filled control under the pointer, on a floating surface.
- New classes `surface-app`, `surface-panel`, `surface-card` and `surface-floating`. Each sets a
  surface's background and the fills its controls read (`--surface-hover`, `--surface-raised`,
  `--surface-raised-hover`), so each level has one hover fill. Card, Modal, Toast and the
  Select list set them too. Secondary Button, ghost Button, the SearchInput key hint and ListRow
  read them.
- New `--text-accent-strong` (indigo 10). Chip accent uses it, and Chip danger uses
  `--text-danger-soft`: both pass AA on a card now.
- Gone: `--bg-nav-hover`, the hover borders (`--border-input-focus`, `--border-card-hover`,
  `--border-strong-hover`, `--border-danger-subtle`), the kind edges (`--border-accent-subtle`,
  `--border-green-subtle`, `--border-orange-subtle`, `--border-purple-subtle`), `--glow-accent`,
  and the steps nothing uses.

### Edges

- A card has no border. Its edge is `--shadow-card`: `0 1px 3px` black at 50% and a 0.5px ring at
  40%. This replaces TOKENS.md's rule that depth comes from borders, never elevation (DD-039).
- A floating surface has a 1px `--border-strong` border and `--shadow-floating`, three soft
  layers. Modal, Toast and the Select list use them.
- Gone: `--shadow-toast`, `--shadow-popup`, `--shadow-modal`, `--shadow-overlay` and their
  classes. Use `shadow-floating`.

### Type

- The size tokens are named by their size, on a ramp of whole pixels: `--fs-11`, `--fs-12`,
  `--fs-13`, `--fs-15`, `--fs-18`, `--fs-20`, `--fs-24`. The old `--fs-*` names are gone.
- The text styles keep their names and move onto the ramp: UI text 13px, meta 12px, nothing under
  11px, `text-prose` 15/24, `text-display` 24px. Meta styles are 450 (new `--fw-book`), rows and
  labels 500, headings 600. `--fw-bold` is gone, and no style or component is 700.
- Labels are sentence case, 12px, 500, with no letter spacing. `--ls-label`, `--ls-tag` and
  `tracking-label` are gone. SectionLabel, FormRow and the Select group label no longer
  uppercase their text.
- The webfonts load their variable weight range, 400 to 700, so 450 renders.
- Gone: `text-doc` and `--fs-doc`, deprecated since 1.2.

### Shape, size and motion

- Radius: 4px for nav items, rows, cards and chips (`rounded-sm`, `rounded-chip`), 6px for buttons
  and inputs (`rounded-md`, `rounded-btn`), 12px for floating surfaces (`rounded-xl`). SegToggle
  is a pill.
- New size tokens: `--row-h` 33px, `--nav-h` 28px, `--control-xs` 24px, `--control-sm` 28px,
  `--control-md` 32px. Button `xs` is 24px high, not about 16px: no control is under WCAG 2.2's
  24px target. `--topbar-h` is 44px.
- New space tokens `--space-2` to `--space-32` (2, 4, 6, 8, 12, 16, 24, 32), and structure tokens
  `--panel-inset` 8px, `--column-w` 272px, `--column-gap` 12px.
- The focus ring is 1px, 2px outside, on `:focus-visible` only. A focused field keeps its border,
  so it shows one accent line: Input, Textarea, SearchInput and the Select trigger no longer turn
  their border indigo on focus. The Select trigger keeps the accent border while its list is open.
- Hover changes the fill, not the border. It appears at once, and fades out in 150ms on buttons
  and cards. Rows and nav items have no transition.
- Modal fades in over 150ms from 98% scale. The Select list opens with no animation. New
  `animate-slide-out` (120ms) and `animate-modal-in` (150ms); `slide-in` moves 8px, not 24px.
- `prefers-reduced-motion` makes every transition instant.
- A done ListRow is at 50% opacity, and full opacity under the pointer.

### Components (DD-040)

- New `Card`: a general card. The card surface (so controls inside read it), 12px padding,
  DD-039's shadow edge, radius 4. With `onClick` it is a button (Tab, Enter, Space, the focus
  ring) that hovers to `--bg-card-hover`. Classes `card` and `card-action`.
- Gone: `TicketCard`, `TicketCardProps`, `TicketKind`, and the `ticket-card*` classes. A ticket
  carries pm-board's domain (kinds, priorities, plans), so pm-board builds its own from Card.
  docs/migration-2.0.md has markup that gives the 2.0 look.
- Gone: ListRow's `idColor`. Ids are grey (DD-039).
- The Board group is now Lists (`src/components/lists`, `src/tailwind/lists.css`, Storybook's
  Lists group): ListRow, NavRow and SectionLabel are general list parts, and "board" is a
  pm-board word. The class names do not change; the Storybook story ids do (`lists-listrow--…`).
- Bob's CLAUDE.md takes DD-040's rule in place of PLAN-002's "a component an app needs goes into
  Bob".
- The SearchInput key hint text is `--text-secondary` (the meta grey is 3.9:1 on the fill).

### Where 2.0 differs from the accepted set

Terje chose values by eye on live pm-board (the TASK-035 accepted set). Bob follows DD-039 where
the two differ:

- Button `md` is 13px, not the set's 12px: DD-039 makes buttons UI text, which is 13px. `sm` and
  `xs` are 12px, as in the set.
- Labels (`text-label`, SectionLabel, FormRow, the Select group label) are 500, not the set's 450:
  DD-039 says section labels are 500.
- `--radius` (`rounded-md`) is 6px and `--radius-lg` 10px, not the set's 4px and 4px. Buttons and
  inputs take 6px, and floating surfaces 10 to 12px. Cards and rows move to `rounded-sm` (4px).
- The meta grey is L* 60, not 58.8, to pass AA on the floating level.

### Tests

- New test/type.test.ts: the size ramp is whole pixels from 11 to 24px, no weight is 700, no
  component sets a size off the ramp, a 700 weight, letter spacing or uppercase.
- test/tokens.test.ts checks the four surface levels and their hover fills, the input border, and
  that `--text-muted` passes AA on every surface it sits on.
- New visual/sizes.visual.ts measures rows, nav items and controls. visual/motion.visual.ts
  checks the hover and transition timing, reduced motion, the Select list and the Modal.
- visual/axe.ts drops its entries for `--text-muted`, `--text-faint` and Chip danger: they pass now.
- test/type.test.ts also scans `@apply` lines and `className` strings in src and stories for
  `font-bold`, `font-black`, `uppercase`, `tracking-*` and arbitrary sizes (`text-[…]`).
- New story Core / States / Buttons on surfaces: secondary and ghost Buttons on each level, at rest
  and under the pointer.
- New stories Core / Card (Default, Clickable, Composed) and Core / States / Cards. The keyboard
  and motion tests check Card in place of TicketCard.

### Screenshots

Every baseline changes on purpose. New baselines for Card, Card states and Buttons on surfaces.
The TicketCard baselines go, and the Board baselines are renamed to Lists.

## 1.4.0

A minor version: one new text style and one new prop. Nothing an app sees changes until it uses
them.

- New text style `text-figure`: 11.5px (`--fs-caption`), line height `normal`, weight 600
  (`--fw-semibold`). It is a number that matters: a total, or the sum in a table row. It is set
  in mono, and as with `text-id` the app adds `font-mono`: `font-mono text-figure`. Before 1.4 an
  app had no style for 11.5px at 600, and DD-038 allows no `font-semibold` next to a style
  (SB-024, Makron's report and invoice totals).
- StatusDot takes `className`. It goes on the dot, after Bob's classes, in every state, as on
  Modal and SectionLabel since 1.2. An app places the dot with a utility
  (`className="self-center"`), not with a wrapper.

### Screenshots

A new baseline for `tokens--type-classes` (the `text-figure` row). No component looks different.

## 1.3.0

A minor version: one new text style. Nothing an app sees changes until it uses it.

- New text style `text-item`: 12.5px (`--fs-body`), line height `normal`, weight 500
  (`--fw-medium`). It is the title of an item in a row or on a card, and a task input. Before
  1.3 an app had no style for 12.5px at 500, and DD-038 allows no `font-medium` next to a style
  (SB-024, Makron's task input and locked-row label).
- ListRow's `list-row-title` and TicketCard's `ticket-card-title` now take their size and weight
  from `text-item` (`@apply text-item`), not from their own 12.5px and 500. They look the same.
  `ticket-card-title` keeps its line height of 1.45, because a card title wraps.
  `list-row-title` now sets line height `normal`; before, it inherited the row's. Without
  Tailwind's preflight, as Bob's components assume (README), that was `normal` too, so pm-board
  and Makron see no change. An app with preflight sees the title's line height go from 1.5 to
  `normal`.

## 1.2.0

A minor version by Terje's choice (DD-038, SB-023), as an exception to the semver rule in
README.md: some classes change their output and some are gone, which the rule would make a major
version. Bob's type becomes a set of text styles, Bob owns the radius and type scales, and an app
gets classes for what Makron's review found it lacked. docs/migration-1.2.md lists what an app
changes, with each class rename and each value that moves.

### Changes with no code edit

An app sees these as soon as it bumps the version:

- **Gone:** `rounded-2xl`, `rounded-3xl` and `rounded-4xl`, with their side and corner forms
  (`rounded-t-2xl`, ...), and the theme variables `--radius-md` and `--radius-2xl` to
  `--radius-4xl`.
- **Gone:** Tailwind's text sizes `text-xs` to `text-9xl` and their `--text-*` variables. Bob
  clears them (`--text-*: initial`), as it clears Tailwind's colours and radii.
- **Changed:** `rounded` and `rounded-md` are Bob's 8px (`--radius`), not Tailwind's 4px and 6px.
- **Changed:** `text-micro`, `text-prose`, `text-title` and `text-doc` now set a line height, and
  `text-micro`, `text-title` and `text-doc` a weight and letter spacing (the table below). A
  weight or tracking class on the same element still wins; a line height moves. In Makron the
  sidebar brand (`text-prose`, now 1.65) pushes the nav down about 2px, and the first-run and
  login cards grow.
- **Changed:** `text-tiny`, `text-caption`, `text-body` and `text-base` set line height `normal`.
  Without Tailwind's preflight (pm-board, Makron) most text has `normal` already, but an element
  that inherited its parent's line height (inside `leading-loose`, or `.md` at 1.65) moves from
  that value to `normal`. With preflight
  (README's `@import "tailwindcss"`), each such line goes from 1.5 to `normal`.
- **Changed:** every Button is `type="button"` unless the app sets `type`. In 1.1 only
  `variant="text"` was; the others submitted a form they sat in. A Button that submits says
  `type="submit"`.
- **Renamed, still works:** `text-doc` and `--fs-doc` are deprecated names of `text-display` and
  `--fs-display`. They work through 1.x and go in 2.0.

### Text styles

- Each `--text-*` key in `tailwind/theme.css` now sets the font size, the line height, and where
  the style needs them the letter spacing and the weight, through Tailwind's
  `--text-*--line-height`, `--text-*--letter-spacing` and `--text-*--font-weight`. An app writes
  one class: `text-label`, not `text-tiny font-semibold tracking-label`.
- 14 styles and a deprecated alias. The ramp names (`text-micro` to `text-display`) are each
  size's plain style. Five role names are second styles at a size: `text-id` and `text-label`
  (10.5px), `text-note` (11.5px), `text-subhead` (12.5px) and `text-heading` (13.5px). The set
  comes from the combinations Bob's components, pm-board and Makron use.
- New 18px step: `--fs-headline` and `text-headline` (1.3, -.01em, 700), for a heading inside a
  document (pm-board's markdown h1). The top of the ramp reads title (15px), headline (18px),
  display (21px).
- `text-doc` is renamed `text-display`, and `--fs-doc` `--fs-display`. The old names stay as
  deprecated aliases through 1.x.
- One-line styles set `line-height: normal`. `text-note` (1.5), `text-prose` (1.65),
  `text-title`, `text-headline` and `text-display` (1.3) set a number.
- A style sets no case and no family (Tailwind's text styles cannot): a label adds `uppercase`,
  an id adds `font-mono`.
- New tokens: `--ls-tag` (.05em, TicketCard's kind and priority now read it), `--lh-heading`
  (1.3), `--lh-note` (1.5), `--lh-prose` (1.65).
- `tracking-heading` and `tracking-label` stay.

### Radius

- Bob's theme clears Tailwind's radii (`--radius-*: initial`) and sets its own steps:
  `rounded-xs` 2px, `rounded-sm` 4px, `rounded-md` and `rounded` 8px (`--radius`), `rounded-lg`
  10px, `rounded-xl` 12px. `rounded-btn` (7px), `rounded-chip` (5px) and `rounded-kbd` (4px) stay.
- Changed for an app: `rounded-md` 6px to 8px, `rounded` 4px to 8px. `rounded-2xl` to
  `rounded-4xl` are gone. `rounded-none` and `rounded-full` stay.
- A radius off the size steps moves to the nearest one, and a tie rounds up (DD-037): 3px to
  `rounded-sm`, 6px to `rounded-md`.
- New tokens `--radius-xs` (2px) and `--radius-sm` (4px). `--radius-kbd` reads `--radius-sm`, the
  same 4px. ProgressBar and TicketCard's progress read `--radius-xs`, the same 2px.

### Shadows

- `shadow-toast`, `shadow-modal` and `shadow-overlay` are classes over Bob's tokens.
- New: `--shadow-popup` (`0 12px 32px`, black at 45%) for a list that drops from a field, and
  `--shadow-panel` (`0 28px 64px -22px`, black at 75%) for a panel alone over a picture. Both
  replace raw values in Makron. New scale steps `--black-a45` and `--black-a75`.

### Colour

- `--indigo-10` `#9aa1f0`, indigo 9's hover step (Radix step 10), for a link under the pointer.
  `text-indigo-10` and every other colour utility work.

### Button: `type="button"`, size `xs` and variant `danger-tint`

- A change: every variant is `type="button"` unless the app sets `type` (above).
- `size="xs"` (`btn-xs`): 10.5px, 1px by 6px around the label with the border (a mono chip's
  padding), the Kbd radius. For a button inside a dense row. It works with every variant. It is
  about 16px high, under WCAG 2.2's 24px target; the design pass decides.
- `variant="danger-tint"` (`btn-danger-tint`): the danger tint, `--text-danger-soft` text (5.5:1
  on a card, AA), weight 500, hover to `--text-danger-strong`. Makron's row stop button is
  `<Button variant="danger-tint" size="xs" className="font-mono">`.
- `ButtonSize` gains `'xs'`, `ButtonVariant` gains `'danger-tint'`.

### Modal and SectionLabel take `className`

- It goes on the modal box and on the label, after Bob's class, so an app's utility wins.

### Screenshots

New baselines for the stories that show the additions: `tokens--type` (the 18px step, the
`display` name), `tokens--type-classes` (now "Text styles"), `tokens--radius-shadow-space`, `tokens--hues` (indigo 10, the new black steps),
`tokens--contrast-pairs-in-use` (Button danger-tint), `core-button--variants` (an `xs` row and
`danger-tint`), `core-button--text` (a running row's stop; the `×` is `text-base`, as in
Makron) and `core-states--buttons` (a `danger-tint` row). No existing component looks different.

## 1.1.0

A minor version: two new sets of Tailwind classes and a new Button variant. Nothing is removed,
and every component looks as it did. Makron's review (PR #6) asked for both, so an app needs no
custom values (`text-(length:--fs-tiny)`, `text-[10px]`) and no local TextButton.

### Type classes from Bob's ramp

- **Font sizes**: `tailwind/theme.css` maps the ramp into Tailwind's `--text-*` namespace.
  `text-micro` 9.5px, `text-tiny` 10.5px, `text-caption` 11.5px, `text-body` 12.5px, `text-base`
  13px, `text-prose` 13.5px, `text-title` 15px, `text-doc` 21px. Each reads its token:
  `.text-tiny { font-size: var(--fs-tiny) }`.
- **No line height.** A size class sets only `font-size`, as Bob's components set their own line
  heights. Tailwind's sizes carry one, so a Bob size with one would move the line box of any
  element that uses it.
- **`text-base` is Bob's 13px**, the body default, and no longer Tailwind's 1rem with line-height
  1.5. Bob, pm-board and Makron did not use `text-base`, or any of Tailwind's `text-xs` to
  `text-9xl`, before this release. Tailwind's other sizes keep their values and line heights.
  Bob's rule makes a changed token a major version. This one is minor because no consumer used
  the class, and DD-037 puts every app's type on Bob's ramp.
- **No name collides.** The size keys are not colour keys (DD-033), so `text-primary` and
  `text-muted` stay colours, and `text-tiny text-muted` sets both.
- `--text-body` and `--text-prose` were 0.x colour tokens. In 1.1 they are font-size keys in
  the theme. The theme is `inline`, so a build writes `--text-body` only when a source file
  names it. A 0.x `var(--text-body)` then reads 12.5px, an invalid colour, so its fallback no
  longer applies. test/old-names.test.ts still finds every old use, and lets only the theme's
  own keys through.
- **Letter spacing**: `tracking-heading` (`--ls-heading`, -0.01em) and `tracking-label`
  (`--ls-label`, 0.08em). Tailwind's `tracking-tight` to `tracking-widest` stay.
- **Line heights**: Bob has no line-height tokens. An app uses Tailwind's `leading-normal` (1.5),
  `leading-relaxed` (1.625) or `leading-loose` (2).
- Storybook: Foundations / Tokens has a new page, "Type: Tailwind classes", that renders each
  class. Storybook's own Tailwind build now loads Tailwind's theme and Bob's, as an app does.

### Button: `variant="text"`

- A button that reads as text, for "stop" in a top bar, "sign out", or a row's delete `×`. It
  replaces Makron's local TextButton.
- It renders `btn btn-text` and no size class, so `size` has no effect. `btn-text` sets no
  border, no fill and no padding, and inherits the font, colour, letter spacing and text
  transform. An app sets them with classes: `className="text-caption text-muted hover:text-primary"`.
  The app's font, size, colour, letter-spacing and case classes win over `btn-text` in the
  app's build (tested). Fill and border classes such as `bg-card` and `border` sort before it
  and lose, as they do against `btn-primary`. A button that needs a fill or border uses another
  variant.
- It is `type="button"` unless the app sets `type`. The other variants keep the native default.
- It keeps Bob's focus ring and Button's disabled style (half opacity, default cursor). It has
  no hover style of its own.
- New stories: Core / Button / Text and Core / States / Text button.
- New exports: none. `ButtonVariant` gains `'text'`.

## 1.0.0

Bob 1.0.0 is a major version with three breaking changes, so an app migrates once:
docs/migration-1.0.md covers all three, with before-and-after code.

1. The colour roles get their DD-033 names (PLAN-005 Task 6).
2. Select is Base UI's Select, with Base UI's API (DD-036, PLAN-005 Task 7).
3. Toast moves to Base UI's toast manager: an app adds a toast with a call (DD-036, Task 7).

Modal, SegToggle and ToastStack moved onto Base UI earlier in this release (Task 5), with no prop
change.

### Breaking: Select and Toast on Base UI, with Base UI's API

PLAN-005 Task 7 (TASK-041, DD-036). Both start from shadcn/ui's Base UI code, restyled as Bob
classes (DD-031).

- **Select** is Base UI's Select. The native `<select>`, its `options` prop and its `onChange`
  event are gone. The items are children: `Select` holds the state (`value` or `defaultValue`,
  `onValueChange(value)`, `items`, `name`, `disabled`, `required`), and `SelectTrigger`,
  `SelectValue`, `SelectContent` and `SelectItem` lay it out. `SelectGroup`, `SelectLabel` and
  `SelectSeparator` are new.
  - The list is Bob's, the same on every platform. Enter, Space and ↓ open it; the arrows, Home,
    End and typeahead move in it; Enter chooses; Escape and Tab close it and give focus back to
    the trigger.
  - `className`, `aria-label`, `aria-invalid` and `aria-describedby` go on `SelectTrigger`. A
    FormRow label still names it.
  - The list renders in a portal at the end of `<body>`. `name` writes a hidden input, so a form
    gets the value.
  - Classes: `select` is now `select-trigger`; `select-option` is gone; new `select-value`,
    `select-icon`, `select-positioner`, `select-popup`, `select-list`, `select-item`,
    `select-item-text`, `select-item-indicator`, `select-group`, `select-label`,
    `select-separator`, `select-scroll-arrow`, `select-scroll-up`, `select-scroll-down`.
- **Toast** comes from Base UI's toast manager. An app calls `toast.add({ title, description,
  type })` on a manager from `createToastManager()`, or on `useToastManager()` inside the stack.
  `Toast` and `ToastProps` are gone; `type: 'error'` replaces the `error` prop.
  - **ToastStack** is the provider and the viewport. It takes the app as `children`, and
    `toastManager`, `timeout` (4000 ms) and `limit` (3).
  - Base UI brings the timers, a pause on hover and focus, swipe to close, F6 to the stack, and
    Escape on a focused toast. Each toast has a Close button.
  - A screen reader reads each toast once: two hidden live regions beside the stack, polite for
    a success, assertive for an error. The stack is a region named "Notifications", not a live
    region. 0.x nested `role="status"` and `role="alert"` in a polite region, which some screen
    readers read twice.
  - A toast is a `dialog` named by its title. New classes: `toast-text`, `toast-title`,
    `toast-description`, `toast-close`. `toast`, `toast-error` and `toast-stack` keep their names.
  - New exports: `createToastManager`, `useToastManager`, and the types `ToastOptions`,
    `ToastUpdateOptions`, `ToastManager`, `UseToastManager`, `ToastObject`, `ToastType`.
  - Bob's `add` and `update` take Bob's options: `title` is required (it names the toast),
    `type` is `'success'` or `'error'`, and `priority` is dropped, in the types and at run time.
    A toast with only a description (from `toast.promise` with a string) is named by it.
  - A success closes after `timeout`. An error stays until the user closes it, unless the app
    gives it a `timeout` (WCAG 2.2.1). `timeout: 0` keeps any toast open.
  - Toast text stays selectable, so a user can copy an error; a swipe selects nothing.
- **Bundle cost** (an app that imports one component; minified, gzip, React external, Base UI
  included): ToastStack 31.4 kB, about 0.4 kB more than the viewport alone in Task 5; Select
  48.8 kB; an app with Select, ToastStack and Modal shares Base UI's core, 62 kB for the three.
  An app that imports neither pays nothing for them: test/treeshake.test.ts keeps a Button-only
  app under 2 kB.
- **Screenshots**: the Select and Toast stories have new baselines. Two other stories show the new
  Select trigger, forms-states--fields and forms-formrow--form, and the Tokens page "Radius,
  shadow and space" counts the new CSS's spacing values.

### Breaking: the colour roles get their DD-033 names

PLAN-005 Task 6 (TASK-037). A major version: every colour role has a new name, and the old names
are gone. The migration guide has the tables from each old token and class to its new one:
https://github.com/TerjeBallestad/bob/blob/main/docs/migration-1.0.md

- **Each role is one token, named like its Tailwind class**: `--bg-card` is `bg-card`,
  `--text-primary` is `text-primary`, `--border-subtle` is `border-subtle`. 0.x had two names for
  many roles (`--bg` and `--surface-app`); 1.0 has one.
- **A role is for one property.** The theme maps backgrounds into `--background-color-*`, borders
  into `--border-color-*` and text into `--text-color-*`, so Tailwind makes `bg-card` and no
  `text-card`. A 0.x role used for two properties has one token per property: `--accent` is
  `--text-accent`, `--bg-accent` and `--outline-focus`.
- **No alias.** `--bg`, `--panel`, `--surface-*`, `--text-2`, `--tint-*` and the other 0.x names are
  removed, and so are their classes (`bg-surface-card`, `text-text-2`, `border-border`).
- **Scales are Tailwind colours**: `bg-gray-3`, `text-indigo-9`, `border-red-9-a40`, `text-white`.
  Bob's theme clears Tailwind's default palette, so `gray-500` and `black` no longer exist in an
  app that imports Bob's Tailwind entry.
- **New roles** for the values components used raw: `--bg-nav-hover`, `--bg-accent-tint-strong`,
  `--bg-green-tint-strong`, `--bg-claim-tint`, `--bg-gold-tint`, `--border-input-focus`,
  `--border-strong-hover`, `--border-accent-subtle`, `--border-green-subtle`,
  `--border-orange-subtle`, `--border-purple-subtle`, `--border-danger-subtle`, `--border-danger`,
  `--text-on-solid`, `--text-danger-soft`, `--text-danger-strong`, `--text-claim`,
  `--decoration-strike`. Components now use only roles.
- **Defaults of colour props**: StatusDot `color` is `var(--bg-green)`, ProgressBar `color` is
  `var(--bg-accent)`, ListRow `idColor` is `var(--text-accent)`. Same colours.
- **No value changed.** Each 1.0 token holds the exact value of the 0.x role it replaces
  (test/tokens.test.ts). Every component screenshot is unchanged. The Tokens pages print the
  new names, so their six screenshots differ.
- **Two classes keep their name and change colour**: `border-input` and `border-danger`. The
  guide says what to use instead.
- **A grep gate**: test/old-names.test.ts fails on any 0.x colour token or class in src/,
  stories/, .storybook/, visual/, scripts/, docs/ (except the guide), the built dist/, README.md
  and TOKENS.md.

### Modal, SegToggle and ToastStack on Base UI

PLAN-005 Task 5 (TASK-036): Modal, SegToggle and ToastStack run on Base UI (DD-034). Part of
1.0.0: a new runtime dependency and new keyboard behaviour, with no change to any prop.

- **New dependency: `@base-ui/react` 1.9.0**, pinned exactly. It is Bob's first runtime
  dependency (React is a peer). It needs React 18.3 or 19. Bob does not bundle it: the app
  installs it with Bob.
- **Modal** is built on Base UI's Dialog. Escape closes it and calls `onClose`. Focus moves to
  the dialog when it opens, Tab and Shift+Tab stay inside it, and focus goes back to the opener
  when it closes.
  - The opener shows a focus ring after the modal closes.
  - Content outside an open Modal is hidden from screen readers.
  - It locks page scroll while it is open.
  - It renders nothing on the server. It mounts in the browser.
  - It sits in a portal at the end of `<body>`. Styles an app gives a wrapper element no longer
    reach it. The tokens are on `:root`, so the theme still applies. A test that looks for the
    dialog must search the whole page.
- **SegToggle** is built on Base UI's ToggleGroup. The group is one Tab stop, and Tab lands on
  the active segment. The arrow keys move focus between the segments and wrap; Home and End go
  to the ends. Enter or Space presses the focused segment. The group has `role="group"`.
  - The segments are no longer separate Tab stops. An app test that Tabs through them must use
    the arrow keys.
- **ToastStack** is built on Base UI's toast viewport. Task 7 then moved it to Base UI's toast
  manager, above.
- **Select and Toast** moved onto Base UI, with Base UI's API, in Task 7, above.

## 0.4.1

PLAN-005 Task 4 (TASK-033), review nits.

- **Storybook** (no change to the package's code): the docs describe Bob as a design system and
  component library for productivity tools, with no app names. The Introduction is shorter and
  teaches one way in, the Tailwind entry. Each component page shows its controls right under the
  story at the top. "Show code" prints plain JSX as an app writes it, with Tailwind utilities on
  layout wrappers. Avatar, Kbd, StatusDot, FormRow, Toast, ListRow and NavRow get a one-component
  Default story with controls; their former Default is a new story (Tones, Keys, States, Form,
  Success and error, Rows, Sidebar).
- The package description and the README no longer name the apps, and the README teaches the
  Tailwind entry only. The JS import and `styles.css` stay in the package.

## 0.4.0

PLAN-005 Task 3 (TASK-032): focus, accessibility checks, state screenshots, animations. Task 4
(TASK-033): the Storybook documents Bob.

- **Every control shows keyboard focus**: a 2px `--accent` ring, 2px outside, on
  `:focus-visible` (new tokens `--focus-ring-width`, `--focus-ring-offset`). Input, Select,
  Textarea and SearchInput no longer set `outline: none`.
- **ListRow and TicketCard with `onClick` are keyboard controls**: role `button`, in the Tab
  order, Enter and Space click them. Without `onClick` they stay plain.
- **ARIA**: Modal is a `dialog` with `aria-modal`, named by its title; its close button is named
  Close. SegToggle options have `aria-pressed`. A Toast is a `status`, an error Toast an `alert`.
  ProgressBar is a `progressbar` with its values and a name, the new optional prop `label`
  ("Progress" by default). NavRow's active row has `aria-current="page"`.
  FormRow's label names its one child control (`htmlFor` and an id). Bob's buttons have
  `type="button"`, so they do not submit a form.
- **Error state**: Input, Select, Textarea and SearchInput show a `--danger` border with
  `aria-invalid="true"`.
- **Animations are Tailwind theme keys**: `animate-live`, `animate-toast-in`, `animate-card-in`,
  `animate-slide-in` (TOKENS.md). They run only under `motion-safe`. StatusDot's live pulse is a
  class (`status-dot-live`), not an inline style. The keyframe `pulse` is now `live-pulse`, with
  the same timing. `bob.css` holds only the keyframes Bob's components use, so `card-in` and
  `slide-in` are no longer in it; a Tailwind app gets them from `animate-card-in` and
  `animate-slide-in`.

- **Storybook documents every component** (no change to the package): a page per component with
  when to use it, do and don't, states, props and keyboard notes; a new Introduction with the
  one-line import; a Bob theme; interaction tests for Modal, Select, SegToggle and Toast. Story
  ids changed (`core--button-story` is now `core-button--default`), so old links to stories break.

## 0.3.0

Bob is a Tailwind library in the daisyUI style (DD-031). No prop and no token name changes.

- **`@terjeballestad/bob/tailwind.css`**, a new entry for Tailwind v4 apps. Add
  `@import "@terjeballestad/bob/tailwind.css";` after your Tailwind import. Your build then writes
  Bob's component classes in its utilities layer, only the ones in use, and they take variants
  (`md:btn-sm`). `<Button className="px-8">` gets 32px of side padding over Bob's. The theme maps
  the colour tokens (`bg-surface-card`) and the radius and font tokens (`rounded-btn`,
  `font-mono`). README.md says how to import Tailwind without its preflight.
- **Every component renders Bob's component classes** with no prefix, such as `btn btn-md
  btn-primary`, `chip chip-green`, `ticket-card`, `nav-row nav-row-active`, instead of scoped
  CSS-module names (`bob_Button-module_btn_<hash>`). The values are the same: the screenshots
  match 0.2.0 with no pixel changed, and so do 174 hover and focus states (compared with the live
  pulse below turned off; while it runs, card corners near it differ by 1 in one colour channel).
- **`bob.css` sits in the cascade layer `base`**, all but the webfont import. A Tailwind app
  loads it through the JS import too, and in a layer it loses to the app's utilities. An app
  with no Tailwind: an unlayered element rule of yours, such as `button { color: inherit }`, now
  wins over Bob's classes. Put such rules in `@layer base`.
- **Two animations run that did not.** The CSS modules had scoped the names `toast-in` and
  `pulse` to keyframes that did not exist. Now a Toast slides in over 0.18s, and a live
  TicketCard's dot pulses as a live StatusDot does.
- **Colours are scales and roles** (PLAN-005 Task 2). Every value is a step on a scale (gray-1 to
  gray-26, and the hue scales), and every 0.2.0 token is a role that points at a step, with the
  same value. The components use steps, not raw colours. Storybook's Tokens pages show the
  scales, the roles and their contrast.

## 0.2.0

- `TicketCard` takes `label` (a type label such as MAP or PLAN, for a record with no ticket kind),
  `note` (small text in the foot, such as "3 comments") and `idColor` (the id's colour when there
  is no kind). Added for pm-board's dashboard, which shows designs and plans on the kanban board.
  A card that does not use them renders exactly as before; the screenshot tests confirm it.

## 0.1.1

- `@types/react` is a required peer dependency, so npm places it where Bob's type declarations can
  see it. Time Turtle's typecheck failed with 0.1.0.

## 0.1.0

- Time Turtle's `client/src/ds/` as its own package, with no change to a component, a style or a
  token.
