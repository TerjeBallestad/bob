# Moving to Bob 2.0

Bob 2.0 is a major version. It puts DD-039's token rules into Bob: the design principles of the
TASK-035 design pass, with values Terje chose by eye on live pm-board. Tokens change value, some
tokens and classes are gone, and some have new names. It also applies DD-040: Bob owns general
parts, and a component that carries one app's domain lives in that app. So TicketCard leaves Bob,
and Bob gets a general Card. Makron and pm-board change together when they bump to 2.0.

What changes, in short:

1. **Surfaces.** Four levels (frame, panel, card, floating), each with one hover fill. The grey
   scale has 11 steps, not 26.
2. **Edges.** A card has no border: a soft shadow draws its edge. A floating surface has a 1px
   border a little lighter than itself and a three-layer shadow. Hover changes the fill, not the
   border.
3. **Type.** Whole pixels only: 11, 12, 13, 15, 18, 20 and 24px. UI text 13px, meta 12px. Meta is
   450, rows and buttons 500, titles 600, and nothing is 700. Labels are sentence case, with no
   letter spacing.
4. **Colour.** One accent, for the primary action, focus and selection. Ids, counts and kinds are
   grey in Bob's components.
5. **Shape, size and motion.** Radius 4px for rows and cards, 6px for buttons and inputs.
   Controls are 24, 28 or 32px. A 1px focus ring. Hover appears at once. Reduced motion makes
   every transition instant.
6. **Components (DD-040).** TicketCard is gone: an app builds its own from the new Card. ListRow
   loses `idColor`. The Board group in Storybook is now Lists.

Bump `@terjeballestad/bob` to `2.0.0`, then work through the sections below. The next section
lists what an app sees with no edit. Read it first.

## Changes with no code edit

An app sees these as soon as it bumps the version.

**Gone.** A class below no longer builds, and a `var()` of a token below no longer resolves: the
property falls back to its initial value (no colour, no shadow, 16px text).

| Gone in 2.0 | Use instead |
| --- | --- |
| `--gray-12` to `--gray-26`, and the classes on them (`bg-gray-20`, `text-gray-23`, ...) | The new steps or a role: the table under "The grey scale" |
| `--gray-1-a55` (`bg-gray-1-a55`) | `--black-a55`. The scrim role `--bg-scrim` points at it |
| `--black-a45`, `--indigo-6`, `--indigo-9-a12`, `--green-6`, `--orange-9-a30`, `--purple-9-a28`, `--red-9-a40`, and their classes | No replacement: nothing in Bob uses them |
| `--bg-nav-hover` (`bg-nav-hover`) | `--bg-app-hover` (`bg-app-hover`): the frame's hover fill |
| `--border-input-focus`, `--border-card-hover`, `--border-strong-hover` (`border-input-focus`, ...) | A hover fill: `bg-panel-hover`, `bg-card-hover`. Hover changes the fill, not the border |
| `--border-danger-subtle` (`border-danger-subtle`) | A hover fill: `bg-danger-tint` |
| `--border-accent-subtle`, `--border-green-subtle`, `--border-orange-subtle`, `--border-purple-subtle` | No replacement. Colour names a kind only as a small mark, which comes with SB-027 |
| `--glow-accent` | No replacement, for the same reason |
| `--shadow-toast`, `--shadow-popup`, `--shadow-modal`, `--shadow-overlay`, and `shadow-toast`, `shadow-popup`, `shadow-modal`, `shadow-overlay` | `--shadow-floating` (`shadow-floating`), with a `border-strong` border |
| `--fw-bold` | `--fw-semibold`. No text is 700 |
| `--ls-label`, `--ls-tag`, and `tracking-label` | No replacement. Labels and tags have no letter spacing |
| `text-doc`, `--fs-doc` | `text-display`, `--fs-24`. Deprecated since 1.2 |
| `TicketCard`, `TicketCardProps`, `TicketKind`, and the classes `ticket-card`, `ticket-card-head`, `-live`, `-id`, `-kind`, `-priority`, `-age`, `-title`, `-foot`, `-blocked`, `-track`, `-fill`, `-note`, `-count` | `Card` and Bob's classes, in the app: "Build a TicketCard from Card" below (DD-040) |
| ListRow's `idColor` prop | None: ids are grey (DD-039). TypeScript fails on the prop |

**Renamed.** The size tokens are named by their size now. The old names are gone:

| 1.4 token | 2.0 token |
| --- | --- |
| `--fs-micro` (9.5px) | `--fs-11` |
| `--fs-tiny` (10.5px), `--fs-caption` (11.5px) | `--fs-12` |
| `--fs-body` (12.5px), `--fs-base` (13px) | `--fs-13` |
| `--fs-prose` (13.5px), `--fs-title` (15px) | `--fs-15` |
| `--fs-headline` (18px) | `--fs-18` |
| `--fs-display` (21px) | `--fs-24` |

The text style classes keep their names. They change value (the type table below).

**New.** The component `Card` (`CardProps`), with the classes `card` and `card-action`. The
tokens `--bg-panel`, `--bg-floating`, `--bg-app-hover`, `--bg-panel-hover`,
`--bg-floating-hover`, `--bg-selected`, `--bg-fill-hover`, `--border-translucent`,
`--text-accent-strong`, `--ivory-1`, `--ivory-1-a8`, `--black-a12`, `--shadow-card`,
`--shadow-floating`, `--fw-book` (450), `--fs-20`, `--panel-inset`, `--column-w`, `--column-gap`,
`--row-h`, `--nav-h`, `--control-xs`, `--control-sm`, `--control-md`, `--space-2` to
`--space-32`, and the animations `animate-slide-out` and `animate-modal-in`. Each role makes its
class: `bg-panel`, `bg-selected`, `shadow-card`, ... New classes `surface-app`, `surface-panel`,
`surface-card` and `surface-floating` set a surface's background and the fills its controls read
(TOKENS.md, "A control on any surface").

`bg-panel` and `bg-panel-hover` are 2.0's panel level. In 0.x a token of that name was the card
colour; 1.0 removed it, and 2.0 gives the name its new meaning.

### The grey scale

The scale has 11 steps at hue 275, near-neutral. The step numbers now name other values, so a
`var(--gray-n)` in an app's code changes colour or stops resolving.

| 1.4 step | 1.4 value | 1.4 use | 2.0 |
| --- | --- | --- | --- |
| gray-1 | `#050609` | The scrim | `--black-a55` |
| gray-2 | `#0d0e12` | `--bg-sunken` | gray-1 `#0f0f12` |
| gray-3 | `#0f1014` | `--bg-app`, `--text-on-accent` | gray-1 `#0f0f12` |
| gray-4 | `#111218` | `--bg-rail` | gray-1 `#0f0f12` |
| gray-5 | `#121318` | `--bg-sidebar` | gray-1 `#0f0f12` |
| gray-6 | `#131419` | `--bg-overlay` | gray-2 `#18181a` |
| gray-7 | `#13141a` | `--bg-card-dim` | gray-2 `#18181a` |
| gray-8 | `#15161b` | `--bg-card` | gray-3 `#202123` |
| gray-9 | `#16171d` | `--bg-modal` | gray-4 `#28292b` |
| gray-10 | `#16181f` | `--bg-nav-hover` | gray-2 `#18181a` (`--bg-app-hover`) |
| gray-11 | `#191b21` | `--bg-input` | gray-2 `#18181a` |
| gray-12 | `#1b1d24` | `--bg-card-hover` | gray-4 `#28292b` |
| gray-13 | `#1d1f27` | `--bg-toast` | gray-4 `#28292b` |
| gray-14 | `#1f222b` | `--border-subtle` | `--ivory-1-a8`, a translucent hairline |
| gray-15 | `#22252f` | `--border-input`, `--bg-fill` | gray-5 `#343537` |
| gray-16 | `#262933` | `--border-strong`, the scrollbar | gray-6 `#3c3d40`; the scrollbar gray-5 |
| gray-17 | `#2b2f3d` | `--border-input-focus` | Gone: a hover fill |
| gray-18 | `#2e3342` | `--border-card-hover` | Gone: a hover fill |
| gray-19 | `#33374a` | The scrollbar under the pointer | gray-6 `#3c3d40` |
| gray-20 | `#333849` | `--border-strong-hover` | Gone: a hover fill |
| gray-21 | `#3b3e4d` | `--decoration-strike` | gray-6 `#3c3d40` |
| gray-22 | `#4a4e5e` | `--text-faint` | gray-7 `#4e4e51` |
| gray-23 | `#62667a` | `--text-muted` | gray-8 `#909193` |
| gray-24 | `#9b9fad` | `--text-secondary` | gray-9 `#9e9fa2` |
| gray-25 | `#c9cbd4` | `--text-reading` | gray-10 `#cacbce` |
| gray-26 | `#e6e7ec` | `--text-primary` | gray-11 `#e6e7ea` |

Use the role, not the step: `var(--text-muted)`, not `var(--gray-23)`.

A step from 1 to 11 still resolves in 2.0, so nothing fails, but it shows another colour.
`bg-gray-10` was a dark hover in 1.4. In 2.0 it is near-white. The app tables below list only
removed names. Find every step an app uses, and move each one to the role it means:

```sh
grep -rnE 'gray-[0-9]+' src --include='*.ts' --include='*.tsx' --include='*.css' --include='*.js'
```

### Roles that change value

Every role keeps its name unless the "Gone" table names it. These change value:

| Role | 1.4 | 2.0 |
| --- | --- | --- |
| `--bg-app`, `--bg-sidebar`, `--bg-rail` | `#0f1014`, `#121318`, `#111218` | `#0f0f12`, the frame |
| `--bg-sunken` | `#0d0e12` | `#0f0f12`, the frame |
| `--bg-overlay`, `--bg-card-dim`, `--bg-input` | `#131419`, `#13141a`, `#191b21` | `#18181a`, the panel |
| `--bg-card` | `#15161b` | `#202123`, the card level |
| `--bg-card-hover` | `#1b1d24` | `#28292b`, the floating level |
| `--bg-modal`, `--bg-toast` | `#16171d`, `#1d1f27` | `#28292b`, the floating level |
| `--bg-fill` | `#22252f` | `#343537` |
| `--bg-scrim` | `rgba(5,6,9,.55)` | `rgba(0,0,0,.55)` |
| `--border-subtle` | `#1f222b` | `rgba(255,255,243,.08)`: translucent, a little lighter than the level it sits on, so it reads on a card and in a floating surface too |
| `--border-input` | `#22252f` | `#343537`, L* 22 |
| `--border-strong` | `#262933` | `#3c3d40`: now the border of a floating surface |
| `--border-focus` | indigo 8 `#4c56c0` | indigo 9 `#7b83eb`, the one accent. Only the open Select trigger uses it: a focused field shows the focus ring and keeps its border |
| `--text-muted` | `#62667a`, 2.9 to 3.4:1 | `#909193`, AA on every surface it sits on |
| `--text-faint` | `#4a4e5e` | `#4e4e51`. For placeholders and disabled text only |
| `--text-secondary`, `--text-reading`, `--text-primary` | `#9b9fad`, `#c9cbd4`, `#e6e7ec` | `#9e9fa2`, `#cacbce`, `#e6e7ea` |
| `--text-on-accent` | `#0f1014` | `#0f0f12` |
| `--decoration-strike` | `#3b3e4d` | `#3c3d40` |

`--bg-card-hover` is the hover on a card. In 1.4 it was also the selected fill and the hover in a
menu. For those, 2.0 has `--bg-selected` and `--bg-floating-hover`. A row on the panel hovers to
`--bg-panel-hover`.

### Type

| Style | 1.4 | 2.0 |
| --- | --- | --- |
| `text-micro` | 9.5px, normal, .05em, 700 | 11px, normal, 500 |
| `text-tiny` | 10.5px, normal | 12px, normal, 450 |
| `text-id` | 10.5px, normal, 600 | 12px, normal, 450 |
| `text-label` | 10.5px, normal, .08em, 600 | 12px, normal, 500 |
| `text-caption` | 11.5px, normal | 12px, normal, 450 |
| `text-note` | 11.5px, 1.5 | 12px, 1.5, 450 |
| `text-figure` | 11.5px, normal, 600 | 12px, normal, 600 |
| `text-body` | 12.5px, normal | 13px, normal |
| `text-subhead` | 12.5px, normal, 600 | 13px, normal, 600 |
| `text-item` | 12.5px, normal, 500 | 13px, normal, 500 |
| `text-base` | 13px, normal | 13px, normal (no change) |
| `text-heading` | 13.5px, normal, -.01em, 700 | 13px, normal, 600 |
| `text-prose` | 13.5px, 1.65 | 15px, 1.6 (15/24) |
| `text-title` | 15px, 1.3, -.01em, 700 | 15px, 1.3, -.01em, 600 |
| `text-headline` | 18px, 1.3, -.01em, 700 | 18px, 1.3, -.01em, 600 |
| `text-display` | 21px, 1.3, -.01em, 700 | 24px, 1.3, -.01em, 600 |

- `text-tiny`, `text-id`, `text-caption` and `text-note` now set a weight, 450. A meta span in a
  bold parent is 450, not bold.
- The webfonts load their variable weight range, 400 to 700, so 450 renders as 450.
- `--lh-prose` is 1.6, not 1.65.

### Radius, size and motion

| Token or class | 1.4 | 2.0 |
| --- | --- | --- |
| `--radius`, `rounded`, `rounded-md` | 8px | 6px |
| `--radius-btn`, `rounded-btn` | 7px | 6px |
| `--radius-chip`, `rounded-chip` | 5px | 4px |
| `--topbar-h` | 48px | 44px |
| `--focus-ring-width` | 2px | 1px |
| `--dur-fast`, `--dur`, `--dur-slow` | .1s, .12s, .18s | .12s, .15s, .18s |
| `slide-in` (`animate-slide-in`) | 24px and a fade | 8px and a fade |

`rounded-xs`, `rounded-sm`, `rounded-kbd`, `rounded-lg` and `rounded-xl` keep their values. A card
or a row on `rounded-md` goes from 8px to 6px with no edit; DD-039 wants 4px, `rounded-sm`.

Under `prefers-reduced-motion: reduce`, Bob's base styles set every transition to 0s, with
`!important`, in the app's own elements too.

### Components

No prop changes. Each component looks different:

| Component | 2.0 |
| --- | --- |
| Button | 32px (`md`), 28px (`sm`), 24px (`xs`, was about 16px). Weight 500. Ghost, secondary and danger-ghost hover with a fill, not a border. Hover appears at once and fades out in 150ms. Secondary and ghost read the surface they sit on: secondary rests one level above it, ghost hovers to its hover fill. Inside Modal, Toast, a Card or a `surface-*` element that works with no edit; on an app's own panel or card, add `surface-panel` or `surface-card` |
| Chip | 12px, 450. Neutral sits on `--bg-fill`. Accent text is `--text-accent-strong`, danger text `--text-danger-soft`: both pass AA on a card |
| Kbd, mono Chip | 11px |
| Avatar | 11px text under 24px, 12px at 24px and over, at 600. The square radius is 6px |
| SegToggle | A pill, 28px. The pressed segment takes `--bg-selected`, and its weight stays 500 |
| Input, Select trigger, Textarea, SearchInput | 32px (SearchInput 28px), 13px text (SearchInput 12px), 12px side padding. Focus shows the 1px ring only; the border no longer turns indigo |
| SearchInput key hint | A filled button, one level above its surface. The hint text is `--text-secondary`: the meta grey fails AA on the fill |
| Select list | Radius 12, `--border-strong`, `--shadow-floating`. It opens with no animation. The selected item takes `--bg-selected`, the highlighted one `--bg-floating-hover` |
| FormRow label, Select group label | Sentence case, 12px, 500, no letter spacing |
| Modal | Radius 12, `--border-strong`, `--shadow-floating`, 24px padding. Fades in over 150ms from 98% scale. The × is a 24px button |
| Toast | Radius 12, `--border-strong`, `--shadow-floating`, 13px text. Its motion is as before |
| ListRow | 33px, no transition on hover. The id is grey, and `idColor` is gone. The age is 12px in `--text-muted`. A done row is at 50% opacity, and full opacity under the pointer |
| NavRow | 28px, 13px, 500. The active row takes `--bg-selected` and keeps its weight |
| SectionLabel | Sentence case, 12px, 500, `--text-muted`, no letter spacing. CSS no longer sets capitals: write the name in sentence case |
| Card (new) | The card surface (`--bg-card`, and the surface fills its controls read), 12px padding, `--shadow-card` for its edge, radius 4. With `onClick` it is a button that hovers to `--bg-card-hover` |
| TicketCard | Gone (DD-040). Build it in the app from Card |
| Focus ring | 1px, in the accent, 2px outside, on `:focus-visible` only |

## What an app changes

1. Replace each name in the "Gone" and "Renamed" tables.
2. Replace `var(--gray-n)` with a role.
3. Remove `uppercase` next to `text-label` and `text-micro`, and write the text in sentence case.
4. Move cards and rows from `rounded-md` and `rounded-lg` to `rounded-sm`. Keep `rounded-md` for
   buttons and inputs, and `rounded-xl` for floating surfaces.
5. Remove a border from a card. Give it `shadow-card` instead.
6. Put `surface-panel`, `surface-card` or `surface-floating` on the app's own panel, cards and
   popovers, so Bob's buttons in them lift and hover one level above them.
7. Move text off `text-faint`. It fails AA (2.3:1 at best), so it is for placeholders and disabled
   text only. Ages, times and hints take `text-muted`.
8. Drop kind colours on ids and labels (a `style={{ color }}` on an id or a kind word): ids and
   kinds are grey. ListRow's `idColor` is gone.
9. Build TicketCard in the app from Card (next section).
10. Build the layout DD-039 asks for. Bob 2.0 has the tokens, and the app owns the layout: the
   frame at `bg-app`, the content on a `bg-panel` panel inset `--panel-inset` (8px), radius 12,
   with no divider between sidebar and content. No rail that stays open. Kanban columns
   `--column-w` (272px) with a `--column-gap` (12px) gap. The detail panel floats inset 8px,
   radius 12, with a `border-translucent` 1px border; it slides in with `animate-slide-in` and out
   with `animate-slide-out`. Quick open fades in with `animate-modal-in`.

### Build a TicketCard from Card

DD-040 moves TicketCard to the app, with its kinds, priorities and their colours. This markup
gives the look Bob 2.0's TicketCard had. It uses only Bob's Card, parts, text styles and roles:

```tsx
import { Card, Chip, ProgressBar, StatusDot } from '@terjeballestad/bob';

<Card onClick={() => open(id)}>
  <div className="mb-1 flex items-baseline gap-2">
    {live && <StatusDot state="live" size={7} className="self-center" />}
    <span className="font-mono text-id text-muted">{id}</span>
    {kind && <span className="text-micro text-muted capitalize">{kind}</span>}
    {priority && (
      <span className={`text-micro capitalize ${priority === 'critical' ? 'text-danger-soft' : 'text-muted'}`}>
        {priority}
      </span>
    )}
    {age && <span className="ml-auto font-mono text-tiny text-muted">{age}</span>}
  </div>
  <div className="pm-card-title text-item text-primary">{title}</div>
  {(blocked || note || progress) && (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {blocked && <Chip mono tone="orange">{blocked}</Chip>}
      {note && <span className="text-caption text-muted">{note}</span>}
      {progress && (
        <>
          <ProgressBar value={progress.done} max={progress.total} width="auto" color="var(--bg-green)" style={{ flex: 1, minWidth: 40 }} label="Tasks done" />
          <span className="font-mono text-tiny text-secondary">{progress.done}/{progress.total}</span>
        </>
      )}
    </div>
  )}
</Card>
```

- A card title wraps, so the app gives it a line height of its own:
  `.pm-card-title { line-height: 1.45; }`. That was the one value TicketCard set past `text-item`.
- Bob 2.0's kind and priority words were 450; `text-micro` is 500. Either is fine by DD-039.
- `capitalize` writes a one-word kind in sentence case. It is not `uppercase`.
- The `emphasis` and kind colours stay out: colour names a kind only as a small mark, which
  SB-027 settles. The `label` of a record with no kind (map, plan) is the same grey `text-micro`.

### pm-board (client/src at 3c09e11, Bob 1.4.0)

Read from pm-board's main at 3c09e11 (`git show 3c09e11:client/src/...`).

| File | 1.4 | 2.0 |
| --- | --- | --- |
| `components/Frame.tsx:22`, `:23`, `views/Lists.tsx:127`, `views/Project.tsx:123` | `var(--gray-23)` | `var(--text-muted)` |
| `components/Frame.tsx:28`, `:54`, `:89`, `views/Lists.tsx:232` | `var(--gray-22)` | `var(--text-faint)` |
| `classes.ts:10` (`age`), `components/Frame.tsx:216` | ages and times in `text-faint` (fails AA) | `text-muted` |
| `components/Detail.tsx:50` | `border-l border-strong bg-sidebar shadow-overlay` | `surface-panel border border-translucent shadow-floating rounded-xl`, inset 8px (`--panel-inset`), with `animate-slide-in` and `animate-slide-out` |
| `components/QuickOpen.tsx:64` | `border-strong bg-modal shadow-modal` | `surface-floating border-strong shadow-floating` (and `motion-safe:animate-modal-in`) |
| `components/QuickOpen.tsx:81` | the selected row `bg-card-hover` | `bg-selected`: selection tints the fill |
| `classes.ts:30` | `text-micro uppercase` | `text-micro` |
| `components/Detail.tsx:268`, `:273`, `:275` | the frontier row tinted with the kind colour (`${c}0a`), its id and the `FRONTIER` label in it, uppercase | grey id and a sentence-case `text-micro text-muted` label; the kind colour only as a small mark (SB-027) |
| `views/Lists.tsx:26`, `views/Project.tsx:25`, `components/Frame.tsx:195` | `text-label … uppercase` | `text-label …` |
| `views/Lists.tsx:2`, `:65`, `:81`, `:96` | `TicketCard` from Bob, for items, designs (maps) and plans | pm-board's own TicketCard, from Card ("Build a TicketCard from Card"). Its kind, priority, label and progress props stay in pm-board |
| `views/Lists.tsx:83`-`85`, `:98`-`100` | `idColor`, `label={{ color }}` and `emphasis` with the design and plan colours | Gone with Bob's TicketCard: ids and labels are grey in pm-board's own |
| `views/Lists.tsx:168`, `:196`, `:219`, `:359` | ListRow `idColor` with `kindColor(kind)`, `DESIGN_COLOR` or `PLAN_COLOR` | Remove the prop: it is gone, and TypeScript fails on it |
| `views/Lists.tsx:159` | a kind word in `kindColor(kind)` | `text-id text-muted` |
| `views/Project.tsx:26` (`exec`) | `rounded-md border border-strong bg-card … hover:border-indigo-9` | `rounded-sm bg-card shadow-card hover:bg-card-hover`: hover changes the fill |
| `classes.ts:32` (`pcard`), `classes.ts:40` (`featured`) | `rounded-lg border border-subtle` | `surface-card rounded-sm shadow-card` |
| `classes.ts:48` (`hoverRow`), and the `rounded-md` rows and cards in `Detail.tsx:180`, `:306`, `Frame.tsx`, `QuickOpen.tsx:81` | `rounded-md` (8px) | `rounded-sm` (4px) |
| `components/Frame.tsx:47` | the sidebar's `border-r border-subtle` | No divider: the sidebar sits on the frame, the content on the inset panel |
| `components/Frame.tsx:192`, `app.css:24` | the rail: `aside` with `border-l border-subtle bg-rail`, and a grid column for `var(--rail-w)` | No rail that stays open (DD-039): activity opens as a panel or a view |
| `components/Frame.tsx:194` | the needs box in `border-orange-9/35 bg-orange-9/6` | moves with the rail |

`hover:bg-card-hover` on a row that sits on the panel goes to `#28292b` with no edit. A row on the
panel takes `hover:bg-panel-hover`.

### Makron (client/src on origin/main, Bob 1.4.0)

Read from the local `origin/main` ref of ~/dev/makron (5bb5a3b, `git show origin/main:client/...`),
not from its checkout, which is behind it.

| File | 1.4 | 2.0 |
| --- | --- | --- |
| `components/grid/TaskCell.tsx:131` | the task picker: `rounded-md border border-strong bg-overlay p-1 shadow-popup` | `surface-floating rounded-xl border border-strong shadow-floating`. The comment at `:129`-`130` names 1.x values and goes |
| `components/grid/TaskCell.tsx:19`, `:144`, `:165`, comment `:18` | picker option `rounded-md`, highlighted `bg-card-hover` | `rounded-sm`, highlighted `bg-floating-hover` |
| `components/views/ReviewView.tsx:239`, `components/views/WeekView.tsx:85` | `var(--gray-22)` | `var(--text-faint)` |
| `projectColor.ts:17` | `'var(--gray-23)': 'text-gray-23'` | `'var(--text-muted)': 'text-muted'` |
| `components/grid/TimeGrid.tsx:18`, `components/settings/section.ts:13`, `components/views/page.ts:25` | `text-label text-muted uppercase` | `text-label text-muted` |
| `components/views/ReviewView.tsx:208` | `text-body text-muted uppercase` (the month) | `text-body text-muted` |
| `components/views/ReviewView.tsx:282` | `text-tiny text-faint uppercase` (column heads) | `text-label text-muted`: faint fails AA on text |
| `app.css:27`, `components/Sidebar.tsx:113`, `:120`, `components/grid/BillCell.tsx:29`, `components/grid/EntryRow.tsx:57`, `:92`, `components/grid/NewRow.tsx:62`, `components/grid/TimeGrid.tsx:105`, `components/settings/section.ts:29`, `components/views/ProjectPage.tsx:76`, `components/views/ReviewView.tsx:18`, `:330`, `components/views/WeekView.tsx:119` | `text-faint` or `var(--text-faint)` on text, glyphs and hints | `text-muted`, unless it is a placeholder or disabled |
| `components/FirstRun.tsx:49` | `rounded-lg border border-strong bg-white/4 … hover:border-indigo-9` | `surface-card rounded-sm shadow-card hover:bg-card-hover` |
| `components/views/ReviewView.tsx:257`, `components/views/page.ts:20`, `components/settings/UsersSection.tsx:125` | `rounded-md border border-subtle` on a card or a table | `rounded-sm shadow-card` on a card. A table keeps its `border-subtle` lines, which now read on any level |
