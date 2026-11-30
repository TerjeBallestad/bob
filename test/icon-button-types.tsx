// Type checks of IconButton (npm run typecheck). Each @ts-expect-error must fail to compile; if
// Bob's types let the line through, tsc reports an unused directive.
import { IconButton } from '@terjeballestad/bob';

export const named = <IconButton aria-label="More actions">⋯</IconButton>;
export const xs = <IconButton aria-label="Close" size="xs" onClick={() => {}}>×</IconButton>;
// @ts-expect-error an icon button shows no text, so it needs an aria-label.
export const unnamed = <IconButton>⋯</IconButton>;
// @ts-expect-error IconButton is 24 or 28px: xs or sm.
export const md = <IconButton aria-label="More" size="md">⋯</IconButton>;
