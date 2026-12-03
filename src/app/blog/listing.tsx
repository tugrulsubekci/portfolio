import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogIndex } from '@/components/organisms';
import { ArchiveTemplate } from '@/components/templates';
import { Button } from '@/components/ui/button';
import { profile } from '@/data/profile';
import { listingHref, pageCount, paginate, topicsOf } from '@/lib/blog/listing';
import { getPosts } from '@/lib/blog/posts';
import { SITE_URL } from '@/lib/site';

/*
 * Shared by the four blog index routes: /blog, /blog/page/[page], /blog/topic/[topic] and
 * /blog/topic/[topic]/page/[page]. All are static; anything out of range 404s.
 */

const LEDE = 'Build logs and notes: how I design, build and test what I make.';
const DESCRIPTION =
  'Build logs and notes from a software engineer: how I design, build and test the things on this site and beyond.';

const postsFor = (topic?: string) => getPosts().filter((post) => !topic || post.tags.includes(topic));

/** `[page]` params for pages 2 and up (page 1 lives at the bare address). */
export const laterPages = (topic?: string) =>
  Array.from({ length: pageCount(postsFor(topic).length) - 1 }, (_, i) => String(i + 2));

export const allTopics = () => topicsOf(getPosts()).map((t) => t.slug);

/** Parses a `[page]` param; `/page/1` and anything that isn't a plain number 404. */
export const toPage = (param: string) => (/^[1-9]\d*$/.test(param) && param !== '1' ? Number(param) : Number.NaN);

export function listingMetadata(page: number, topic?: string): Metadata {
  const base = topic ? `Posts on ${topic}` : 'Blog';
  const title = page > 1 ? `${base} · Page ${page}` : base;
  const url = `${SITE_URL}${listingHref(page, topic)}`;
  return {
    title,
    description: DESCRIPTION,
    openGraph: { title: `${title} | ${profile.name}`, description: DESCRIPTION, url, type: 'website' },
    alternates: { canonical: url },
    // Topic lists repeat the main list's posts; keep them out of the index but follow their links.
    robots: topic ? { index: false, follow: true } : undefined,
  };
}

export function BlogListing({ page, topic }: { page: number; topic?: string }) {
  const all = getPosts();
  const listed = paginate(postsFor(topic), page);
  if (!listed || (topic && !all.some((post) => post.tags.includes(topic)))) notFound();

  const count = postsFor(topic).length;
  const kicker = [
    'Blog',
    topic,
    `${count} ${count === 1 ? 'post' : 'posts'}`,
    listed.pages > 1 ? `Page ${listed.page} of ${listed.pages}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Blog', href: topic || page > 1 ? '/blog' : undefined },
    ...(topic ? [{ label: topic, href: page > 1 ? listingHref(1, topic) : undefined }] : []),
    ...(page > 1 ? [{ label: `Page ${page}` }] : []),
  ];

  return (
    <ArchiveTemplate
      title={topic ? `Posts on ${topic}` : 'Blog'}
      kicker={kicker}
      lede={LEDE}
      breadcrumbs={crumbs}
      backLink={{ href: '/', label: profile.name }}
      actions={
        <Button variant="disclosure" asChild>
          <a href="/rss.xml">RSS feed</a>
        </Button>
      }
    >
      <BlogIndex
        posts={listed.items}
        topics={topicsOf(all)}
        total={all.length}
        page={listed.page}
        pages={listed.pages}
        topic={topic}
      />
    </ArchiveTemplate>
  );
}
