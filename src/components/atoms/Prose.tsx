import type { RichTextParagraph } from '@/data/profile';
import { InlineLink } from './InlineLink';

interface ProseProps {
  paragraphs: RichTextParagraph[];
  className?: string;
}

/** Body copy from typed content: paragraphs of plain text and inline links, at reading width. */
export const Prose = ({ paragraphs, className = '' }: ProseProps) => (
  <div className={`max-w-[66ch] space-y-5 text-base leading-[1.7] text-body ${className}`.trim()}>
    {paragraphs.map((paragraph, i) => (
      <p key={i}>
        {paragraph.map((segment, j) =>
          typeof segment === 'string' ? (
            segment
          ) : (
            <InlineLink key={j} href={segment.href} external={segment.external}>
              {segment.text}
            </InlineLink>
          ),
        )}
      </p>
    ))}
  </div>
);
