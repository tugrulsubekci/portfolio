import Link from 'next/link';
import { EntryText, EntryTitle, PostMeta } from '@/components/atoms';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingMinutes: number;
  tags: string[];
}

/**
 * A post in the blog index, under a hairline: reading time and date, the linked title and its
 * description, then its topics. Three columns from `md`; stacked below. The whole row is the link.
 */
export const PostRow = ({ post }: { post: PostSummary }) => (
  <Card variant="ruled" asChild>
    <article className="group relative flex flex-col gap-3 py-7 md:flex-row md:gap-10">
      <PostMeta readingMinutes={post.readingMinutes} date={post.date} className="md:w-32 md:shrink-0 md:pt-1.5" />
      <div className="min-w-0 flex-1">
        <EntryTitle as="h2" hover="group">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </EntryTitle>
        <EntryText className="mt-2">{post.description}</EntryText>
      </div>
      <ul aria-label="Topics" className="flex flex-wrap content-start gap-1.5 md:w-48 md:shrink-0 md:justify-end md:pt-1.5">
        {post.tags.map((tag) => (
          <li key={tag}>
            <Badge variant="tag">{tag}</Badge>
          </li>
        ))}
      </ul>
    </article>
  </Card>
);
