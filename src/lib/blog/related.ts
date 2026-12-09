import { tokenize } from '@/lib/agent/search';
import type { Post } from './posts';

/** How many posts "Keep reading" shows under a post. */
export const RELATED_COUNT = 3;
/** What one shared tag is worth against text similarity (a cosine, 0–1): a shared topic usually decides it. */
export const TAG_WEIGHT = 0.5;

type Vector = Map<string, number>;

/** TF-IDF vectors, unit length, over every post's title (counted three times), description and body. */
function vectors(posts: Post[]): Map<string, Vector> {
  const counts = posts.map((post) => {
    const tokens = [...tokenize(post.title), ...tokenize(post.title), ...tokenize(post.title), ...tokenize(post.description), ...tokenize(post.body)];
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { slug: post.slug, tf };
  });
  const df = new Map<string, number>();
  for (const { tf } of counts) for (const t of tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  return new Map(
    counts.map(({ slug, tf }) => {
      const v: Vector = new Map();
      for (const [t, f] of tf) {
        const idf = Math.log(posts.length / (df.get(t) ?? 1));
        if (idf > 0) v.set(t, (1 + Math.log(f)) * idf);
      }
      const norm = Math.hypot(...v.values()) || 1;
      for (const [t, w] of v) v.set(t, w / norm);
      return [slug, v];
    }),
  );
}

const cosine = (a: Vector, b: Vector) => {
  let sum = 0;
  for (const [t, w] of a) sum += w * (b.get(t) ?? 0);
  return sum;
};

/**
 * The posts to suggest after `post`: first the ones it pins in its `related` frontmatter (in that order), then the
 * best of the rest by shared tags plus text similarity, newest first on a tie. `posts` is what the build shows
 * (drafts only where they are built), so a pinned slug that isn't among them is skipped.
 */
export function relatedPosts(post: Post, posts: Post[], count = RELATED_COUNT): Post[] {
  const others = posts.filter((p) => p.slug !== post.slug);
  const pinned = post.related.flatMap((slug) => others.find((p) => p.slug === slug) ?? []);
  const vecs = vectors(posts);
  const own = vecs.get(post.slug) ?? new Map();
  const scored = others
    .filter((p) => !pinned.includes(p))
    .map((p) => ({
      post: p,
      score: p.tags.filter((tag) => post.tags.includes(tag)).length * TAG_WEIGHT + cosine(own, vecs.get(p.slug) ?? new Map()),
    }))
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date));
  return [...pinned, ...scored.map((s) => s.post)].slice(0, count);
}
