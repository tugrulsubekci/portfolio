import { formatPostDate } from '@/lib/blog/frontmatter';
import { cn } from '@/lib/utils';

interface PostMetaProps {
  readingMinutes: number;
  /** Publication day, `YYYY-MM-DD`. */
  date: string;
  className?: string;
}

/** Mono post metadata: reading time first, the date last and small (the posts are meant to stay useful). Stacks from `md`. */
export const PostMeta = ({ readingMinutes, date, className }: PostMetaProps) => (
  <p className={cn('flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs text-faint md:flex-col', className)}>
    <span>{readingMinutes} min read</span>
    <time dateTime={date}>{formatPostDate(date)}</time>
  </p>
);
