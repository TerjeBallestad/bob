import React from 'react';

/** dashed = inbox/unset · outline = in progress · staged = staged · solid = done · live = pulsing agent */
export type StatusDotState = 'dashed' | 'outline' | 'staged' | 'live' | 'solid';

/** Bob's drawn status shapes (DD-042), as Linear's:
 *  - `dashed`: an empty dashed ring, for not started or a backlog.
 *  - `ring`: a ring with a pie inside that fills by `progress`, 0 to 1. At 0 it is an empty ring.
 *  - `done`: a filled disc with a cut-out check.
 *  - `canceled`: a filled disc with a cut-out x.
 *  - `live`: a ring with a full pie that pulses, for work going on now. */
export type StatusShape = 'dashed' | 'ring' | 'done' | 'canceled' | 'live';

export interface StatusDotProps {
  /** The 2.1 dot: a plain dot, ring or dashed ring drawn with CSS. `shape` draws Bob's status
   *  shapes instead, and wins when both are set. */
  state?: StatusDotState;
  /** A drawn status shape (DD-042). Its colour comes from the state: the meta grey, the accent
   *  for `done`, green for `live`. `color` overrides it. */
  shape?: StatusShape;
  /** How far the `ring` shape's pie is filled, 0 to 1. */
  progress?: number;
  color?: string;
  /** Diameter in px. A dot is 10 by default, a shape 14 (Linear's status size). */
  size?: number;
  square?: boolean;
  /** A name for screen readers, such as "Done" or "In progress, half done". With a label the
   *  dot or shape is an image with that name; without one it is hidden from screen readers, and
   *  the text next to it must say the state. */
  label?: string;
  /** Goes on the dot, after Bob's classes: `className="self-center"`. */
  className?: string;
  style?: React.CSSProperties;
}

export function StatusDot({
  state = 'solid',
  shape,
  progress = 0,
  color,
  size,
  square = false,
  label,
  className,
  style,
}: StatusDotProps) {
  const cls = (base: string) => (className ? `${base} ${className}` : base);
  if (shape) {
    const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
    return <StatusShapeSvg shape={shape} progress={progress} color={color} size={size ?? 14} className={cls} a11y={a11y} style={style} />;
  }
  const c = color ?? 'var(--bg-green)';
  // A dot with a label is an image with that name. Without one it stays as in 2.1.
  const a11yDot = label ? { role: 'img', 'aria-label': label } : {};
  // color/size/square are data-driven, so the visual props stay inline; layout and the live pulse
  // (animate-live, under motion-safe) are classes.
  const s: React.CSSProperties = {
    width: size ?? 10,
    height: size ?? 10,
    borderRadius: square ? 2 : '50%',
    ...style,
  };
  if (state === 'dashed') return <span {...a11yDot} className={cls('status-dot')} style={{ ...s, border: '1.5px dashed var(--text-muted)' }} />;
  if (state === 'outline') return <span {...a11yDot} className={cls('status-dot')} style={{ ...s, border: `1.5px solid ${c}` }} />;
  if (state === 'staged') {
    return (
      <span
        {...a11yDot}
        className={cls('status-dot')}
        style={{
          ...s,
          border: `1.5px solid ${c}`,
          background: c.startsWith('var') ? `color-mix(in srgb, ${c} 25%, transparent)` : c + '40',
        }}
      />
    );
  }
  if (state === 'live') {
    return <span {...a11yDot} className={cls('status-dot status-dot-live')} style={{ ...s, background: c, boxShadow: `0 0 6px ${c}` }} />;
  }
  return <span {...a11yDot} className={cls('status-dot')} style={{ ...s, background: c }} />;
}

// The shapes on a 14px grid, as Linear's status icons: a ring of radius 6 with a 1.5px line, a
// pie of radius 4 inside it, and a disc of radius 6.75 (the ring's outer edge) for done and
// canceled. The check and the x follow Lucide's geometry at half size, and a mask cuts them out
// of the disc, so the surface shows through on any background.
const SHAPE_CLASS: Record<StatusShape, string> = {
  dashed: 'status-shape status-shape-dashed',
  ring: 'status-shape status-shape-ring',
  done: 'status-shape status-shape-done',
  canceled: 'status-shape status-shape-canceled',
  live: 'status-shape status-shape-live',
};
const PIE_R = 2; // a circle of radius 2 with a 4px line draws a pie of radius 4, as Linear's
const PIE_C = 2 * Math.PI * PIE_R;
const CHECK = 'M11 4.25 5.5 9.75 3 7.25'; // Lucide's check (M20 6 9 17l-5-5), at half size
const CROSS = 'M10 4 4 10M4 4l6 6'; // Lucide's x (M18 6 6 18m0-12 12 12), at half size

function StatusShapeSvg({
  shape,
  progress,
  color,
  size,
  className,
  a11y,
  style,
}: {
  shape: StatusShape;
  progress: number;
  color?: string;
  size: number;
  className: (base: string) => string;
  a11y: React.SVGAttributes<SVGSVGElement>;
  style?: React.CSSProperties;
}) {
  // A mask needs an id that is unique in the page. useId's has colons, which url(#...) does not take.
  const id = 'bob-status-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const ring = (dashed = false) => (
    <circle
      cx="7"
      cy="7"
      r="6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      {...(dashed ? { strokeDasharray: '1.4 1.74', strokeDashoffset: '0.65' } : {})}
    />
  );
  const pie = (part: number) =>
    part > 0 ? (
      <circle
        cx="7"
        cy="7"
        r={PIE_R}
        fill="none"
        stroke="currentColor"
        strokeWidth={PIE_R * 2}
        strokeDasharray={`${(part * PIE_C).toFixed(3)} ${PIE_C.toFixed(3)}`}
        transform="rotate(-90 7 7)"
      />
    ) : null;
  const cutOut = (d: string) => (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="14" height="14">
        <rect width="14" height="14" fill="white" />
        <path d={d} fill="none" stroke="black" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </mask>
      <circle cx="7" cy="7" r="6.75" fill="currentColor" mask={`url(#${id})`} />
    </>
  );
  return (
    <svg
      {...a11y}
      viewBox="0 0 14 14"
      width={size}
      height={size}
      focusable="false"
      className={className(SHAPE_CLASS[shape])}
      data-progress={shape === 'ring' ? p : undefined}
      style={color ? { color, ...style } : style}
    >
      {shape === 'dashed' && ring(true)}
      {shape === 'ring' && (
        <>
          {ring()}
          {pie(p)}
        </>
      )}
      {shape === 'live' && (
        <>
          {ring()}
          {pie(1)}
        </>
      )}
      {shape === 'done' && cutOut(CHECK)}
      {shape === 'canceled' && cutOut(CROSS)}
    </svg>
  );
}
