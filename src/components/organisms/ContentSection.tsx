import type { ReactNode } from 'react';
import { SectionHeading } from '@/components/atoms';

interface ContentSectionProps {
  id: string;
  number: string;
  title: string;
  children: ReactNode;
}

/** Home page section under a hairline: numbered title in the margin column (lg), content on the right. */
export const ContentSection = ({ id, number, title, children }: ContentSectionProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className="border-t border-line py-16 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:py-24"
  >
    <SectionHeading number={number} id={`${id}-title`} className="mb-8 lg:col-span-3 lg:mb-0">
      {title}
    </SectionHeading>
    <div className="lg:col-span-9">{children}</div>
  </section>
);
