/**
 * The one database call the vitals code needs. Production uses Neon's HTTP driver (`neon.ts`);
 * tests use PGlite (in-process Postgres), so the same SQL runs in both.
 */
export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}
