import { createHash } from 'node:crypto';
import { docText, type SiteDoc } from '@/lib/content/docs';
import type { Db } from '@/lib/vitals/db';
import { CHUNKER_VERSION, chunkDoc } from './chunk';
import type { Embedder } from './embed';
import { DELETE_MISSING_DOCUMENTS, LIST_DOCUMENTS, REPLACE_DOCUMENT, toVectorLiteral } from './sql';

/** Chunks embedded per model call. */
const BATCH = 16;

export interface SyncResult {
  added: string[];
  updated: string[];
  unchanged: number;
  removed: string[];
}

/** What a document's chunks depend on: its title, URL, text and the chunker. The model is stored on its own. */
export const contentHash = (doc: SiteDoc) =>
  createHash('sha256').update(JSON.stringify([CHUNKER_VERSION, doc.title, doc.url, docText(doc)])).digest('hex');

/**
 * Brings the index in line with the site: skips documents whose hash and model are unchanged, re-chunks and
 * re-embeds the rest (embedding first, then one atomic statement per document), and deletes documents that are gone.
 */
export async function syncIndex(db: Db, docs: SiteDoc[], embedder: Embedder): Promise<SyncResult> {
  const stored = new Map(
    (await db.query<{ id: string; content_hash: string; model: string }>(LIST_DOCUMENTS)).map((row) => [row.id, row]),
  );
  const result: SyncResult = { added: [], updated: [], unchanged: 0, removed: [] };

  for (const doc of docs) {
    const hash = contentHash(doc);
    const old = stored.get(doc.id);
    if (old && old.content_hash === hash && old.model === embedder.model) {
      result.unchanged++;
      continue;
    }
    const chunks = chunkDoc(doc);
    const vectors: number[][] = [];
    for (let i = 0; i < chunks.length; i += BATCH) {
      vectors.push(...(await embedder.embed(chunks.slice(i, i + BATCH).map((c) => c.text))));
    }
    await db.query(REPLACE_DOCUMENT, [
      doc.id,
      doc.kind,
      doc.title,
      doc.url,
      hash,
      embedder.model,
      chunks.map((c) => c.text),
      vectors.map(toVectorLiteral),
    ]);
    (old ? result.updated : result.added).push(doc.id);
  }

  const removed = await db.query<{ id: string }>(DELETE_MISSING_DOCUMENTS, [docs.map((d) => d.id)]);
  result.removed = removed.map((row) => row.id);
  return result;
}
