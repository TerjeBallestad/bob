import React from 'react';
import { clickable } from '../clickable';

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> {
  children?: React.ReactNode;
  /** Makes the card a control: role button, Tab reaches it, Enter and Space click it, it hovers and
   *  shows the focus ring. With none, the card is a plain `<div>`. */
  onClick?: () => void;
  /** Goes on the card, after Bob's classes: `className="w-68"`. */
  className?: string;
  style?: React.CSSProperties;
}

// A general card (DD-040): the card surface, padding, DD-039's shadow edge and hover. An app
// builds its own cards (a ticket, a project) from it with Bob's text styles and parts.
// With onClick, Bob sets role and tabIndex. An app's own onKeyDown runs after Bob's.
export function Card({ children, onClick, className, onKeyDown, ...rest }: CardProps) {
  const cls = ['card', onClick && 'card-action', className].filter(Boolean).join(' ');
  const control = clickable(onClick);
  const keyDown =
    control.onKeyDown && onKeyDown
      ? (e: React.KeyboardEvent<HTMLDivElement>) => {
          control.onKeyDown!(e);
          onKeyDown(e);
        }
      : (control.onKeyDown ?? onKeyDown);
  return (
    <div {...rest} {...control} onKeyDown={keyDown} className={cls}>
      {children}
    </div>
  );
}
