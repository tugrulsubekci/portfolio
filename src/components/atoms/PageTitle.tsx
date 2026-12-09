import type { ReactNode } from 'react';

interface PageTitleProps {
  children: ReactNode;
  className?: string;
}

/** Serif `h1` for sub-pages (Archive, 404). The home page uses the larger masthead in ProfileIntro. */
export const PageTitle = ({ children, className = '' }: PageTitleProps) => (
  <h1
    className={`font-serif text-[40px] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-strong lg:text-[56px] lg:leading-[1.05] ${className}`.trim()}
  >
    {children}
  </h1>
);
