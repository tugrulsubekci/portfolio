import { InlineLink } from '@/components/atoms';

interface SourceListProps {
  sources: { label: string; href: string }[];
  className?: string;
}

/** "Sources" heading and a list of external links. */
export const SourceList = ({ sources, className = '' }: SourceListProps) => (
  <div className={className}>
    <h3 className="font-mono text-xs tracking-[0.1em] text-faint uppercase">Sources</h3>
    <ul className="mt-3 space-y-2 text-base">
      {sources.map((source) => (
        <li key={source.href}>
          <InlineLink href={source.href} external>
            {source.label}
          </InlineLink>
        </li>
      ))}
    </ul>
  </div>
);
