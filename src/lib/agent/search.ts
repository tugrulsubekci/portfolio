/** A searchable document: a post or a project, as plain text. */
export interface SearchDoc {
  id: string;
  title: string;
  url: string;
  text: string;
}

export interface SearchHit {
  id: string;
  title: string;
  url: string;
  score: number;
  excerpt: string;
}

const STOP = new Set(
  'a an and are as at be by did do does for from has have he his how i in is it its of on or that the this to was what when where which who why with you your about tugrul'.split(
    ' ',
  ),
);

/** Lower-case word tokens (letters and digits, including Turkish letters), without stop words. */
export const tokenize = (text: string) =>
  (text.toLocaleLowerCase('en').match(/[\p{L}\p{N}]+/gu) ?? []).filter((t) => t.length > 1 && !STOP.has(t));

/**
 * BM25 over a small fixed set of documents (a handful of posts and projects, so no index library is needed). The
 * title counts three times, so a post about a topic outranks one that only mentions it.
 */
export function createSearch(docs: SearchDoc[], { k1 = 1.2, b = 0.75 } = {}) {
  const indexed = docs.map((doc) => {
    const tokens = [...tokenize(doc.title), ...tokenize(doc.title), ...tokenize(doc.title), ...tokenize(doc.text)];
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { doc, tf, length: tokens.length };
  });
  const avgLength = indexed.reduce((sum, d) => sum + d.length, 0) / Math.max(indexed.length, 1);
  const df = new Map<string, number>();
  for (const { tf } of indexed) for (const t of tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = (t: string) => Math.log(1 + (indexed.length - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));

  return (query: string, limit = 3): SearchHit[] => {
    const terms = [...new Set(tokenize(query))];
    return indexed
      .map(({ doc, tf, length }) => ({
        doc,
        score: terms.reduce((sum, t) => {
          const f = tf.get(t) ?? 0;
          return f ? sum + (idf(t) * f * (k1 + 1)) / (f + k1 * (1 - b + (b * length) / avgLength)) : sum;
        }, 0),
      }))
      .filter((r) => r.score > 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, limit)
      .map(({ doc, score }) => ({
        id: doc.id,
        title: doc.title,
        url: doc.url,
        score: Math.round(score * 100) / 100,
        excerpt: excerpt(doc.text, terms),
      }));
  };
}

/** About 600 characters around the first query term in the text, or its start: enough to answer from. */
export function excerpt(text: string, terms: string[], size = 600): string {
  const lower = text.toLocaleLowerCase('en');
  const at = Math.min(...terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0), Number.POSITIVE_INFINITY);
  const start = Number.isFinite(at) ? Math.max(0, at - size / 3) : 0;
  const slice = text.slice(start, start + size).replace(/\s+/g, ' ').trim();
  return `${start > 0 ? '…' : ''}${slice}${start + size < text.length ? '…' : ''}`;
}
