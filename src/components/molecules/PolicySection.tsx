import type { ReactNode } from 'react';
import { Prose } from '@/components/atoms';
import type { RichTextParagraph } from '@/data/profile';

interface PolicySectionProps {
  id: string;
  heading: string;
  paragraphs: RichTextParagraph[];
  /** Anything that follows the copy, such as a table or a control. */
  children?: ReactNode;
}

/** A titled block of body copy on a text page such as /privacy; the heading matches a post's `h2`. */
export const PolicySection = ({ id, heading, paragraphs, children }: PolicySectionProps) => (
  <section id={id} aria-labelledby={`${id}-heading`} className="flex scroll-mt-24 flex-col gap-5">
    <h2
      id={`${id}-heading`}
      className="font-serif text-[28px] leading-[1.15] font-normal tracking-[-0.01em] text-balance text-heading lg:text-[32px]"
    >
      {heading}
    </h2>
    <Prose paragraphs={paragraphs} />
    {children}
  </section>
);
