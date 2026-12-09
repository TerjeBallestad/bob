import React from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { mergeProps } from '@base-ui/react/merge-props';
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
  /** Called when it would open or close. With `open`, Escape calls it with false and goes no
   *  further, as for a tooltip Bob holds. */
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
  const change = React.useRef(onOpenChange);
  change.current = onOpenChange;
  // Bob can close it: it holds the state, or the app does and listens with onOpenChange. A
  // tooltip forced open with `open` alone stays open, and leaves Escape alone.
  const closable = open === undefined || onOpenChange != null;

  // Escape closes the tooltip and nothing else (SB-042). Base UI's Tooltip and Dialog each listen
  // for Escape on the document, so in a Modal one Escape closed both and lost the draft. While the
  // tooltip shows, Bob takes Escape first, on the window in the capture phase, and stops it there.
  // A second Escape reaches the Modal.
  React.useEffect(() => {
    if (!isOpen || !closable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      e.stopPropagation();
      setShown(false);
      change.current?.(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isOpen, closable]);

  // The control's own props, as the app wrote them. Base UI's Trigger adds its handlers, its ref
  // and an id. Bob passes them on with two changes (SB-042 review):
  // - No onClick on a child that has none. Bob's rows and cards read onClick as "this is a
  //   control" (role="button", tabindex), so a passive ListRow became a fake button. A press
  //   still cancels a pending open, through onPointerDown.
  // - The trigger id goes on the DOM element, not into the `id` prop: ListRow's `id` is its text.
  //   A child with its own id keeps it, as before.
  const childProps = child.props as { onClick?: unknown; id?: unknown };
  // One ref callback for the life of the tooltip, so React does not detach and attach the
  // element on each render. It reads the current refs and id from `latest`.
  const latest = React.useRef<{ triggerRef?: React.Ref<HTMLElement>; childRef?: React.Ref<HTMLElement>; triggerId?: string; el?: HTMLElement | null }>({});
  latest.current.childRef = childRefOf(child);
  const attach = React.useCallback((el: HTMLElement | null) => {
    const { triggerRef, childRef, triggerId } = latest.current;
    latest.current.el = el;
    if (el && triggerId && !el.id) el.id = triggerId;
    setRef(triggerRef, el);
    setRef(childRef, el);
  }, []);
  // A child may take focus on an element inside it, not on itself: a ListRow with check or
  // actions (2.5) puts the focus handlers and aria-describedby on its list-row-main and keeps the
  // trigger (and the tooltip's position) on the whole row. Base UI keeps the tooltip open while
  // focus stays inside the trigger, so Tab from the row's button to an action in the row left it
  // open (SB-040 review). When focus leaves the element that took it, Bob closes the tooltip. A
  // child that takes focus on itself (Button, IconButton, NavRow, a native element) never gets
  // here: Base UI's blur handles it, as in 2.4.
  const onInnerBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!isOpen || !closable || e.currentTarget === latest.current.el) return;
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
    setShown(false);
    change.current?.(false);
  };
  const renderTrigger = (props: React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }) => {
    const { id: triggerId, ref: triggerRef, onClick, ...trigger } = props;
    const merged = mergeProps<'div'>(
      childProps.onClick ? { ...trigger, onClick } : trigger,
      child.props as React.HTMLAttributes<HTMLElement>,
      { 'aria-describedby': describedBy, onBlur: onInnerBlur },
    ) as Record<string, unknown>;
    latest.current.triggerRef = triggerRef;
    latest.current.triggerId = triggerId;
    merged.ref = attach;
    return React.cloneElement(child, merged);
  };

  return (
    // Bob holds the open state, so its Escape handler can close it.
    <TooltipPrimitive.Root
      open={isOpen}
      onOpenChange={(next) => {
        setShown(next);
        onOpenChange?.(next);
      }}
      disableHoverablePopup
    >
      <TooltipPrimitive.Trigger
        render={renderTrigger}
        delay={ms}
        closeDelay={0}
      />
      <TooltipPrimitive.Portal>
        {/* tooltip-positioner lifts it over a Modal, a menu and a toast (--z-tooltip). */}
        <TooltipPrimitive.Positioner className="tooltip-positioner" side={placement} sideOffset={OFFSET}>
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

// The child's own ref: a prop since React 19, a field of the element before.
function childRefOf(child: React.ReactElement): React.Ref<HTMLElement> | undefined {
  return Number(React.version.split('.')[0]) >= 19
    ? (child.props as { ref?: React.Ref<HTMLElement> }).ref
    : (child as unknown as { ref?: React.Ref<HTMLElement> }).ref;
}

function setRef(ref: React.Ref<HTMLElement> | undefined, el: HTMLElement | null) {
  if (typeof ref === 'function') ref(el);
  else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
}
