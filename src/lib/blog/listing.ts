/**
 * The blog index: one timeless list, filtered by topic and split into pages. Pure, so the routes
 * (`/blog`, `/blog/page/[page]`, `/blog/topic/[topic]`, `/blog/topic/[topic]/page/[page]`) and
 * their tests share it.
 */

export const POSTS_PER_PAGE = 10;

/** How many topics the filter shows (the most-used first); every topic still has its own page. */
export const FILTER_TOPICS = 8;

export interface Topic {
  slug: string;
  count: number;
}

/** Every tag used by the posts, most-used first, then alphabetical. */
export function topicsOf(posts: readonly { tags: readonly string[] }[]): Topic[] {
  const counts = new Map<string, number>();
  for (const post of posts) for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts]
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

export const pageCount = (items: number, perPage = POSTS_PER_PAGE) => Math.max(1, Math.ceil(items / perPage));

/** One page of `items`, or `null` when `page` is out of range (the route then 404s). */
export function paginate<T>(items: readonly T[], page: number, perPage = POSTS_PER_PAGE) {
  const pages = pageCount(items.length, perPage);
  if (!Number.isInteger(page) || page < 1 || page > pages) return null;
  return { items: items.slice((page - 1) * perPage, page * perPage), page, pages };
}

/**
 * The page numbers to show: all of them up to seven, else the first, the last and the current
 * page's neighbours, with `'gap'` where numbers are skipped.
 */
export function pageItems(page: number, pages: number): (number | 'gap')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  return sorted.flatMap((n, i) => (i > 0 && n - sorted[i - 1] > 1 ? (['gap', n] as const) : [n]));
}

/** The URL of a listing page; page 1 has no `/page/1` so each list has one address. */
export function listingHref(page = 1, topic?: string): string {
  const base = topic ? `/blog/topic/${topic}` : '/blog';
  return page > 1 ? `${base}/page/${page}` : base;
}
