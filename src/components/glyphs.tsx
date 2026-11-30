import React from 'react';

// Bob's own glyphs: the Select chevrons and check, and the × of Modal and Toast. The paths are
// Lucide's (lucide-react 1.84.0: chevron-down, chevron-up, check, x), on its 24px grid with
// stroke 2, so they match the icons an app passes in (DD-042). Lucide is ISC. These four, and
// SearchInput's search glyph in forms.css, come from Feather (MIT): LICENSE-lucide.txt in the
// package holds both notices.
const PATHS = {
  'chevron-down': ['m6 9 6 6 6-6'],
  'chevron-up': ['m18 15-6-6-6 6'],
  check: ['M20 6 9 17l-5-5'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
} as const;

export function Glyph({ name, size = 14 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
