import type { ElementType, ReactNode } from 'react';

interface KickerProps {
  children: ReactNode;
  /** Element to render (default `p`). */
  as?: ElementType;
  className?: string;
}

/** Small mono caps label: job title, page kickers ("Archive · 16 projects") and similar metadata. */
export const Kicker = ({ children, as: Tag = 'p', className = '' }: KickerProps) => (
  <Tag className={`font-mono text-xs tracking-[0.1em] text-faint uppercase ${className}`.trim()}>
    {children}
  </Tag>
);
