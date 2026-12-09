import type { SearchHit } from '@/lib/agent/search';
import type { SpanSink } from '@/lib/agent/timing';
import type { Db } from '@/lib/vitals/db';
import type { Embedder } from './embed';
import { NEAREST_CHUNKS, toVectorLiteral } from './sql';

/** A document found by meaning: its best chunk and that chunk's cosine distance (0 = same direction). */
export interface VectorHit {
  id: string;
  title: string;
  url: string;
  text: string;
  distance: number;
}

export type VectorSearch = (query: string, timer?: SpanSink) => Promise<VectorHit[]>;

/** Chunks fetched per query, before keeping the best one per document. */
const NEAREST = 20;

/**
 * Chunks further than this are left out: nearest-neighbour search always returns something, and a weak match would
 * hand the model an unrelated excerpt. On this site's index (bge-small), a real match led at 0.23–0.33 ("logo
 * falcon", "cookie notice slowing the page down") while unrelated questions sat in a flat band from 0.34 ("Unity
 * projects", "web vitals database", "best pizza in London" at 0.49+); keywords still cover what this leaves out.
 */
export const MAX_DISTANCE = 0.35;

/** Reciprocal Rank Fusion's constant: a document's score is the sum of 1 / (k + rank) over the lists it is in. */
export const RRF_K = 60;

/** Search by meaning: embeds the query and takes the nearest chunks from pgvector, best chunk per document. */
export function createVectorSearch(db: Db, embedder: Embedder): VectorSearch {
  return async (query, timer) => {
    let start = performance.now();
    const [vector] = await embedder.embed([query], { query: true });
    timer?.add('search: embed query', start);
    start = performance.now();
    const rows = await db.query<VectorHit>(NEAREST_CHUNKS, [toVectorLiteral(vector), NEAREST]);
    timer?.add('search: pgvector', start, `${rows.length} chunks`);
    const best = new Map<string, VectorHit>();
    for (const row of rows) {
      const distance = Number(row.distance);
      if (distance <= MAX_DISTANCE && !best.has(row.id)) best.set(row.id, { ...row, distance });
    }
    return [...best.values()];
  };
}

/** Merges ranked lists of ids with Reciprocal Rank Fusion: ids high in several lists come first. */
export function fuse(lists: string[][], k = RRF_K): { id: string; score: number }[] {
  const scores = new Map<string, number>();
  for (const list of lists) list.forEach((id, rank) => scores.set(id, (scores.get(id) ?? 0) + 1 / (k + rank + 1)));
  return [...scores].map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score);
}

/** A chunk's passage without its title line (a chunk is at most about 800 characters, so it comes back whole). */
const chunkExcerpt = (text: string, size = 900) => {
  const passage = text.slice(text.indexOf('\n') + 1).replace(/\s+/g, ' ').trim();
  return passage.length > size ? `${passage.slice(0, size)}…` : passage;
};

interface HybridOptions {
  /** Keyword search (BM25, `createSearch`). */
  keyword: (query: string, limit: number) => SearchHit[];
  /** Search by meaning; without it (no database), search is keyword only. */
  vector?: VectorSearch;
  /** How long to wait for the vector search before answering with keywords alone. */
  timeoutMs?: number;
  onError?: (error: unknown) => void;
}

/**
 * Hybrid search: keywords catch exact names ("Pauzible", "Next.js"), embeddings catch the same idea in other words
 * ("making sites fast"). Both run, their rankings are fused, and a match found by meaning shows its best chunk. If the
 * vector search fails or is slow, keyword results come back alone, so search never breaks.
 */
export function createHybridSearch({ keyword, vector, timeoutMs = 2000, onError }: HybridOptions) {
  return async (query: string, limit = 3, timer?: SpanSink): Promise<SearchHit[]> => {
    const start = performance.now();
    const keywordHits = keyword(query, 10);
    timer?.add('search: BM25 keywords', start, `${keywordHits.length} hits`);
    let vectorHits: VectorHit[] = [];
    if (vector) {
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        vectorHits = await Promise.race([
          vector(query, timer),
          new Promise<never>((_, reject) => {
            timeout = setTimeout(() => reject(new Error('vector search timed out')), timeoutMs);
          }),
        ]);
      } catch (error) {
        onError?.(error);
      } finally {
        clearTimeout(timeout);
      }
    }
    if (!vectorHits.length) return keywordHits.slice(0, limit);

    const byKeyword = new Map(keywordHits.map((h) => [h.id, h]));
    const byVector = new Map(vectorHits.map((h) => [h.id, h]));
    return fuse([keywordHits.map((h) => h.id), vectorHits.map((h) => h.id)])
      .slice(0, limit)
      .map(({ id, score }) => {
        const k = byKeyword.get(id);
        const v = byVector.get(id);
        return {
          id,
          title: (v ?? k)!.title,
          url: (v ?? k)!.url,
          score: Math.round(score * 10_000) / 10_000,
          excerpt: v ? chunkExcerpt(v.text) : k!.excerpt,
        };
      });
  };
}
