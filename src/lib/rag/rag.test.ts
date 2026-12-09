import { beforeEach, describe, expect, it } from 'vitest';
import { createSearch, type SearchHit } from '@/lib/agent/search';
import type { SiteDoc } from '@/lib/content/docs';
import { createTestDb } from '@/lib/vitals/testDb';
import { CHUNK_SIZE, chunkDoc, splitText } from './chunk';
import { EMBED_DIMENSIONS, type Embedder } from './embed';
import { createHybridSearch, createVectorSearch, fuse, type VectorSearch } from './hybrid';
import { syncIndex } from './sync';

/**
 * A stand-in for the model: a bag of words hashed into 384 dimensions and normalized, so texts sharing words are
 * near. Counts its calls, to check what the sync skips.
 */
function fakeEmbedder(model = 'fake-v1'): Embedder & { calls: number } {
  return {
    model,
    calls: 0,
    async embed(texts) {
      this.calls++;
      return texts.map((text) => {
        const v = new Array<number>(EMBED_DIMENSIONS).fill(0);
        for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) {
          let h = 0;
          for (const ch of word) h = (h * 31 + ch.charCodeAt(0)) % EMBED_DIMENSIONS;
          v[h] += 1;
        }
        const norm = Math.hypot(...v) || 1;
        return v.map((x) => x / norm);
      });
    },
  };
}

const doc = (id: string, text: string, title = id): SiteDoc => ({ id, kind: 'post', title, url: `https://x.dev/${id}`, sections: [{ text }] });

describe('splitText', () => {
  it('keeps short text whole', () => {
    expect(splitText('One idea.')).toEqual(['One idea.']);
    expect(splitText('  ')).toEqual([]);
  });

  it('cuts long text at sentence ends, within the size, with overlap', () => {
    const text = Array.from({ length: 60 }, (_, i) => `Sentence number ${i} is here.`).join(' ');
    const pieces = splitText(text);
    expect(pieces.length).toBeGreaterThan(1);
    for (const piece of pieces) expect(piece.length).toBeLessThanOrEqual(CHUNK_SIZE);
    for (const piece of pieces.slice(0, -1)) expect(piece).toMatch(/\.$/);
    // The overlap: each piece starts with words from the end of the one before.
    expect(pieces[0]).toContain(pieces[1].split('.')[0]);
  });
});

describe('chunkDoc', () => {
  it("labels chunks with the document and section, and never mixes sections", () => {
    const chunks = chunkDoc({
      id: 'p',
      kind: 'post',
      title: 'A post',
      url: '/p',
      sections: [{ text: 'Intro.' }, { heading: 'Setup', text: 'Steps.' }],
    });
    expect(chunks).toEqual([
      { index: 0, text: 'A post\nIntro.' },
      { index: 1, text: 'A post: Setup\nSteps.' },
    ]);
  });
});

describe('syncIndex', () => {
  let db: Awaited<ReturnType<typeof createTestDb>>;
  beforeEach(async () => {
    db = await createTestDb();
  });
  const count = async (table: string) => (await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${table}`))[0].n;

  it('adds new documents, skips unchanged ones, replaces edited ones and deletes removed ones', async () => {
    const embedder = fakeEmbedder();
    const first = await syncIndex(db, [doc('a', 'Card games in the browser.'), doc('b', 'A falcon logo.')], embedder);
    expect(first).toEqual({ added: ['a', 'b'], updated: [], unchanged: 0, removed: [] });
    expect(await count('rag_chunks')).toBe(2);

    embedder.calls = 0;
    expect(await syncIndex(db, [doc('a', 'Card games in the browser.'), doc('b', 'A falcon logo.')], embedder)).toEqual({
      added: [],
      updated: [],
      unchanged: 2,
      removed: [],
    });
    expect(embedder.calls).toBe(0);

    const long = Array.from({ length: 80 }, (_, i) => `Line ${i} about card games.`).join(' ');
    const third = await syncIndex(db, [doc('a', long)], embedder);
    expect(third).toEqual({ added: [], updated: ['a'], unchanged: 0, removed: ['b'] });
    const chunks = await db.query<{ document_id: string; chunk_index: number }>(
      'SELECT document_id, chunk_index FROM rag_chunks ORDER BY chunk_index',
    );
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((c) => c.document_id === 'a')).toBe(true);
    expect(chunks.map((c) => c.chunk_index)).toEqual(chunks.map((_, i) => i));
  });

  it('re-embeds everything when the model changes', async () => {
    await syncIndex(db, [doc('a', 'Card games.'), doc('b', 'Logo.')], fakeEmbedder('fake-v1'));
    expect(await syncIndex(db, [doc('a', 'Card games.'), doc('b', 'Logo.')], fakeEmbedder('fake-v2'))).toMatchObject({
      updated: ['a', 'b'],
      unchanged: 0,
    });
  });

  it('finds documents by meaning, best chunk per document, nearest first', async () => {
    const embedder = fakeEmbedder();
    await syncIndex(
      db,
      [doc('vitals', 'Measuring page speed for real visitors.'), doc('logo', 'Drawing a falcon logo with code.')],
      embedder,
    );
    const hits = await createVectorSearch(db, embedder)('page speed for visitors');
    expect(hits[0]).toMatchObject({ id: 'vitals', url: 'https://x.dev/vitals' });
    expect(hits.map((h) => h.id)).not.toContain('logo');
  });
});

describe('fuse', () => {
  it('puts ids high in both lists first', () => {
    expect(fuse([['a', 'b', 'c'], ['b', 'd']]).map((r) => r.id)).toEqual(['b', 'a', 'd', 'c']);
  });
});

describe('createHybridSearch', () => {
  const keyword = createSearch([
    { id: 'cards', title: 'Card games', url: '/cards', text: 'Multiplayer card games.' },
    { id: 'vitals', title: 'Vitals', url: '/vitals', text: 'Core Web Vitals in Postgres.' },
  ]);
  const ids = (hits: SearchHit[]) => hits.map((h) => h.id);

  it('adds what only the vector search finds, with its chunk as the excerpt', async () => {
    const vector: VectorSearch = async () => [
      { id: 'vitals', title: 'Vitals', url: '/vitals', text: 'Vitals\nHow fast the site is for real visitors.', distance: 0.3 },
    ];
    const hits = await createHybridSearch({ keyword, vector })('making websites fast');
    expect(ids(hits)).toEqual(['vitals']);
    expect(hits[0].excerpt).toBe('How fast the site is for real visitors.');
  });

  it('falls back to keywords when the vector search fails or is slow', async () => {
    const errors: unknown[] = [];
    const failing: VectorSearch = async () => {
      throw new Error('no model');
    };
    const slow: VectorSearch = () => new Promise(() => {});
    expect(ids(await createHybridSearch({ keyword, vector: failing, onError: (e) => errors.push(e) })('card games'))).toEqual([
      'cards',
    ]);
    expect(ids(await createHybridSearch({ keyword, vector: slow, timeoutMs: 10 })('card games'))).toEqual(['cards']);
    expect(errors).toHaveLength(1);
  });
});
