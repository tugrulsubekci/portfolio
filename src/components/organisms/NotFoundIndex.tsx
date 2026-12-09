import Link from 'next/link';
import { AskPrompt } from '@/components/molecules';
import { PublicOnly } from '@/components/PublicOnly';
import { Button } from '@/components/ui/button';
import { formatPostDate } from '@/lib/blog/frontmatter';

interface NotFoundIndexProps {
  /** Every page a visitor can reach. */
  pages: readonly { label: string; href: string }[];
  /** The latest posts, newest first; the column is left out without any. */
  posts: { slug: string; title: string; date: string }[];
}

const heading = 'mb-3 font-mono text-xs tracking-[0.1em] text-faint uppercase';

/**
 * The 404's way back: every page, the latest posts and, on public pages, an invitation to ask the site's assistant.
 * Three columns under a strong hairline from `lg`, stacked below.
 */
export const NotFoundIndex = ({ pages, posts }: NotFoundIndexProps) => (
  <div className="grid gap-12 border-t border-strong pt-7 lg:grid-cols-3 lg:gap-10">
    <nav aria-labelledby="pages-heading" className="flex flex-col">
      <h2 id="pages-heading" className={heading}>
        Pages
      </h2>
      {pages.map((page) => (
        <Button key={page.href} variant="row" size="none" asChild className="justify-between">
          <Link href={page.href}>
            <span className="font-serif text-[22px] text-heading transition-colors group-hover:text-brand">{page.label}</span>
            <span className="font-mono text-xs text-faint">{page.href}</span>
          </Link>
        </Button>
      ))}
    </nav>
    {posts.length > 0 && (
      <section aria-labelledby="posts-heading" className="flex flex-col">
        <h2 id="posts-heading" className={heading}>
          Latest posts
        </h2>
        {posts.map((post) => (
          <Button key={post.slug} variant="row" size="none" asChild className="flex-col items-start gap-1">
            <Link href={`/blog/${post.slug}`}>
              <time dateTime={post.date} className="font-mono text-xs text-faint">
                {formatPostDate(post.date)}
              </time>
              <span className="text-base leading-snug text-heading transition-colors group-hover:text-brand">{post.title}</span>
            </Link>
          </Button>
        ))}
      </section>
    )}
    <PublicOnly>
      <AskPrompt className="self-start" />
    </PublicOnly>
  </div>
);
