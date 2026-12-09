import React from 'react';
import { clickable } from '../clickable';
import { StatusDot } from '../core/StatusDot';

/** Other props (aria-*, data-*, handlers) go on to the row's <div> (2.4). `id` and `title` are
 *  the row's own content, not the HTML attributes. */
export interface ListRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'title' | 'onClick' | 'children'> {
  /** A status before the id: a StatusDot shape, such as `<StatusDot shape="ring" progress={0.5} />`
   *  (DD-042). Left out (undefined), a done row shows the done shape. `null` or `false` shows no
   *  status, also on a done row. Pass it on every row of a list to keep the ids in line: the slot
   *  moves the id 22px right. */
  status?: React.ReactNode;
  id?: React.ReactNode;
  title?: React.ReactNode;
  meta?: React.ReactNode;
  age?: React.ReactNode;
  /** A control at the start of the row, before the status: a CheckButton (2.5). It sits outside
   *  the row's button, so Tab reaches it on its own, and a click on it does not run `onClick`. A
   *  done row with a check shows no done mark of its own: the checked CheckButton says done. */
  check?: React.ReactNode;
  /** Controls at the end of the row, such as IconButtons (2.5). They are hidden at rest and show
   *  under the pointer and on keyboard focus in the row, and they keep their space at rest, so
   *  nothing moves. Tab reaches each one after the row. A click on them does not run `onClick`. */
  actions?: React.ReactNode;
  /** A closed record: the row shows the done shape in the accent before the id, unless `status`
   *  sets another, and fades to 50% (DD-042). The title has no strike line since 2.2. */
  done?: boolean;
  /** Marks the row as the selected one, such as the record open in the detail panel: the 18%
   *  selection tint, and `aria-current`. */
  selected?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

// A click in the check or actions slot is the control's, not the row's.
const stop = (e: React.SyntheticEvent) => e.stopPropagation();

// It takes a ref to its <div> and passes other props on to it (2.4), so it can be a Tooltip's
// trigger, as Button is. A row with onClick is the control; a row without one shows a Tooltip on
// hover only, as it takes no focus.
//
// With `check` or `actions` (2.5) the row holds controls of its own. A button cannot hold other
// controls (axe's nested-interactive, and a screen reader reads a button as one name), so the
// row's content moves into list-row-main, which is the button, and the controls sit beside it.
// The outer <div> keeps the ref, the classes and a mouse click anywhere on the row.
export const ListRow = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ListRowProps>(function ListRow(
  { status, id, title, meta, age, check, actions, done = false, selected = false, onClick, className, onKeyDown, ...rest },
  ref,
) {
  const cls = ['list-row', done && 'list-row-done', selected && 'list-row-selected', className].filter(Boolean).join(' ');
  const control = clickable(onClick);
  // The done mark says done in text too, for a screen reader: fading alone does not (DD-041).
  // Only undefined takes the default: null and false say "no status".
  // A row with a check shows done in the check, so it takes no done mark of its own.
  const mark = status === undefined ? (done && check == null ? <StatusDot shape="done" label="Done" /> : null) : status;
  const content = (
    <>
      {mark != null && mark !== false && <span className="list-row-status">{mark}</span>}
      <span className="list-row-id">
        {id}
      </span>
      <span className="list-row-title">{title}</span>
      {meta && <span className="list-row-meta">{meta}</span>}
      {age && <span className="list-row-age">{age}</span>}
    </>
  );

  if (check == null && actions == null) {
    return (
      <div
        ref={ref}
        aria-current={selected || undefined}
        {...rest}
        {...control}
        // Both run: the app's or a Tooltip's (Escape), then Enter and Space.
        onKeyDown={(e) => {
          onKeyDown?.(e);
          control.onKeyDown?.(e);
        }}
        className={cls}
      >
        {content}
      </div>
    );
  }

  // The name, description and current state belong to the button, where focus lands.
  const { 'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-current': current, ...outer } = rest;
  const own = { 'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-current': current ?? (selected || undefined) };
  return (
    <div
      ref={ref}
      {...(onClick ? outer : { 'aria-current': selected || undefined, ...rest })}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cls}
    >
      {check != null && (
        <span className="list-row-check" onClick={stop}>
          {check}
        </span>
      )}
      <div
        className="list-row-main"
        {...(onClick ? own : {})}
        role={control.role}
        tabIndex={control.tabIndex}
        onKeyDown={control.onKeyDown}
      >
        {content}
      </div>
      {actions != null && (
        <span className="list-row-actions" onClick={stop}>
          {actions}
        </span>
      )}
    </div>
  );
});
