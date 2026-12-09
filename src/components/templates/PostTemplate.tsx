import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowIcon, Kicker, PageTitle } from '@/components/atoms';
import { Breadcrumbs, TableOfContents } from '@/components/molecules';
import { Button } from '@/components/ui/button';
import { formatPostDate, type TocItem } from '@/lib/blog';
import { SiteShell } from './SiteShell';

interface PostTemplateProps {
  title: string;
  description: string;
  date: string;
  updated: string;
  readingMinutes: number;
  /** Sections for the sticky "On this page" sidebar (from lg); empty hides it. */
  headings: TocItem[];
  /** The rendered post. */
  children: ReactNode;
  /** Shown after the post, across the full column: Keep reading. */
  after?: ReactNode;
}

/** A blog post: back link and breadcrumbs, title block with dates, then the text beside its table of contents. */
export const PostTemplate = ({ title, description, date, updated, readingMinutes, headings, children, after }: PostTemplateProps) => (
  <SiteShell>
    <div className="flex items-center justify-between gap-4 pt-7 lg:pt-10">
      <Button variant="brand-link" className="text-sm" asChild>
        <Link href="/blog">
          <ArrowIcon direction="left" />
          All posts
        </Link>
      </Button>
      <div className="hidden sm:block">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }, { label: 'Post' }]} />
      </div>
    </div>

    <article className="pb-20 lg:pb-28">
      <header className="max-w-[48rem] pt-12 pb-10 lg:pt-16 lg:pb-12">
        <Kicker className="mb-4">
          <time dateTime={date}>{formatPostDate(date)}</time> · {readingMinutes} min read
        </Kicker>
        <PageTitle>{title}</PageTitle>
        <p className="mt-5 max-w-[48ch] font-serif text-[19px] leading-[1.45] text-subtle lg:text-[22px]">{description}</p>
        {updated !== date && (
          <p className="mt-5 font-mono text-xs text-faint">
            Updated <time dateTime={updated}>{formatPostDate(updated)}</time>
          </p>
        )}
      </header>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
        <div className="max-w-[68ch] text-[17px] leading-[1.75] text-body">{children}</div>
        {headings.length > 0 && (
          <aside className="hidden lg:block">
            <TableOfContents items={headings} className="sticky top-28" />
          </aside>
        )}
      </div>
    </article>
    {after && <div className="pb-20 lg:pb-28">{after}</div>}
  </SiteShell>
);
