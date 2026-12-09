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
  /** A closed record: the row shows the done shape in the accent before the id, unless `status`
   *  sets another, and fades to 50% (DD-042). The title has no strike line since 2.2. */
  done?: boolean;
  /** Marks the row as the selected one, such as the record open in the detail panel: the 18%
   *  selection tint, and `aria-current`. */
  selected?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

// It takes a ref to its <div> and passes other props on to it (2.4), so it can be a Tooltip's
// trigger, as Button is. A row with onClick is the control; a row without one shows a Tooltip on
// hover only, as it takes no focus.
export const ListRow = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ListRowProps>(function ListRow(
  { status, id, title, meta, age, done = false, selected = false, onClick, className, onKeyDown, ...rest },
  ref,
) {
  const cls = ['list-row', done && 'list-row-done', selected && 'list-row-selected', className].filter(Boolean).join(' ');
  const control = clickable(onClick);
  // The done mark says done in text too, for a screen reader: fading alone does not (DD-041).
  // Only undefined takes the default: null and false say "no status".
  const mark = status === undefined ? (done ? <StatusDot shape="done" label="Done" /> : null) : status;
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
      {mark != null && mark !== false && <span className="list-row-status">{mark}</span>}
      <span className="list-row-id">
        {id}
      </span>
      <span className="list-row-title">{title}</span>
      {meta && <span className="list-row-meta">{meta}</span>}
      {age && <span className="list-row-age">{age}</span>}
    </div>
  );
});
