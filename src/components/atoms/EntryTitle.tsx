import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const entryTitle = cva(
  'font-serif text-[21px] leading-[1.25] font-normal tracking-[-0.01em] text-heading md:text-2xl',
  {
    variants: {
      hover: {
        /** Turns ink when a parent `group` (the linked entry) is hovered. */
        group: 'transition-colors duration-200 group-hover:text-brand',
        none: '',
      },
    },
    defaultVariants: { hover: 'none' },
  },
);

interface EntryTitleProps extends VariantProps<typeof entryTitle> {
  children: ReactNode;
  /** Heading level (default `h3`: entries sit under a section's `h2`). */
  as?: 'h2' | 'h3';
  className?: string;
}

/** Serif title of a list entry: a job, a degree, a selected project, a blog post. */
export const EntryTitle = ({ children, as: Tag = 'h3', hover, className }: EntryTitleProps) => (
  <Tag className={cn(entryTitle({ hover }), className)}>{children}</Tag>
);
