import React from 'react';
import { clickable } from './clickable';

export type TicketKind = 'research' | 'probe' | 'grill' | 'task' | 'gap';

export interface TicketCardProps {
  id?: React.ReactNode;
  kind?: TicketKind;
  title?: React.ReactNode;
  age?: React.ReactNode;
  priority?: string;
  blocked?: React.ReactNode;
  progress?: { done: number; total: number };
  live?: boolean;
  /** @deprecated Since 2.0 it changes nothing. A card has no border, and colour names a kind or a
   * state only, as a small mark; the kind marks wait for SB-027 (DD-039). */
  emphasis?: 'sdd' | 'plan';
  /** A type label in the head, for records that have no ticket kind, for example MAP or PLAN. */
  label?: {
    text: string;
    /** @deprecated The label is grey meta text (DD-039). A colour still applies, against the rule. */
    color?: string;
  };
  /** Small grey text in the foot, for example "3 comments" or "4 linked". */
  note?: React.ReactNode;
  /** @deprecated Ids are grey (DD-039): the default is `var(--text-muted)`. A colour still
   * applies, against the rule. */
  idColor?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function TicketCard({
  id,
  kind,
  title,
  age,
  priority,
  blocked,
  progress,
  live,
  label,
  note,
  idColor,
  onClick,
  style,
}: TicketCardProps) {
  // DD-039: the card's edge is its shadow (CSS), and its id, kind and priority are grey meta
  // text. Only urgent priority keeps a colour: it is a state that needs you.
  return (
    <div {...clickable(onClick)} className="ticket-card" style={style}>
      <div className="ticket-card-head">
        {live && <span className="ticket-card-live" />}
        <span className="ticket-card-id" style={idColor ? { color: idColor } : undefined}>
          {id}
        </span>
        {kind && <span className="ticket-card-kind">{kind}</span>}
        {!kind && label && (
          <span className="ticket-card-kind" style={label.color ? { color: label.color } : undefined}>
            {label.text}
          </span>
        )}
        {priority && (
          <span className="ticket-card-priority" style={priority === 'critical' ? { color: 'var(--text-danger-soft)' } : undefined}>
            {priority}
          </span>
        )}
        {age && <span className="ticket-card-age">{age}</span>}
      </div>
      <div className="ticket-card-title">{title}</div>
      {(blocked || note || progress) && (
        <div className="ticket-card-foot">
          {blocked && <span className="ticket-card-blocked">{blocked}</span>}
          {note && <span className="ticket-card-note">{note}</span>}
          {progress && (
            <>
              <span className="ticket-card-track">
                <span
                  className="ticket-card-fill"
                  style={{ width: Math.min(100, (progress.done / progress.total) * 100) + '%' }}
                />
              </span>
              <span className="ticket-card-count">
                {progress.done}/{progress.total}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
