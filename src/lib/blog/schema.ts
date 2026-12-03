import { profile } from '@/data/profile';
import { PERSON_ID, toJsonLd } from '@/lib/schema';
import { SITE_URL } from '@/lib/site';
import type { PostFrontmatter } from './frontmatter';

export { PERSON_ID, toJsonLd };

export const postUrl = (slug: string) => `${SITE_URL}/blog/${slug}`;

/** `YYYY-MM-DD` → an ISO timestamp at midnight UTC, as schema.org and RSS expect a full date-time. */
export const isoDay = (day: string) => new Date(`${day}T00:00:00Z`).toISOString();

type PostMeta = Pick<PostFrontmatter, 'slug' | 'title' | 'description' | 'date' | 'updated' | 'tags'>;

/** BlogPosting JSON-LD: Google's recommended article properties, author by reference to the Person. */
export const blogPostingJsonLd = (post: PostMeta) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.description,
  image: [`${postUrl(post.slug)}/opengraph-image`],
  datePublished: isoDay(post.date),
  dateModified: isoDay(post.updated),
  mainEntityOfPage: postUrl(post.slug),
  url: postUrl(post.slug),
  keywords: post.tags,
  inLanguage: 'en-GB',
  author: { '@type': 'Person', '@id': PERSON_ID, name: profile.name, url: SITE_URL },
  publisher: { '@id': PERSON_ID },
});

/** BreadcrumbList JSON-LD for Home › Blog › post. */
export const breadcrumbJsonLd = (post: Pick<PostFrontmatter, 'slug' | 'title'>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
    { '@type': 'ListItem', position: 3, name: post.title, item: postUrl(post.slug) },
  ],
});

