import React from 'react';
import { renderIcon, type IconInput } from './Icon';
import { useAriaKeys, usePlatformKey } from './Kbd';

/** `accent` is deprecated since 2.1: it renders as `primary` (DD-041), and 3.0 removes it. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent' | 'danger' | 'danger-ghost' | 'danger-tint' | 'text';
export type ButtonSize = 'xs' | 'sm' | 'md';

// Whole class names, so Tailwind finds them when it scans this file.
const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  // Deprecated (DD-041): btn-accent now looks the same as btn-primary. 3.0 removes `accent`.
  accent: 'btn-accent',
  danger: 'btn-danger',
  'danger-ghost': 'btn-danger-ghost',
  'danger-tint': 'btn-danger-tint',
  text: 'btn-text',
};
const SIZE_CLASS: Record<ButtonSize, string> = { xs: 'btn-xs', sm: 'btn-sm', md: 'btn-md' };

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** `text` reads as text: no border, fill or padding; it takes its font and colour from its parent or `className`.
   *  `accent` is deprecated since 2.1 and renders as `primary`; 3.0 removes it (DD-041). */
  variant?: ButtonVariant;
  /** Height, font size and padding: `xs` 24px (for a button inside a dense row), `sm` 28px, `md` 32px. `text` has none, so it ignores `size`. */
  size?: ButtonSize;
  /** A 14px icon before the label, 6px from it (DD-041, DD-042). Pass the app's icon component
   *  (`icon={Plus}` from lucide-react), which Bob draws through Icon, or an `<svg>`, which Bob
   *  sizes to 14px. Bob hides it from screen readers, so the label names the button. */
  icon?: IconInput;
  /** The key that runs this action, such as `"A"` (2.5). Under the pointer and on keyboard focus
   *  the button shows " · A" after its label: the label brightens and the key fades in, both in
   *  200ms (SB-037). It keeps its space at rest, so nothing moves. Only for the one main action
   *  on a screen. Bob shows the key and sets `aria-keyshortcuts`; the app binds the key. */
  keyHint?: string;
}

// It takes a ref to its <button> (2.3), so it can be a Tooltip's trigger.
export const Button = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, keyHint, className, children, type, ...rest },
  ref,
) {
  const text = variant === 'text';
  const cls = ['btn', !text && SIZE_CLASS[size], VARIANT_CLASS[variant], keyHint && 'btn-keyed', className].filter(Boolean).join(' ');
  const key = usePlatformKey(keyHint);
  const ariaKeys = useAriaKeys(keyHint);
  // A Button never submits a form unless the app says type="submit" (1.2). The native default,
  // submit, made every Cancel in a form send it.
  return (
    <button ref={ref} className={cls} type={type ?? 'button'} aria-keyshortcuts={ariaKeys} {...rest}>
      {icon && (
        <span className="btn-icon" aria-hidden="true">
          {renderIcon(icon, 'sm')}
        </span>
      )}
      {children}
      {/* The key is in aria-keyshortcuts, so the hint is hidden from screen readers. */}
      {keyHint && (
        <span className="btn-key-hint" aria-hidden="true">
          · <kbd className="btn-key-hint-key">{key}</kbd>
        </span>
      )}
    </button>
  );
});
