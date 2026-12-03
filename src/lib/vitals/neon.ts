import 'server-only';
import { neon } from '@neondatabase/serverless';
import type { Db } from './db';

let db: Db | null | undefined;

/** The Neon database, or `null` without `DATABASE_URL` (local runs, CI, Lighthouse), where vitals are skipped. */
export function getDb(): Db | null {
  if (db !== undefined) return db;
  const url = process.env.DATABASE_URL;
  if (!url) return (db = null);
  const sql = neon(url);
  return (db = {
    query: <T>(text: string, params?: unknown[]) => sql.query(text, params) as Promise<T[]>,
  });
}
