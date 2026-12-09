import React from 'react';
import { renderIcon, type IconComponent } from './Icon';

export type IconButtonSize = 'xs' | 'sm';

const SIZE_CLASS: Record<IconButtonSize, string> = { xs: 'icon-btn-xs', sm: 'icon-btn-sm' };

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Required: the button shows only an icon, so this is its name ("Close", "More actions"). */
  'aria-label': string;
  /** A square: `xs` 24px (inside a dense row), `sm` 28px (toolbars, headers). */
  size?: IconButtonSize;
  /** The app's icon component (`icon={X}` from lucide-react), drawn by Icon at 14px (DD-042).
   *  Pass `icon` or `children`: with `icon` set, IconButton ignores `children`. */
  icon?: IconComponent;
  /** The icon as a node: an `<svg>`, sized to 14px, as in 2.1. */
  children?: React.ReactNode;
}

// A square ghost button that holds one 14px icon (DD-041), as Linear's and Notion's icon buttons.
// It is a Button underneath: btn and btn-ghost give it the hover fill, the focus ring and the
// disabled look. Like Button, it never submits a form unless the app says type="submit". It takes
// a ref to its <button> (2.3), so it can be a Tooltip's trigger.
export const IconButton = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { size = 'sm', icon, className, children, type, ...rest },
  ref,
) {
  const cls = ['btn btn-ghost icon-btn', SIZE_CLASS[size], className].filter(Boolean).join(' ');
  return (
    <button ref={ref} className={cls} type={type ?? 'button'} {...rest}>
      {icon ? renderIcon(icon, 'sm') : children}
    </button>
  );
});
