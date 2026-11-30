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

  // The search glyph is a background image on .search (DD-041), so className and style lay out the
  // <input> itself.
  return (
    <input
      type="search"
      className={['search', expandOnFocus && 'search-expand', className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
