-- Retrieval for the Ask agent (see docs/adr/0003-site-agent.md): the site's documents, cut into chunks and embedded.
-- Written only by the production build's sync (scripts/rag-sync.ts); read by /api/agent's search_site.
CREATE EXTENSION IF NOT EXISTS vector;

-- One row per document (a post, project, job, degree or page). content_hash covers the text and the chunker
-- version, model the embedding model: when either changes, the sync replaces the document's chunks.
CREATE TABLE rag_documents (
  id text PRIMARY KEY,
  kind text NOT NULL,
  title text NOT NULL,
  url text NOT NULL,
  content_hash text NOT NULL,
  model text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- A document's passages and their embeddings (bge-small-en-v1.5: 384 dimensions, normalized).
CREATE TABLE rag_chunks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id text NOT NULL REFERENCES rag_documents (id) ON DELETE CASCADE,
  chunk_index integer NOT NULL,
  text text NOT NULL,
  embedding vector(384) NOT NULL,
  -- Deferred: REPLACE_DOCUMENT deletes the old chunks and inserts the new ones in one statement, in no set order.
  UNIQUE (document_id, chunk_index) DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX rag_chunks_embedding_idx ON rag_chunks USING hnsw (embedding vector_cosine_ops);
