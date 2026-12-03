import type { Db } from './db';
import { PRUNE_RATE_LIMITS, PRUNE_RAW, ROLLUP_DAILY } from './sql';

export interface DailyJobResult {
  since: string;
  prunedRaw: number;
  prunedRateLimits: number;
}

/** UTC midnight at the start of the day before `now`. */
export function startOfPreviousUtcDay(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
}

/**
 * The daily job: recompute yesterday's and today's rollups (yesterday is complete once it runs
 * after midnight UTC; today's partial row is replaced tomorrow), then prune expired rows.
 * Rollups run before pruning, so no raw row is deleted before it's counted.
 */
export async function runDailyJob(db: Db, now = new Date()): Promise<DailyJobResult> {
  const since = startOfPreviousUtcDay(now).toISOString();
  await db.query(ROLLUP_DAILY, [since]);
  const [{ count: prunedRaw }] = await db.query<{ count: number }>(PRUNE_RAW);
  const [{ count: prunedRateLimits }] = await db.query<{ count: number }>(PRUNE_RATE_LIMITS);
  return { since, prunedRaw, prunedRateLimits };
}
