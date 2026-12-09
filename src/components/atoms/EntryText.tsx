import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const entryText = cva('text-[15px] leading-[1.65] text-body', {
  variants: {
    measure: {
      /** Caps the line length at 62 characters for comfortable reading. */
      prose: 'max-w-[62ch]',
      /** Fills its container (a dialog, a narrow column). */
      full: '',
    },
  },
  defaultVariants: { measure: 'prose' },
});

interface EntryTextProps extends VariantProps<typeof entryText> {
  children: ReactNode;
  /** Element to render (default `p`; `ul` for a bullet list). */
  as?: 'p' | 'ul' | 'div';
  className?: string;
}

/** Body copy under an entry title: a description, a summary or bullets. */
export const EntryText = ({ children, as: Tag = 'p', measure, className }: EntryTextProps) => (
  <Tag className={cn(entryText({ measure }), className)}>{children}</Tag>
);
