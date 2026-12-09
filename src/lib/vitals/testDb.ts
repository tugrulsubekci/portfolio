import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { vector } from '@electric-sql/pglite-pgvector';
import type { Db } from './db';

const MIGRATIONS = join(process.cwd(), 'db', 'migrations');

/** Test helper: an in-process Postgres (PGlite, with pgvector and pg_trgm) with every migration applied, behind the `Db` interface. */
export async function createTestDb(): Promise<Db & { pg: PGlite }> {
  const pg = new PGlite({ extensions: { vector, pg_trgm } });
  for (const file of readdirSync(MIGRATIONS).filter((name) => name.endsWith('.sql')).sort()) {
    await pg.exec(readFileSync(join(MIGRATIONS, file), 'utf8'));
  }
  return {
    pg,
    query: async <T>(text: string, params?: unknown[]) => (await pg.query<T>(text, params)).rows,
  };
}
