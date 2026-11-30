import React from 'react';
import { renderIcon, type IconInput } from '../core/Icon';

export interface NavRowProps {
  label?: React.ReactNode;
  count?: number | null;
  active?: boolean;
  dot?: React.ReactNode;
  /** A 16px icon before the label, 6px from it (DD-042). Pass the app's icon component
   *  (`icon={Inbox}` from lucide-react), which Bob draws through Icon, or an `<svg>`. It takes the
   *  label's colour. The active row keeps the outline icon; its selection tint marks it. */
  icon?: IconInput;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function NavRow({ label, count, active = false, dot, icon, onClick, style }: NavRowProps) {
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
        <span className="nav-row-icon" aria-hidden="true">
          {renderIcon(icon, 'md')}
        </span>
      )}
      <span className="nav-row-label">{label}</span>
      {count != null && <span className="nav-row-count">{count}</span>}
    </button>
  );
}
