# Bob

A design system and component library for productivity tools: `@terjeballestad/bob` on npm,
Storybook at https://bob.godstemning.dev. The work is planned on the pm board: PLAN-002 in project SPRINT-002,
decisions DD-007 to DD-009 (`pm plan PLAN-002`, `pm get DD-008`). Bob 2.0 follows DD-039 (the look)
and DD-040 (what Bob owns). `pm` works here through
.pm.json, which names the pm-board-cli board on the pm server.

## Checks before you push

```sh
npm test                    # builds dist/, then the export and render tests on the built package
npm run typecheck
scripts/consumer-check.sh   # the packed package, type-checked in an npm workspace
npm run build-storybook && npm run test:visual:docker   # one screenshot per story, in Docker
```

`test:visual:docker` also runs axe on every story (WCAG 2.2 AA, visual/a11y.visual.ts), the
keyboard checks (visual/keyboard.visual.ts) and the reduced-motion checks. A contrast failure
that is not in visual/axe.ts fails it. The tests serve the webfonts from visual/fonts/, not
from Google. State stories (hover, focus, disabled, error) live in stories/<group>/States.stories.tsx.

The screenshot baselines come from the Playwright Linux image, never from macOS. Colima must run
(`colima start`). A change that looks different on purpose: take new baselines for the stories it
changes, look at each new image, and commit them with the change.

```sh
npm run build-storybook && npm run test:visual:docker -- --update-snapshots -g "<story id>"
```

A new story needs a baseline. Keep a story small enough to fit the 800x600 screenshot, or split it.

## Rules

- Bob owns general parts: a row, a card, a nav item, a section label, controls, forms and
  feedback. A part goes into Bob when it is general, even if only one app uses it today. A
  component that carries one app's domain (a ticket kind, a stage, a priority in its props) lives
  in that app, built from Bob's parts and classes. The app does not copy Bob's tokens or styles
  (DD-040, which narrows PLAN-002's rule; DD-009).
- Semver. A new optional prop is a minor version. A changed or removed prop or token is a major one.
- Every release gets a CHANGELOG.md entry.
- Consumers pin an exact version (Makron, pm-board and Time Turtle), so a release reaches them only when
  they bump it. Time Turtle is Terje's course project: change it only in a PR that he merges.

## Findings and questions (DD-043)

When you notice something outside your task (a bug, a flaky test, an idea, a loose end, a doubt
about a decision), run `pm capture "<what you saw, where, and why it matters>"` and go on with your
task. Do not file issues, and do not choose a type, title, priority or labels: triage does that at
daily planning. Write one finding per capture, in plain words, with the file, route or screen, and
the commit when you have them. Capture what you chose not to fix, too. Set PM_TASK and PM_PLAN to
the task you work on, or pass --task, so the capture carries it. Use `pm ask <id> "<question>"`
only when you cannot go on without Terje: a choice between options that changes what gets built,
a rule that is not written down, or access you lack. Ask on the record you work on, say what you
do meanwhile, then go on with other work or stop. `pm get <id>` shows the answer when it comes. Do
not ask what the code, the board or a DD already answers.

## Release

Bump `version` in package.json, add the CHANGELOG entry, commit, push, then push a tag
`v<version>`. GitHub Actions publishes to npm with trusted publishing (no OTP) and builds
`ghcr.io/terjeballestad/bob-storybook:<version>`. To show it on bob.godstemning.dev, set that tag
in ~/dev/homelab `k8s/bob/deployment.yaml` and push homelab.
