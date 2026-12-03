import { beforeEach, describe, expect, it } from 'vitest';
import { RATE_LIMIT_PER_MINUTE, ingestVitals, rateLimitKey } from './ingest';
import { createTestDb } from './testDb';

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const beacon = {
  route: '/archive',
  device: 'mobile',
  connection: '4g',
  navType: 'navigate',
  metrics: [
    { name: 'LCP', value: 3100 },
    { name: 'CLS', value: 0.01 },
  ],
};

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://tugrulsubekci.com/api/vitals', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
    headers: {
      host: 'tugrulsubekci.com',
      origin: 'https://tugrulsubekci.com',
      'user-agent': 'Mozilla/5.0 (iPhone)',
      'x-real-ip': '203.0.113.7',
      ...headers,
    },
  });

describe('ingestVitals', () => {
  let db: TestDb;
  const rows = () => db.query('SELECT route, device, connection, nav_type, metric, value, rating FROM vitals_raw ORDER BY metric');

  beforeEach(async () => {
    db = await createTestDb();
  });

  it('stores one row per metric, rated on the server', async () => {
    const response = await ingestVitals(post(beacon), { db, salt: 's' });
    expect(response.status).toBe(204);
    expect(await rows()).toEqual([
      { route: '/archive', device: 'mobile', connection: '4g', nav_type: 'navigate', metric: 'CLS', value: 0.01, rating: 'good' },
      { route: '/archive', device: 'mobile', connection: '4g', nav_type: 'navigate', metric: 'LCP', value: 3100, rating: 'needs-improvement' },
    ]);
  });

  it('accepts and drops beacons when no database is configured', async () => {
    expect((await ingestVitals(post(beacon), { db: null, salt: 's' })).status).toBe(204);
  });

  it('rejects other origins and missing origins', async () => {
    expect((await ingestVitals(post(beacon, { origin: 'https://evil.example' }), { db, salt: 's' })).status).toBe(403);
    const noOrigin = post(beacon);
    noOrigin.headers.delete('origin');
    expect((await ingestVitals(noOrigin, { db, salt: 's' })).status).toBe(403);
    expect(await rows()).toEqual([]);
  });

  it('silently drops bots', async () => {
    const response = await ingestVitals(post(beacon, { 'user-agent': 'Googlebot/2.1' }), { db, salt: 's' });
    expect(response.status).toBe(204);
    expect(await rows()).toEqual([]);
  });

  it('rejects malformed, invalid and oversized bodies', async () => {
    expect((await ingestVitals(post('{nope'), { db, salt: 's' })).status).toBe(400);
    expect((await ingestVitals(post({ ...beacon, route: '/x' }), { db, salt: 's' })).status).toBe(400);
    expect((await ingestVitals(post('x'.repeat(3000)), { db, salt: 's' })).status).toBe(413);
    expect(await rows()).toEqual([]);
  });

  it('rate-limits each visitor per minute', async () => {
    for (let i = 0; i < RATE_LIMIT_PER_MINUTE; i++) {
      expect((await ingestVitals(post(beacon), { db, salt: 's' })).status).toBe(204);
    }
    expect((await ingestVitals(post(beacon), { db, salt: 's' })).status).toBe(429);
    // Another visitor is unaffected.
    expect((await ingestVitals(post(beacon, { 'x-real-ip': '198.51.100.1' }), { db, salt: 's' })).status).toBe(204);
  });

  it('never stores the IP', async () => {
    await ingestVitals(post(beacon), { db, salt: 's' });
    const stored = JSON.stringify(await db.query('SELECT * FROM rate_limits'));
    expect(stored).not.toContain('203.0.113.7');
  });
});

describe('rateLimitKey', () => {
  it('changes with the day and the salt', () => {
    const day1 = new Date('2026-11-17T23:59:00Z');
    const day2 = new Date('2026-11-18T00:01:00Z');
    expect(rateLimitKey('1.2.3.4', 's', day1)).toBe(rateLimitKey('1.2.3.4', 's', new Date('2026-11-17T00:00:00Z')));
    expect(rateLimitKey('1.2.3.4', 's', day1)).not.toBe(rateLimitKey('1.2.3.4', 's', day2));
    expect(rateLimitKey('1.2.3.4', 's', day1)).not.toBe(rateLimitKey('1.2.3.4', 't', day1));
  });
});
