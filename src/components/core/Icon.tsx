import React from 'react';

/** Bob's icon sizes (DD-042): `sm` 14px in buttons, IconButton and fields, `md` 16px in nav rows. */
export type IconSize = 'sm' | 'md';

/** How an icon fills its closed shapes (DD-042): `solid` in its colour, `tint` at 30% of it, so
 *  lines inside a shape still show, `none` an outline. The level is in CSS (icon-fill-*). */
export type IconFill = 'solid' | 'tint' | 'none';

// Whole class names, so Tailwind finds them when it scans this file.
const FILL_CLASS: Record<IconFill, string> = { solid: 'icon-fill-solid', tint: 'icon-fill-tint', none: '' };

/** The pixel size of each Icon size. */
export const ICON_SIZE: Record<IconSize, number> = { sm: 14, md: 16 };

/** The props Bob passes to an app's icon component: Lucide's props (lucide-react), which every
 *  `<svg>` component that spreads its other props onto the `<svg>` also takes. */
export interface IconSourceProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number | string;
  className?: string;
}

/** An app's icon component, such as a lucide-react icon: `import { Inbox } from 'lucide-react'`.
 *  Bob does not ship an icon set (DD-042); the app imports the icons it uses. */
export type IconComponent = React.ComponentType<IconSourceProps>;

export interface IconProps {
  /** The app's icon component: `icon={Inbox}` with `import { Inbox } from 'lucide-react'`. */
  icon: IconComponent;
  /** `sm` 14px (the default), for buttons, IconButton and fields; `md` 16px, for nav rows. */
  size?: IconSize;
  /** A name for an icon that means something on its own. With a label the icon is an image
   *  with that name; without one it is hidden from screen readers, and the text next to it
   *  names the control. */
  label?: string;
  /** Fills the icon's closed shapes: `solid` in its colour, `tint` at 30%, `none` (the default)
   *  an outline. Lucide draws lines, so only closed shapes fill: an open path such as Activity's
   *  pulse or ChartColumn's axis fills into slivers, and takes `none`. */
  fill?: IconFill;
  /** Goes on the `<svg>`, after Bob's class: `className="text-accent"`. */
  className?: string;
  style?: React.CSSProperties;
}

/** An app's icon at Bob's size and line: stroke 2, Lucide's default, in the colour of the text
 *  around it (currentColor), as Linear's icons take the colour of their label (DD-042). */
export function Icon({ icon: Source, size = 'sm', label, fill = 'none', className, style }: IconProps) {
  const px = ICON_SIZE[size];
  const cls = ['icon', FILL_CLASS[fill], className].filter(Boolean).join(' ');
  return (
    <Source
      size={px}
      width={px}
      height={px}
      strokeWidth={2}
      stroke="currentColor"
      fill="none"
      className={cls}
      style={style}
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}

/** An icon prop takes an app's icon component (`icon={Plus}`) or a node (`icon={<svg />}`), as
 *  in 2.1. A component is drawn by Icon at `size`; a node goes in as it is. */
export type IconInput = IconComponent | React.ReactNode;

// A component is a function or a React object type (forwardRef, memo: lucide-react's icons are
// forwardRef objects). An element, a string or a number is a node.
export function isIconComponent(x: unknown): x is IconComponent {
  if (typeof x === 'function') return true;
  return typeof x === 'object' && x !== null && !React.isValidElement(x) && '$$typeof' in x;
}

/** Renders an icon prop: a component through Icon at `size`, a node as it is. */
export function renderIcon(icon: IconInput, size: IconSize): React.ReactNode {
  return isIconComponent(icon) ? <Icon icon={icon} size={size} /> : (icon as React.ReactNode);
}
