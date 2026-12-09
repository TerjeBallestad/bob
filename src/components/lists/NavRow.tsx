import React from 'react';
import { renderIcon, type IconInput } from '../core/Icon';

export interface NavRowProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'children'> {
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

// It takes a ref to its <button>, and passes other props (aria-*, data-*, handlers) on to it
// (2.4), so it can be a Tooltip's trigger, as Button is.
export const NavRow = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, NavRowProps>(function NavRow(
  { label, count, active = false, dot, icon, onClick, className, type, ...rest },
  ref,
) {
  const cls = ['nav-row', active && 'nav-row-active', className].filter(Boolean).join(' ');
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      aria-current={active ? 'page' : undefined}
      {...rest}
      onClick={onClick}
      className={cls}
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
});
