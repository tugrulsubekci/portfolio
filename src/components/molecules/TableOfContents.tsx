'use client';

import { useMemo } from 'react';
import { Kicker } from '@/components/atoms';
import { useActiveSection } from '@/hooks/useActiveSection';
import type { TocItem } from '@/lib/blog';
import { cn } from '@/lib/utils';

interface TableOfContentsProps {
  items: TocItem[];
  /** `sidebar`: sticky list beside the post (desktop). `inline`: a collapsible block in the text (mobile). */
  variant?: 'sidebar' | 'inline';
  className?: string;
}

const Links = ({ items, active }: { items: TocItem[]; active?: string }) => (
  <ol className="space-y-2.5 text-sm leading-snug">
    {items.map((item) => (
      <li key={item.id} className={item.depth === 3 ? 'pl-4' : undefined}>
        <a
          href={`#${item.id}`}
          aria-current={item.id === active ? 'location' : undefined}
          className={cn(
            'text-body transition-colors hover:text-brand',
            item.id === active && 'font-medium text-strong',
          )}
        >
          {item.text}
        </a>
      </li>
    ))}
  </ol>
);

/** "On this page": links to a post's sections, with the current one highlighted in the sidebar. */
export const TableOfContents = ({ items, variant = 'sidebar', className = '' }: TableOfContentsProps) => {
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const active = useActiveSection(variant === 'sidebar' ? ids : [], '');

  if (variant === 'inline')
    return (
      <nav aria-label="Table of contents" className={cn('my-8 border-y border-line py-4', className)}>
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center font-mono text-xs tracking-[0.1em] text-faint uppercase">
            On this page
          </summary>
          <div className="pt-3 pb-2">
            <Links items={items} />
          </div>
        </details>
      </nav>
    );

  return (
    <nav aria-label="Table of contents" className={className}>
      <Kicker as="h2" className="mb-4">
        On this page
      </Kicker>
      <Links items={items} active={active} />
    </nav>
  );
};
