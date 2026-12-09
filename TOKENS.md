# Design tokens

Every token is a CSS custom property on `:root`, declared in `src/tokens/*.css` and pulled in by
`src/styles.css` (which `index.ts` imports). Each component's CSS reads them as `var(--name)`.
There is no theme switcher: **one dark theme only.**

Bob 2.0 sets the values from DD-039, the design principles of the TASK-035 design pass. Linear
leads the look, Sunsama the behaviour, Notion the reading text. Terje chose each open value by
eye, on live pm-board. docs/migration-2.0.md lists every token and class that changed or went.
The Tokens page in Storybook shows every token, computed from these files.

## Colours: `tokens/colors.css`

Colour has two layers. The Tokens page in Storybook shows both, computed from the CSS.

- A **scale** holds the values. A step is `--<scale>-<n>`. An alpha step is `--<scale>-<n>-a<percent>`,
  the solid step at that opacity: `--indigo-9-a10` is indigo 9 at 10%.
- A **role** says what a colour is for and points at a step. Components use roles, never steps.

Only scale steps hold colour literals. `test/tokens.test.ts` fails on a literal anywhere else and
on a role that does not end at a step. The scales are kept by hand (DD-032). Bob 1.0 renamed
every role (DD-033); docs/migration-1.0.md lists each 0.x name and its new one.

Colour names a kind or a state, and nothing else (DD-039). Ids, counts, view dots and text are
grey. One interface accent, indigo 9 (`#7b83eb`), marks the primary action, focus and selection.
Bob has no kind colours yet: the set waits for the item model (SB-027). A kind icon takes its
kind's colour in the app (DD-042).

### Scales

**gray**, 11 steps, dark to light, near-neutral at hue 275: chroma 1.5, and 2 at most where an
8-bit value rounds. Steps 1 to 4 are the four surface levels, 4 L* apart. 5 to 7 are fills and
borders, 8 to 11 text.

| Step | Value | L* | Use |
| --- | --- | --- | --- |
| 1 | `#0f0f12` | 4.5 | Frame |
| 2 | `#18181a` | 8.5 | Panel |
| 3 | `#202123` | 12.5 | Card |
| 4 | `#28292b` | 16.5 | Floating: modal, toast, popup, menu |
| 5 | `#343537` | 22 | Input border, fills, the hover on a floating surface |
| 6 | `#3c3d40` | 25.8 | The border of a floating surface |
| 7 | `#4e4e51` | 33 | Placeholders |
| 8 | `#909193` | 60 | Meta text |
| 9 | `#9e9fa2` | 66 | Secondary text |
| 10 | `#cacbce` | 82 | Reading text |
| 11 | `#e6e7ea` | 92 | Primary text |

Terje chose the meta grey at L* 58.8 (`#8c8d90`). On a floating surface that is 4.4:1, under
AA, so Bob 2.0 lifts it to L* 60 (`#909193`, 4.6:1).

**Hues** use the 12 steps of Radix Colors: 1–2 backgrounds, 3–5 fills, 6–8 borders, 9 the solid,
10 its hover, 11 low-contrast text, 12 high-contrast text. Bob fills only the steps it uses.

| Scale | Solid steps | Alpha steps |
| --- | --- | --- |
| indigo | 8 `#4c56c0` · 9 `#7b83eb` · 10 `#9aa1f0` | 9-a10 · 9-a18 |
| blue | 9 `#52a9ff` | 9-a8 |
| green | 9 `#46c288` | 9-a10 · 9-a18 · 9-a70 |
| orange | 9 `#f0883e` | 9-a9 |
| purple | 9 `#c084fc` | |
| yellow | 9 `#e2c541` · 11 `#e6db74` | 9-a10 · 11-a10 |
| red | 9 `#e5484d` · 11 `#d47f82` · 12 `#f4a6a8` | 9-a12 · 9-a50 |
| gold | 9 `#d3b078` | 9-a18 |

**ivory**, one step: `--ivory-1` `#fffff3`, Notion's warm white, and `--ivory-1-a8` at 8%. It is the
translucent hairline, which reads on every level. Notion draws it at 8.2%; Bob rounds to 8%.

Also `--white` `#ffffff` and `--black-a10` / `-a12` / `-a30` / `-a40` / `-a50` / `-a55` / `-a75`
(shadows and the scrim). In Tailwind, a step is a class with every colour utility: `bg-gray-3`, `text-indigo-9`,
`border-red-9-a50`. Bob's theme clears Tailwind's default palette, so `gray-500` does not exist.

### Roles

Each role is one token, named like its Tailwind class (DD-033): `--bg-card` is `bg-card`,
`--text-primary` is `text-primary`. A role is for one property, so it makes one class: there is
no `text-card` and no `bg-primary`. A CSS rule or an inline style reads `var(--bg-card)`.

**Surfaces, `bg-*`.** Four levels, and one hover fill for each: the next level up (DD-039). The
frame is the darkest level. The content sits on a panel inset 8px in the frame, radius 12, with
no dividers between sidebar and content. Cards sit on the panel. Floating surfaces sit over all.

| Role | Step | Use |
| --- | --- | --- |
| `--bg-app` | gray-1 | The frame: app background, sidebar, top bar |
| `--bg-panel` | gray-2 | The content panel, inset in the frame |
| `--bg-card` | gray-3 | Cards |
| `--bg-floating` | gray-4 | Modal, toast, popup, menu, tooltip |
| `--bg-app-hover` | gray-2 | Hover on the frame: NavRow |
| `--bg-panel-hover` | gray-3 | Hover on the panel: ListRow, ghost and secondary Button, SearchInput key hint |
| `--bg-card-hover` | gray-4 | Hover on a card: a clickable Card |
| `--bg-floating-hover` | gray-5 | Hover in a floating surface: Select item, the × buttons |

The other background roles are a level, named for a use:

| Role | Step | Use |
| --- | --- | --- |
| `--bg-sunken` | gray-1 | Code blocks |
| `--bg-sidebar` | gray-1 | Sidebar |
| `--bg-rail` | gray-1 | Right rail. DD-039 has no rail that stays open: activity opens as a panel or a view |
| `--bg-overlay` | gray-2 | Slide-over, the detail panel |
| `--bg-card-dim` | gray-2 | Recessed panels |
| `--bg-input` | gray-2 | Input, Select trigger, Textarea, secondary Button |
| `--bg-modal` | gray-4 | Modal, Select list |
| `--bg-toast` | gray-4 | Toast |
| `--bg-fill` | gray-5 | Kbd, neutral Chip, progress track, neutral Avatar, the SearchInput key hint |
| `--bg-fill-hover` | gray-6 | A filled control under the pointer, on a floating surface |
| `--bg-selected` | indigo-9-a18 | A selected item: NavRow active, SegToggle pressed, Select item selected |
| `--bg-accent` | indigo-9 | Accent fills: a ProgressBar's default fill, a dot |
| `--bg-accent-strong` | indigo-8 | Primary button (DD-041), with `--shadow-button` |
| `--bg-danger` | red-9 | Danger button |
| `--bg-green` | green-9 | Live dot, progress fill |
| `--bg-scrim` | black-a55 | A backdrop behind an app's panel or quick open (no `backdrop-filter`) |
| `--bg-scrim-modal` | black-a40 | Modal's backdrop: Linear's 40% (DD-041) |

Selection tints the fill with the accent. It does not change the weight. The tint is 18%;
`--indigo-9-a10` is the quieter option, and Terje decides by eye.

**A control on any surface.** A control does not know which level it sits on. So each surface
sets four variables, and Bob's controls read them:

| Variable | What it is | frame | panel | card | floating |
| --- | --- | --- | --- | --- | --- |
| `--surface-hover` | A ghost control's hover fill | gray-2 | gray-3 | gray-4 | gray-5 |
| `--surface-raised` | A filled control at rest: secondary Button, SearchInput key hint | gray-2 | gray-3 | gray-4 | gray-5 |
| `--surface-raised-hover` | That control under the pointer | gray-3 | gray-4 | gray-5 | gray-6 |
| `--surface-selected-text` | Meta text in a selected row or card: it passes AA on the selection tint (DD-041) | secondary | secondary | secondary | primary |

The classes `surface-app`, `surface-panel`, `surface-card` and `surface-floating` set the
background and the four variables. Card, Modal, Toast and the Select list set them for
their own level. An app puts the class on its own panel, cards and popovers. With none set, a
control takes the frame's values. ListRow hovers to `--surface-hover`, and to the panel's hover
with none set, since rows sit on the panel.

Tints, `bg-*-tint`: `--bg-accent-tint` indigo-9-a10 · `--bg-accent-tint-strong` indigo-9-a18 ·
`--bg-blue-tint` blue-9-a8 · `--bg-green-tint` green-9-a10 · `--bg-green-tint-strong` green-9-a18 ·
`--bg-orange-tint` orange-9-a9 · `--bg-danger-tint` red-9-a12 · `--bg-yellow-tint` yellow-9-a10 ·
`--bg-claim-tint` yellow-11-a10 · `--bg-gold-tint` gold-9-a18.

**Borders, `border-*`.** A card has no border: its edge is `--shadow-card`. A floating surface has
a 1px border a little lighter than itself. An input keeps a visible 1px border. Hover changes the
fill, never the border.

| Role | Step | Use |
| --- | --- | --- |
| `--border-subtle` | ivory-1-a8 | A hairline. It is translucent, so it reads a little lighter than any level it sits on |
| `--border-translucent` | ivory-1-a8 | The floating detail panel's edge (Notion's translucent 1px border) |
| `--border-input` | gray-5 | Inputs, Select trigger, SegToggle |
| `--border-strong` | gray-6 | Floating surfaces: Modal, Toast, Select list, menus |
| `--border-focus` | indigo-9 | The Select trigger while its list is open. A focused field shows the focus ring only |
| `--border-invalid` | red-9 | A field with `aria-invalid` |
| `--border-danger` | red-9-a50 | Error toast |

**Text, `text-*`.** De-emphasis is a step down or opacity, never a hue change. Disabled is
`opacity: .5`.

| Role | Step | Use |
| --- | --- | --- |
| `--text-primary` | gray-11 | Primary |
| `--text-reading` | gray-10 | Long-form document body |
| `--text-secondary` | gray-9 | Secondary, button labels |
| `--text-muted` | gray-8 | Meta, ids, counts, ages, section labels |
| `--text-faint` | gray-7 | Placeholders and disabled text only |
| `--text-on-accent` | gray-1 | Text on `--bg-accent`. No Bob component uses it since 2.1 |
| `--text-on-solid` | white | Text on `--bg-accent-strong` (Button primary) and `--bg-danger` |
| `--text-accent` | indigo-9 | The interface accent |
| `--text-accent-strong` | indigo-10 | Accent text on an accent tint: Chip accent |
| `--text-blue` | blue-9 | Docs, references |
| `--text-green` | green-9 | Done, plans, live agents |
| `--text-orange` | orange-9 | Blocked, warnings |
| `--text-purple` | purple-9 | Probe |
| `--text-yellow` | yellow-9 | Gap |
| `--text-gold` | gold-9 | Human avatar |
| `--text-danger` | red-9 | Destructive, on the frame |
| `--text-danger-soft` | red-11 | Danger text on a card or a tint: danger-ghost Button, Chip danger, urgent priority |
| `--text-danger-strong` | red-12 | Error toast |
| `--text-claim` | yellow-11 | Claim chip |

Also `--decoration-strike` gray-6 (`decoration-strike`, the line through a done ListRow) and
`--outline-focus` indigo-9 (`outline-focus`, the keyboard focus ring).

The text keys are never Tailwind font-size keys (`sm`, `base`, `lg`, ...): a key in both
namespaces loses its font size. For that reason the reading colour is `reading`, not `prose`.

### Contrast

WCAG 2.2, computed from the tokens; a tint is painted over its surface first. AA asks 4.5:1. Bob's
text is under 18px, so the 3:1 large-text limit does not apply. The token test checks these findings.

- `--text-primary`, `--text-reading` and `--text-secondary` pass AA on every surface
  (`--text-secondary`: 4.6 on `--bg-floating-hover` to 7.2 on the frame).
- `--text-muted`, the meta grey, passes AA on every surface it sits on: 4.6 on a floating
  surface to 6.1 on the frame. Two surfaces carry no meta text: a hover inside a floating surface
  and `--bg-fill` (both 3.9). They show primary or secondary text only, so the SearchInput key
  hint is `--text-secondary` (4.6). `--bg-fill-hover` shows primary text only.
- `--text-faint` fails AA on every surface (1.5 to 2.3), so it is for placeholders and disabled
  text only.
- `--text-danger` is 4.1 on a card, under AA. On a card or a tint, danger text is
  `--text-danger-soft` (5.5 on a card).
- The one pair in use that fails AA: `--text-on-solid` on `--bg-danger` (Button danger, 3.9).
  Every other pair passes: Button primary 6.2 (white on indigo 8), Chip accent 5.9, Chip danger
  4.9, Chip neutral and Kbd 4.6, the rest above 5.

## Typography: `tokens/typography.css`

| Token                    | Value                                        |
| ------------------------ | -------------------------------------------- |
| `--sans` / `--font-sans` | `'Schibsted Grotesk', system-ui, sans-serif` |
| `--mono` / `--font-mono` | `'JetBrains Mono', ui-monospace, monospace`  |

Mono is for identity and measurement: ids, counts, timestamps, durations, `kbd`. Everything else
is sans. `kbd-md`, a key chip in a Tooltip, is sans: it sits beside a sans label (SB-037). Ids
stay mono, so agents and humans see a reference they can copy.

The size ramp has whole pixels only, and each token is named by its size (DD-039). Main UI text
is 13px, meta 12px, and nothing is under 11px.

| Token | Value | Use |
| --- | --- | --- |
| `--fs-11` | 11px | Tags, Kbd, mono chips |
| `--fs-12` | 12px | Meta, ids, counts, section labels, Tooltip, Kbd md |
| `--fs-13` | 13px | UI text: rows, nav, inputs, buttons |
| `--fs-15` | 15px | Reading text, modal and panel titles |
| `--fs-18` | 18px | A heading inside a document |
| `--fs-20` | 20px | A record title in a narrow panel. No Bob style uses it yet |
| `--fs-24` | 24px | Page and record titles |

Weights: `--fw-regular` 400 · `--fw-book` 450 (meta) · `--fw-medium` 500 (rows, nav, buttons,
labels) · `--fw-semibold` 600 (headings and titles). There is no 700: a test fails on one.

Tracking: `--ls-heading` `-.01em`, for titles only. Labels and tags have no letter spacing.

Line heights, for text that wraps: `--lh-heading` 1.3 · `--lh-note` 1.5 (12/18) · `--lh-prose`
1.6 (15/24). One-line text keeps the font's own line height (`normal`).

### Text styles

In Tailwind (`tailwind/theme.css`), Bob's type is a set of text styles (DD-038). One class sets
the font size, the line height, and where the style needs them the letter spacing and the
weight. An app writes `text-label`, not a size, a weight and a tracking, and adds no
`leading-*`, `tracking-*` or font weight next to a style.

A style is a role, as a colour role is: several styles share a size on the ramp.

| Class          | Size | Line height | Tracking | Weight | Use                                   |
| -------------- | ---- | ----------- | -------- | ------ | ------------------------------------- |
| `text-micro`   | 11px | normal      |          | 500    | Tags                                  |
| `text-tiny`    | 12px | normal      |          | 450    | Meta, counts, ages                    |
| `text-id`      | 12px | normal      |          | 450    | Ids and codes, with `font-mono`       |
| `text-label`   | 12px | normal      |          | 500    | Section labels, column heads, in sentence case |
| `text-caption` | 12px | normal      |          | 450    | One-line meta, hints                  |
| `text-note`    | 12px | 1.5         |          | 450    | Small text that wraps                 |
| `text-figure`  | 12px | normal      |          | 600    | A total or a sum, with `font-mono`    |
| `text-body`    | 13px | normal      |          |        | Rows, cells, inputs                   |
| `text-subhead` | 13px | normal      |          | 600    | A heading in a panel, a bar title     |
| `text-item`    | 13px | normal      |          | 500    | A row's item title, a task input      |
| `text-base`    | 13px | normal      |          |        | Body default                          |
| `text-heading` | 13px | normal      |          | 600    | Brand, column titles                  |
| `text-prose`   | 15px | 1.6         |          |        | Reading text, in a 640 to 700px column |
| `text-title`   | 15px | 1.3         | -.01em   | 600    | Modal and panel titles                |
| `text-headline` | 18px | 1.3        | -.01em   | 600    | Headings inside a document (markdown h1) |
| `text-display` | 24px | 1.3         | -.01em   | 600    | Page and record titles                |

- `text-body` and `text-base` set no weight: they take their parent's.
- `text-item` is the title of an item in a row or on a card. ListRow's `list-row-title` uses it.
- A style sets no family: Tailwind's text styles cannot. An id, a count or a figure adds
  `font-mono`. Labels are sentence case, so a label adds no `uppercase`.
- Bob clears Tailwind's own sizes, as it does its colours and radii: `text-xs` to `text-9xl` do
  not exist. `text-base` is `--fs-13`, not Tailwind's 1rem. `tracking-heading` stays.
- A line-height modifier (`text-title/7`) is Tailwind's: it sets the line height and drops the
  style's weight and letter spacing. Do not use one on a Bob style.

## Layout: `tokens/layout.css`

Radius. Bob owns the scale (DD-038): its theme clears Tailwind's radii, so each `rounded-*` class
is Bob's. Five size steps, and three role names:

| Class | Token | Value | Use |
| --- | --- | --- | --- |
| `rounded-xs` | `--radius-xs` | 2px | Progress bars, swatches |
| `rounded-sm` | `--radius-sm` | 4px | Nav items, rows, Card |
| `rounded-chip` | `--radius-chip` | 4px (`--radius-sm`) | Chip, Select item |
| `rounded-kbd` | `--radius-kbd` | 4px (`--radius-sm`) | Kbd, mono chip |
| `rounded-md`, `rounded` | `--radius` | 6px | Buttons, inputs |
| `rounded-btn` | `--radius-btn` | 6px (`--radius`) | Buttons, inputs |
| `rounded-lg` | `--radius-lg` | 10px | A small floating surface |
| `rounded-xl` | `--radius-xl` | 12px | Floating surfaces (Modal, Toast, Select list), the inset panel |

`rounded-none` and `rounded-full` stay. SegToggle is the one pill in Bob: a pill is for segmented
tabs only (DD-039). `rounded-2xl` to `rounded-4xl` do not exist.

Edges. A card has no border: a soft shadow draws its edge (DD-039). A floating surface has a 1px
`--border-strong` border and a three-layer soft shadow. Each shadow is a Tailwind class of the
same name (`shadow-card`):

| Token | Value | Use |
| --- | --- | --- |
| `--shadow-card` | `0 1px 3px` black-a50, `0 0 0 .5px` black-a40 | Card, any card |
| `--shadow-floating` | `0 3px 8px`, `0 2px 5px`, `0 1px 1px`, each black-a12 | Toast, Select list, menus, the detail panel |
| `--shadow-dialog` | `0 4px 40px` black-a10, then `0 3px 20px`, `0 3px 12px`, `0 2px 8px`, `0 1px 1px`, each black-a12 | Modal: Linear's five-layer modal shadow (DD-041). Linear's 12.5% rounds to black-a12 |
| `--shadow-button` | `0 .5px 1px 1px` black-a30 | Button primary: Linear's 0.5px shadow (DD-041) |
| `--shadow-panel` | `0 28px 64px -22px` black-a75 | A panel alone over a picture (Makron's login card) |

Tailwind's `shadow-sm` to `shadow-2xl` stay; Bob's components do not use them. `--glow-green`
(`0 0 6px` green-9-a70) is the live dot's glow.

This replaces Bob 1.x's rule that depth comes from 1px borders, never elevation (DD-039).
Opaque 1px borders on every card made pm-board and Makron read as generated. Linear, Sunsama and
Notion all draw a card's edge with a fill step, a ring or a shadow, and Terje chose Sunsama's
shadow by eye.

Sizes. A dense list row is 33px, with no dividers (`--row-h`). A nav item is 28px (`--nav-h`).
Controls are `--control-xs` 24px, `--control-sm` 28px and `--control-md` 32px: Button `xs`, `sm`
and `md`, SearchInput and SegToggle at 28px, Input and the Select trigger at 32px. No control is
under 24px, WCAG 2.2's target size.

Space. Padding, margin and gap take the steps `--space-2`, `-4`, `-6`, `-8`, `-12`, `-16`, `-24`
and `-32` (2 to 32px). In Tailwind these are `p-0.5`, `p-1`, `p-1.5`, `p-2`, `p-3`, `p-4`, `p-6`
and `p-8`, with Tailwind's own 4px spacing.

Structure: `--sidebar-w` 226px · `--topbar-h` 44px · `--panel-inset` 8px (the panel's gap to the
frame) · `--column-w` 272px and `--column-gap` 12px (a kanban column, and the gap between two).
`--rail-w` 290px stays for an app's rail, but DD-039 has no rail that stays open.

Layers (2.4): `--z-modal` 200 · `--z-menu` 300 (a Select's list) · `--z-toast` 400 ·
`--z-tooltip` 500. A tooltip sits over a Modal, a menu and a toast. An app's own layer, such as a
detail panel, stays under 200.

Motion: `--dur-fast` .12s · `--dur` .15s · `--dur-slow` .18s · `--dur-hint` .2s, all `--ease`
`ease`. Hover appears at once. It fades out in `--dur` on buttons and cards, and goes at once on
rows and nav items. A Button with `keyHint` is the one exception (2.5, SB-037): its key fades in
and its label brightens in `--dur-hint`, both ways. Menus and popovers open with no animation.
Under `prefers-reduced-motion` every transition is instant.

Icons (DD-042). Bob adds no token for them: the sizes and the line are fixed in Icon, and the
colour is `currentColor`.

| Use | Size | Line | Colour |
| --- | --- | --- | --- |
| Button, IconButton, fields (Icon `sm`) | 14px | stroke 2 on Lucide's 24px grid | the label's colour |
| NavRow (Icon `md`) | 16px, 6px from the label | stroke 2 | the label's colour; the active row keeps the outline |
| StatusDot shapes | 14px on a 14px grid | a 1.5px ring of radius 6, a pie of radius 4 | `--text-muted`; done `--text-accent`; live `--bg-green` |

Each status shape colour is 3:1 or more on every surface level, its hover fill and the selection
tint, at full opacity (WCAG 1.4.11, `test/tokens.test.ts`). On a done row the mark fades to 50%
with the row (DD-039), and the `live` shape dips under 3:1 at the low point of its pulse, as the
2.1 live dot does; reduced motion stops the pulse. The lowest: `--text-muted` 3.6:1 (on the floating
hover fill), `--text-accent` 3.4:1, `--bg-green` 5.0:1.

## Base styles and focus: `tokens/base.css`

Carries the reset, `body` defaults, the link and scrollbar styling, the one focus style and
reduced motion. On keyboard focus (`:focus-visible`) every control gets a `--focus-ring-width`
(1px) ring in `--outline-focus`, `--focus-ring-offset` (2px) outside it. A field (Input,
Textarea, SearchInput, the Select trigger) draws the ring on its border instead, offset -1px, so it
shows one line (DD-041). A field with an error (`aria-invalid="true"`) keeps the ring 2px outside,
so its red border still shows. SegToggle draws it inside, because it clips. Under `prefers-reduced-motion: reduce`, every transition takes 0s.

## Animations: `tailwind/theme.css`

Six Tailwind theme keys, each with its keyframe. A Tailwind app writes the class; a build writes
the keyframe only when something uses it. Bob's components run them only under `motion-safe`
(the user has not asked for reduced motion).

| Theme key | Class | Value | Used by |
| --- | --- | --- | --- |
| `--animate-live` | `animate-live` | `live-pulse` 1.8s ease-in-out, infinite | `StatusDot state="live"` |
| `--animate-toast-in` | `animate-toast-in` | `toast-in` 0.18s ease | `Toast` |
| `--animate-card-in` | `animate-card-in` | `card-in` 0.18s ease | Staggered card entry (not used by Bob) |
| `--animate-slide-in` | `animate-slide-in` | `slide-in` 0.18s ease: 8px and a fade | The detail panel opening (not used by Bob) |
| `--animate-slide-out` | `animate-slide-out` | `slide-out` 0.12s ease, forwards | The detail panel closing (not used by Bob) |
| `--animate-modal-in` | `animate-modal-in` | `modal-in` 0.15s ease: from 98% scale | Quick open (not used by Bob) |

Modal fades in over 150ms from 98% scale with a transition, so it needs no keyframe. The start
values come from Base UI's `data-starting-style` and from CSS `@starting-style`, so the box fades
also when an app mounts the Modal already open (DD-041).

`live-pulse` was named `pulse` up to 0.3.0. It is not named `pulse` any more, so it does not
replace Tailwind's own `animate-pulse` keyframe in an app. Storybook's Foundations / Animations / Live dot
story shows it next to Tailwind's `animate-pulse` and `animate-ping`.

## Fonts: `tokens/fonts.css`

Schibsted Grotesk and JetBrains Mono load from the Google Fonts CDN, each as its variable weight
range, 400 to 700. Any weight in the range renders, so 450 is a real weight, not 400. No font
binaries ship with the package. If the app must work offline, self-host and replace this file:
the `--sans` / `--mono` tokens are the only thing components depend on.
