import type { ReactNode } from 'react';

interface SectionHeadingProps {
  /** Two-digit section number shown as a mono label, e.g. "01". */
  number: string;
  children: ReactNode;
  /** id for the heading, so the section can reference it with `aria-labelledby`. */
  id?: string;
  className?: string;
}

/** Numbered section title: mono number + serif title. Inline on small screens, stacked in the margin column on large ones. */
export const SectionHeading = ({ number, children, id, className = '' }: SectionHeadingProps) => (
  <div className={`flex items-baseline gap-3.5 lg:flex-col lg:items-start lg:gap-2.5 ${className}`.trim()}>
    <span aria-hidden="true" className="font-mono text-xs tracking-[0.06em] text-faint">
      {number}
    </span>
    <h2
      id={id}
      className="font-serif text-[30px] leading-[1.1] font-normal tracking-[-0.01em] text-strong lg:text-[40px]"
    >
      {children}
    </h2>
  </div>
);
