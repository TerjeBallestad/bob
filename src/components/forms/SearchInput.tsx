import React from 'react';

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** When set, renders a click-to-open button showing this key hint (e.g. "⌘K") instead of a live input. */
  kbd?: React.ReactNode;
  /** Widens 150 → 210px on focus (the topbar-search pattern). */
  expandOnFocus?: boolean;
}

export function SearchInput({ kbd, expandOnFocus = false, className, ...rest }: SearchInputProps) {
  if (kbd) {
    // The kbd variant is a button, not an input — rest carries the shared placeholder/onClick props.
    const buttonRest = rest as unknown as React.ButtonHTMLAttributes<HTMLButtonElement>;
    return (
      <button type="button" className={['search-kbd', className].filter(Boolean).join(' ')} {...buttonRest}>
        <span>{rest.placeholder || 'Search'}</span>
        <kbd className="search-kbd-hint">{kbd}</kbd>
      </button>
    );
  }

  // The field sits in a box with the search glyph (DD-041). className, style and every other prop
  // stay on the <input>, as before 2.1.
  return (
    <span className="search-field">
      <SearchGlyph />
      <input
        type="search"
        className={['search', expandOnFocus && 'search-expand', className].filter(Boolean).join(' ')}
        {...rest}
      />
    </span>
  );
}

// A placeholder glyph until the icon set pass (SB-028) picks a set.
function SearchGlyph() {
  return (
    <svg className="search-icon" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5 14 14" />
    </svg>
  );
}
