import { Prose } from '@/components/atoms';
import type { RichTextParagraph } from '@/data/profile';
import { ContentSection } from './ContentSection';

export const AboutSection = ({ paragraphs }: { paragraphs: RichTextParagraph[] }) => (
  <ContentSection id="about" number="01" title="About">
    <Prose paragraphs={paragraphs} />
  </ContentSection>
);
