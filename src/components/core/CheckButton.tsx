import React from 'react';
import { StatusDot } from './StatusDot';

export interface CheckButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'onChange'> {
  /** Required: what a click does, as the control shows no text ("Complete SB-042", "Mark done"). */
  'aria-label': string;
  /** Checked: the done shape in the accent (DD-042). Unchecked: an empty ring in the meta grey. */
  checked?: boolean;
  /** Called with the new value on a click, Enter or Space. */
  onCheckedChange?: (checked: boolean) => void;
}

// The ring and the check on the 14px grid of Bob's status shapes (StatusDot): a ring of radius 6
// with a 1.5px line, and Lucide's check at half size. The check shows only under the pointer.
const CHECK = 'M10 4.75 5.75 9 4 7.25';

// A check control, as Sunsama's (SB-037): an empty grey ring at rest that turns green, with a
// check, only under the pointer, at once. Checked, it is the done shape in the accent (DD-042).
// A 24px native <button>, role checkbox, so Tab, Enter and Space work and a screen reader reads
// "checkbox, checked". It takes a ref to its <button>, so it can be a Tooltip's trigger. In a
// ListRow it goes in `check`, outside the row's own button.
export const CheckButton = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, CheckButtonProps>(function CheckButton(
  { checked = false, onCheckedChange, onClick, className, type, ...rest },
  ref,
) {
  const cls = ['check-btn', className].filter(Boolean).join(' ');
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      role="checkbox"
      aria-checked={checked}
      className={cls}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onCheckedChange?.(!checked);
      }}
    >
      {checked ? (
        <StatusDot shape="done" />
      ) : (
        <svg viewBox="0 0 14 14" width="14" height="14" focusable="false" aria-hidden="true">
          <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path className="check-btn-mark" d={CHECK} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
});
