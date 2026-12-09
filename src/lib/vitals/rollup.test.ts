import { beforeEach, describe, expect, it } from 'vitest';
import { rate, type MetricName } from './metrics';
import { runDailyJob, startOfPreviousUtcDay } from './rollup';
import { createTestDb } from './testDb';

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const insert = (db: TestDb, receivedAt: string, route: string, device: string, metric: MetricName, value: number) =>
  db.query(
    'INSERT INTO vitals_raw (received_at, route, device, metric, value, rating) VALUES ($1, $2, $3, $4, $5, $6)',
    [receivedAt, route, device, metric, value, rate(metric, value)],
  );

const daily = (db: TestDb, route: string, device: string) =>
  db.query<{ samples: number; p50: number; p75: number; p95: number; good: number; needs_improvement: number; poor: number }>(
    `SELECT samples, p50, p75, p95, good, needs_improvement, poor FROM vitals_daily
     WHERE day = '2026-11-16' AND metric = 'LCP' AND route = $1 AND device = $2`,
    [route, device],
  );

describe('runDailyJob', () => {
  let db: TestDb;
  const now = new Date('2026-11-17T03:00:00Z');

  beforeEach(async () => {
    db = await createTestDb();
    // Yesterday: LCP 1000..4000 on /archive mobile, plus one desktop and one / row.
    for (const value of [1000, 2000, 3000, 4000]) await insert(db, '2026-11-16T12:00:00Z', '/archive', 'mobile', 'LCP', value);
    await insert(db, '2026-11-16T23:59:59Z', '/archive', 'desktop', 'LCP', 5000);
    await insert(db, '2026-11-16T08:00:00Z', '/', 'mobile', 'LCP', 800);
    // Before the window: left out of this run's rollups.
    await insert(db, '2026-11-15T23:59:59Z', '/archive', 'mobile', 'LCP', 9000);
  });

  it('computes percentiles and rating counts per route and device', async () => {
    await runDailyJob(db, now);
    const [row] = await daily(db, '/archive', 'mobile');
    expect(row).toMatchObject({ samples: 4, p50: 2500, p75: 3250, good: 2, needs_improvement: 2, poor: 0 });
    expect(row.p95).toBeCloseTo(3850);
  });

  it('adds all-route and all-device totals', async () => {
    await runDailyJob(db, now);
    expect((await daily(db, '/archive', '*'))[0]).toMatchObject({ samples: 5, poor: 1 });
    expect((await daily(db, '*', 'mobile'))[0]).toMatchObject({ samples: 5, good: 3 });
    expect((await daily(db, '*', '*'))[0]).toMatchObject({ samples: 6, p50: 2500 });
  });

  it('only rolls up from the start of yesterday (UTC)', async () => {
    await runDailyJob(db, now);
    const [{ count }] = await db.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM vitals_daily WHERE day < '2026-11-16'",
    );
    expect(count).toBe(0);
  });

  it('is idempotent', async () => {
    await runDailyJob(db, now);
    const first = await db.query('SELECT * FROM vitals_daily ORDER BY day, route, device, metric');
    await runDailyJob(db, now);
    expect(await db.query('SELECT * FROM vitals_daily ORDER BY day, route, device, metric')).toEqual(first);
  });

  it('updates a day when late rows arrive', async () => {
    await runDailyJob(db, now);
    await insert(db, '2026-11-16T13:00:00Z', '/archive', 'mobile', 'LCP', 4500);
    await runDailyJob(db, now);
    expect((await daily(db, '/archive', 'mobile'))[0]).toMatchObject({ samples: 5, poor: 1 });
  });

  it('prunes raw rows older than 30 days, rate-limit windows older than a day and unanswered approvals', async () => {
    await db.query("INSERT INTO vitals_raw (received_at, route, device, metric, value, rating) VALUES (now() - interval '31 days', '/', 'mobile', 'LCP', 1, 'good')");
    await db.query("INSERT INTO rate_limits VALUES ('k', now() - interval '2 days', 1), ('k', now() - interval '2 hours', 1)");
    await db.query("INSERT INTO agent_approvals VALUES ('old', 'json', '', now() - interval '2 hours'), ('new', 'json', '', now())");
    const result = await runDailyJob(db, new Date());
    expect(result).toMatchObject({ prunedRaw: 1, prunedRateLimits: 1, prunedApprovals: 1 });
    const [{ count }] = await db.query<{ count: number }>('SELECT count(*)::int AS count FROM rate_limits');
    expect(count).toBe(1);
  });

  it('deletes Ask chats a year after their last message, and expired sign-in records', async () => {
    await db.query("INSERT INTO ask_threads (id, last_message_at) VALUES ('old', now() - interval '1 year 1 day'), ('recent', now() - interval '364 days')");
    await db.query(`INSERT INTO ask_messages (thread_id, id, role, parts, text_content) VALUES ('old', 'm', 'user', '[]', 'hi')`);
    await db.query(`INSERT INTO auth_user (id, name, email, "emailVerified") VALUES ('u', 'T', 't@example.com', true)`);
    await db.query(`INSERT INTO auth_session (id, "expiresAt", token, "updatedAt", "userId") VALUES
      ('gone', now() - interval '1 minute', 'a', now(), 'u'), ('live', now() + interval '1 hour', 'b', now(), 'u')`);
    await db.query(`INSERT INTO admin_audit (at, event) VALUES (now() - interval '13 months', 'sign-in'), (now(), 'sign-in')`);
    const result = await runDailyJob(db, new Date());
    expect(result).toMatchObject({ prunedChats: 1, prunedAuth: 2 });
    expect(await db.query('SELECT id FROM ask_threads')).toEqual([{ id: 'recent' }]);
    expect(await db.query('SELECT id FROM ask_messages')).toEqual([]);
    expect(await db.query('SELECT id FROM auth_session')).toEqual([{ id: 'live' }]);
  });
});

describe('startOfPreviousUtcDay', () => {
  it('handles month boundaries', () => {
    expect(startOfPreviousUtcDay(new Date('2026-12-01T03:00:00Z')).toISOString()).toBe('2026-11-30T00:00:00.000Z');
  });
});
