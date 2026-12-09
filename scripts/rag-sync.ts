// Brings the Ask agent's retrieval index (pgvector, db/migrations/0002_rag.sql) in line with the site's content:
// embeds new and changed documents, skips unchanged ones, deletes removed ones (src/lib/rag/sync.ts).
//
//   pnpm rag:sync                  # by hand, against DATABASE_URL in .env.local
//   ... rag-sync.ts --production   # in `pnpm build`: syncs only in Vercel's production build, never fails it
//
// Previews and local builds never write: every environment shares the production database.
import { neon } from '@neondatabase/serverless';
import { readAllPosts } from '@/lib/blog/posts';
import { siteDocs } from '@/lib/content/docs';
import { localEmbedder } from '@/lib/rag/embed';
import { syncIndex } from '@/lib/rag/sync';

const inBuild = process.argv.includes('--production');

async function main() {
  if (inBuild && process.env.VERCEL_ENV !== 'production') {
    console.log('rag-sync: skipped (only the production build writes the index).');
    return;
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set (add it to .env.local).');
  const sql = neon(url);
  const db = { query: <T>(text: string, params?: unknown[]) => sql.query(text, params) as Promise<T[]> };

  const started = performance.now();
  const docs = siteDocs(readAllPosts().filter((post) => !post.draft));
  const result = await syncIndex(db, docs, localEmbedder);
  const list = (ids: string[]) => (ids.length ? ` (${ids.join(', ')})` : '');
  console.log(
    `rag-sync: ${docs.length} documents in ${Math.round(performance.now() - started)} ms: ` +
      `${result.added.length} added${list(result.added)}, ${result.updated.length} updated${list(result.updated)}, ` +
      `${result.unchanged} unchanged, ${result.removed.length} removed${list(result.removed)}.`,
  );
}

main().catch((error) => {
  console.error('rag-sync failed:', error);
  // A failed sync leaves the old index in place, and search falls back to keywords: don't block a deploy for it.
  if (!inBuild) process.exitCode = 1;
});
