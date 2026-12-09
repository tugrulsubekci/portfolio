// SQL for the retrieval index (tables in db/migrations/0002_rag.sql). Runs on Neon and on PGlite in tests.

/** Every indexed document's hash and model, to decide what the sync skips. */
export const LIST_DOCUMENTS = 'SELECT id, content_hash, model FROM rag_documents';

/**
 * Replaces one document and its chunks in a single statement, so it is atomic without a transaction (Neon's HTTP
 * driver runs one statement per call). The DELETE sees the rows from before the statement, so it removes only the old
 * chunks. Params: id, kind, title, url, content_hash, model, chunk texts (text[]), embeddings (text[] of '[…]').
 */
export const REPLACE_DOCUMENT = `
WITH doc AS (
  INSERT INTO rag_documents (id, kind, title, url, content_hash, model, updated_at)
  VALUES ($1, $2, $3, $4, $5, $6, now())
  ON CONFLICT (id) DO UPDATE SET kind = $2, title = $3, url = $4, content_hash = $5, model = $6, updated_at = now()
  RETURNING id
),
old AS (DELETE FROM rag_chunks WHERE document_id = $1)
INSERT INTO rag_chunks (document_id, chunk_index, text, embedding)
SELECT (SELECT id FROM doc), c.ord - 1, c.text, c.embedding::vector
FROM unnest($7::text[], $8::text[]) WITH ORDINALITY AS c(text, embedding, ord)`;

/** Removes documents that are no longer on the site; their chunks go with them (ON DELETE CASCADE). */
export const DELETE_MISSING_DOCUMENTS = 'DELETE FROM rag_documents WHERE NOT (id = ANY($1::text[])) RETURNING id';

/** The chunks nearest a query embedding ($1, '[…]'), by cosine distance, with their document. $2 = how many. */
export const NEAREST_CHUNKS = `
SELECT c.document_id AS id, d.title, d.url, c.text, (c.embedding <=> $1::vector) AS distance
FROM rag_chunks c JOIN rag_documents d ON d.id = c.document_id
ORDER BY c.embedding <=> $1::vector
LIMIT $2`;

/** pgvector's text form of a vector. */
export const toVectorLiteral = (vector: number[]) => `[${vector.join(',')}]`;
