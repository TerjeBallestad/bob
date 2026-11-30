import React from 'react';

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
}

export function Button({ variant = 'primary', size = 'md', className, children, type, ...rest }: ButtonProps) {
  const text = variant === 'text';
  const cls = ['btn', !text && SIZE_CLASS[size], VARIANT_CLASS[variant], className].filter(Boolean).join(' ');
  // A Button never submits a form unless the app says type="submit" (1.2). The native default,
  // submit, made every Cancel in a form send it.
  return (
    <button className={cls} type={type ?? 'button'} {...rest}>
      {children}
    </button>
  );
}
