import React from 'react';

/** A section label: sentence case, 12px, 500, in the meta grey (DD-039). */
export interface SectionLabelProps {
  children?: React.ReactNode;
  action?: React.ReactNode;
  dot?: React.ReactNode;
  /** Goes on the label, after Bob's class: `className="mt-5 mb-2"`. */
  className?: string;
  style?: React.CSSProperties;
}

export function SectionLabel({ children, action, dot, className, style }: SectionLabelProps) {
  return (
    <div className={className ? `section-label ${className}` : 'section-label'} style={style}>
      {dot}
      <span>{children}</span>
      {action && <span className="section-label-action">{action}</span>}
    </div>
  );
}
