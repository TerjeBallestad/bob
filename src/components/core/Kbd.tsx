import React from 'react';

export type KbdSize = 'sm' | 'md';

// md is a class of its own (core.css says why).
const SIZE_CLASS: Record<KbdSize, string> = { sm: 'kbd', md: 'kbd-md' };

export interface KbdProps {
  /** The key or chord, as on a Mac keyboard: `⌘`, `⌘K`, `Esc`. On Windows and Linux Bob shows
   *  `⌘` as Ctrl (2.4): `⌘` alone reads `Ctrl`, `⌘K` reads `Ctrl+K`. */
  children?: React.ReactNode;
  /** `sm` 11px (the default), inline in text and in a search button. `md` 12px at weight 500,
   *  18px high, for one key in a Tooltip or a menu row (2.3). */
  size?: KbdSize;
  style?: React.CSSProperties;
}

// The platform, read when a Kbd renders, never at import, so server rendering works. The server
// and the first render of a hydrated page say Mac (the server snapshot), as the keys are
// written; React then renders again with the browser's own answer.
const isMac = () => {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform || nav.platform || nav.userAgent);
};
const subscribe = () => () => {};
const onServer = () => true;

/** `⌘` as the platform names it: Ctrl off a Mac. */
function forPlatform(children: React.ReactNode, mac: boolean): React.ReactNode {
  if (mac || typeof children !== 'string' || !children.includes('⌘')) return children;
  return children === '⌘' ? 'Ctrl' : children.replace(/⌘/g, 'Ctrl+');
}

export function Kbd({ children, size = 'sm', style }: KbdProps) {
  const mac = React.useSyncExternalStore(subscribe, isMac, onServer);
  return (
    <kbd className={SIZE_CLASS[size]} style={style}>
      {forPlatform(children, mac)}
    </kbd>
  );
}
