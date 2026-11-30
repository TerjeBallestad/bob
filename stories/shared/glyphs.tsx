// Placeholder glyphs for the stories: 16x16 line icons in the current colour. Bob has no icon set
// yet; the icon set pass (SB-028) picks one, and these go then.
const props = { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, 'aria-hidden': true };

export const PlusGlyph = () => (
  <svg {...props}>
    <path d="M8 3v10M3 8h10" />
  </svg>
);

export const MoreGlyph = () => (
  <svg {...props} fill="currentColor" stroke="none">
    <circle cx="3.5" cy="8" r="1.25" />
    <circle cx="8" cy="8" r="1.25" />
    <circle cx="12.5" cy="8" r="1.25" />
  </svg>
);

export const CloseGlyph = () => (
  <svg {...props}>
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
);

export const PlayGlyph = () => (
  <svg {...props}>
    <path d="M5 3.5v9l7-4.5z" strokeLinejoin="round" />
  </svg>
);
