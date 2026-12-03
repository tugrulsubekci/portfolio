import type { ReactNode } from 'react';

interface CalloutProps {
  children: ReactNode;
  className?: string;
}

/**
 * A boxed-off aside between hairlines: a post's TL;DR, or a markdown blockquote. Bold text at the
 * start reads as its label.
 */
export const Callout = ({ children, className = '' }: CalloutProps) => (
  <aside
    className={`my-8 border-y border-line-strong py-5 text-base leading-[1.7] text-body [&_li]:mt-1 [&_p]:mt-0 [&_strong]:font-medium [&_strong]:text-strong [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 ${className}`.trim()}
  >
    {children}
  </aside>
);
