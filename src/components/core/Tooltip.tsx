import React from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { Kbd } from './Kbd';

/** How long the pointer rests on the control before the tooltip shows (SB-037): `toolbar` 370ms,
 *  for a top bar or a toolbar; `rail` 1000ms, for an icon rail people pass over on the way to
 *  something else. A number is milliseconds. */
export type TooltipDelay = 'toolbar' | 'rail' | number;

/** The side of the control the tooltip prefers. With no room there it flips to the other side. */
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/** The delay presets, in milliseconds, measured on Sunsama (SB-037). */
export const TOOLTIP_DELAY: Record<'toolbar' | 'rail', number> = { toolbar: 370, rail: 1000 };

/** The gap between the control and the tooltip (SB-037). */
const OFFSET = 10;

export interface TooltipProps {
  /** The action, as a short label: "Search". A control with no key may say what it does in a
   *  short sentence instead: "Paste a link to a task, email or website". */
  label: React.ReactNode;
  /** The shortcut, one key per item, as printed on the keyboard: `['⌘', 'K']`. Each key is its own
   *  chip after " · ". */
  keys?: string[];
  /** `toolbar` 370ms (the default), `rail` 1000ms, or milliseconds. Keyboard focus shows it at once. */
  delay?: TooltipDelay;
  /** The side it prefers: `top` (the default), `bottom`, `left` or `right`. */
  placement?: TooltipPlacement;
  /** Holds it open or closed, for a story or a test. Leave it out and Bob opens it on hover and
   *  on keyboard focus. */
  open?: boolean;
  /** Called when it would open or close. */
  onOpenChange?: (open: boolean) => void;
  /** One focusable element: a Button, an IconButton or a native element. It must take a ref and
   *  pass its other props on to the DOM, as Bob's buttons do. */
  children: React.ReactElement;
}

// Built on Base UI's Tooltip, as Modal is on its Dialog (DD-034). Base UI places it in a portal,
// flips it to the side with room, opens it on hover with a mouse (not on a tap) and on keyboard
// focus (focus-visible, not on a click), and closes it on leave, blur, a click and Escape. It
// never takes focus. Bob adds the look, the delays, role="tooltip" and the aria-describedby link.
//
// No warm start: each control waits its full delay, even right after a neighbour's tooltip, as
// Sunsama does (SB-037). Base UI's Tooltip.Provider would make neighbours open at once; a
// TooltipGroup around it can add that later without a change here.
export function Tooltip({ label, keys, delay = 'toolbar', placement = 'top', open, onOpenChange, children }: TooltipProps) {
  const id = React.useId();
  const [shown, setShown] = React.useState(false);
  const isOpen = open ?? shown;
  const child = React.Children.only(children);
  const ms = typeof delay === 'number' ? delay : TOOLTIP_DELAY[delay];
  // The control is described by the tooltip while it shows, as Radix does. A description the
  // control already has stays first.
  const own = (child.props as { 'aria-describedby'?: string })['aria-describedby'];
  const describedBy = [own, isOpen ? id : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <TooltipPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setShown(next);
        onOpenChange?.(next);
      }}
      disableHoverablePopup
    >
      {/* The child's own props win over the Trigger's in Base UI's merge, so the link goes on
          the child itself. */}
      <TooltipPrimitive.Trigger
        render={React.cloneElement(child, { 'aria-describedby': describedBy } as React.HTMLAttributes<HTMLElement>)}
        delay={ms}
        closeDelay={0}
      />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={placement} sideOffset={OFFSET}>
          <TooltipPrimitive.Popup id={id} role="tooltip" className="tooltip">
            <span>{label}</span>
            {keys && keys.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tooltip-keys">
                  {keys.map((key, i) => (
                    <Kbd key={i} size="md">
                      {key}
                    </Kbd>
                  ))}
                </span>
              </>
            )}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
