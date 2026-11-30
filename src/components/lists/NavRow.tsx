import React from 'react';
import { renderIcon, type IconFill, type IconInput } from '../core/Icon';

/** How the active row fills its icon when the app does not say: the 30% tint for now, until Terje
 *  rules on the solid active icon (DD-042). One line to change. */
export const NAV_ICON_FILL_DEFAULT: IconFill = 'tint';

// Whole class names, so Tailwind finds them when it scans this file.
const SLOT_CLASS: Record<IconFill, string> = {
  solid: 'nav-row-icon nav-row-icon-solid',
  tint: 'nav-row-icon nav-row-icon-tint',
  none: 'nav-row-icon',
};

export interface NavRowProps {
  label?: React.ReactNode;
  count?: number | null;
  active?: boolean;
  dot?: React.ReactNode;
  /** A 16px icon before the label, 6px from it (DD-042). Pass the app's icon component
   *  (`icon={Inbox}` from lucide-react), which Bob draws through Icon, or an `<svg>`. It takes the
   *  label's colour. */
  icon?: IconInput;
  /** How the active row fills its icon (DD-042): `solid` in the label's colour, `tint` at 30%
   *  (the default for now), `none` the outline. Bob cannot tell an open path from a closed one: pass
   *  `none` for an icon drawn with open lines, such as Activity or ChartColumn, which fill into
   *  slivers. A row at rest always shows the outline. */
  iconFill?: IconFill;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function NavRow({ label, count, active = false, dot, icon, iconFill = NAV_ICON_FILL_DEFAULT, onClick, style }: NavRowProps) {
  // The fill is a class on the slot, so it works on an <svg> node too; CSS fills only on the
  // active row (lists.css).
  const slot = SLOT_CLASS[iconFill];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={active ? 'nav-row nav-row-active' : 'nav-row'}
      style={style}
    >
      {dot}
      {icon != null && icon !== false && (
        <span className={slot} aria-hidden="true">
          {renderIcon(icon, 'md')}
        </span>
      )}
      <span className="nav-row-label">{label}</span>
      {count != null && <span className="nav-row-count">{count}</span>}
    </button>
  );
}
