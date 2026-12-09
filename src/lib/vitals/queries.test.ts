import { beforeEach, describe, expect, it } from 'vitest';
import { rate, type MetricName } from './metrics';
import { EMPTY_STATS, loadStats } from './queries';
import { createTestDb } from './testDb';

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const insert = (db: TestDb, ageDays: number, route: string, device: string, metric: MetricName, value: number) =>
  db.query(
    `INSERT INTO vitals_raw (received_at, route, device, metric, value, rating)
     VALUES (now() - make_interval(days => $1::int), $2, $3, $4, $5, $6)`,
    [ageDays, route, device, metric, value, rate(metric, value)],
  );

describe('loadStats', () => {
  let db: TestDb;

  beforeEach(async () => {
    db = await createTestDb();
  });

  it('is empty without data', async () => {
    expect(await loadStats(db)).toEqual(EMPTY_STATS);
    expect(EMPTY_STATS.views).toBe(0);
    expect(EMPTY_STATS.byRoute).toEqual([]);
  });

  it('summarises the 28-day window overall, per route and per device', async () => {
    for (const value of [1000, 2000, 3000, 4000]) await insert(db, 1, '/archive', 'mobile', 'LCP', value);
    await insert(db, 2, '/', 'desktop', 'LCP', 800);
    await insert(db, 2, '/', 'desktop', 'TTFB', 90);
    await insert(db, 2, '/', 'desktop', 'INP', 64);
    // Outside the window.
    await insert(db, 29, '/', 'desktop', 'LCP', 9000);

    const stats = await loadStats(db);
    expect(stats.overall.LCP).toEqual({ samples: 5, p75: 3000, good: 3 });
    expect(stats.overall.FCP).toEqual({ samples: 0, p75: null, good: 0 });
    expect(stats.views).toBe(5);

    // Routes keep the ROUTES order and skip those without data.
    expect(stats.byRoute.map((row) => [row.key, row.views])).toEqual([
      ['/', 1],
      ['/archive', 4],
    ]);
    expect(stats.byRoute[1].metrics.LCP).toEqual({ samples: 4, p75: 3250, good: 2 });
    expect(stats.byRoute[1].metrics.INP).toEqual({ samples: 0, p75: null, good: 0 });

    expect(stats.byDevice.map((row) => row.key)).toEqual(['mobile', 'desktop']);
    expect(stats.byDevice[1].metrics.INP).toEqual({ samples: 1, p75: 64, good: 1 });
  });

  it('reads the trend from complete days of the all-route, all-device rollups', async () => {
    await db.query(
      `INSERT INTO vitals_daily (day, route, device, metric, samples, p50, p75, p95, good, needs_improvement, poor) VALUES
       ((now() AT TIME ZONE 'UTC')::date - 2, '*', '*', 'LCP', 10, 1, 1500, 1, 10, 0, 0),
       ((now() AT TIME ZONE 'UTC')::date - 1, '*', '*', 'LCP', 10, 1, 1700, 1, 10, 0, 0),
       ((now() AT TIME ZONE 'UTC')::date, '*', '*', 'LCP', 3, 1, 9999, 1, 3, 0, 0),
       ((now() AT TIME ZONE 'UTC')::date - 1, '/', '*', 'LCP', 10, 1, 1200, 1, 10, 0, 0),
       ((now() AT TIME ZONE 'UTC')::date - 1, '*', '*', 'TTFB', 10, 1, 100, 1, 10, 0, 0)`,
    );
    const { trend } = await loadStats(db);
    expect(trend.LCP.map((point) => point.p75)).toEqual([1500, 1700]);
    expect(trend.LCP[0]).toMatchObject({ samples: 10 });
    expect(trend.LCP[0].day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(trend.INP).toEqual([]);
  });
});
