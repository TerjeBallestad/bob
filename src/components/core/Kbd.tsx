import React from 'react';

export type KbdSize = 'sm' | 'md';

// md is a class of its own (core.css says why).
const SIZE_CLASS: Record<KbdSize, string> = { sm: 'kbd', md: 'kbd-md' };

export interface KbdProps {
  children?: React.ReactNode;
  /** `sm` 11px (the default), inline in text and in a search button. `md` 12px at weight 500,
   *  18px high, for one key in a Tooltip or a menu row (2.3). */
  size?: KbdSize;
  style?: React.CSSProperties;
}

export function Kbd({ children, size = 'sm', style }: KbdProps) {
  return (
    <kbd className={SIZE_CLASS[size]} style={style}>
      {children}
    </kbd>
  );
}
