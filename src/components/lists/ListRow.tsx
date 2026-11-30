import React from 'react';
import { clickable } from '../clickable';

export interface ListRowProps {
  id?: React.ReactNode;
  title?: React.ReactNode;
  meta?: React.ReactNode;
  age?: React.ReactNode;
  /** A closed record: the row fades to 50% and the title is struck through. */
  done?: boolean;
  /** Marks the row as the selected one, such as the record open in the detail panel: the 18%
   *  selection tint, and `aria-current`. */
  selected?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function ListRow({
  id,
  title,
  meta,
  age,
  done = false,
  selected = false,
  onClick,
  style,
}: ListRowProps) {
  const cls = ['list-row', done && 'list-row-done', selected && 'list-row-selected'].filter(Boolean).join(' ');
  return (
    <div {...clickable(onClick)} aria-current={selected || undefined} className={cls} style={style}>
      <span className="list-row-id">
        {id}
      </span>
      <span className={done ? 'list-row-title list-row-title-done' : 'list-row-title'}>{title}</span>
      {meta && <span className="list-row-meta">{meta}</span>}
      {age && <span className="list-row-age">{age}</span>}
    </div>
  );
}
