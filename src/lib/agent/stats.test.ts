import { beforeEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/lib/vitals/testDb';
import { MIN_SAMPLES } from '@/lib/vitals/slo';
import { EMPTY_ASK_STATS, loadAskStats } from './stats';

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const thread = (db: TestDb, id: string, ageDays: number, turns: number, sent = false) =>
  db.query(
    `INSERT INTO ask_threads (id, created_at, last_message_at, turns, sent_message)
     VALUES ($1, now() - make_interval(days => $2::int), now(), $3, $4)`,
    [id, ageDays, turns, sent],
  );

interface Run {
  thread: string;
  message: string;
  ageDays?: number;
  outcome?: string;
  model?: string | null;
  tools?: string[];
  firstWordMs?: number | null;
}

const run = (db: TestDb, { thread, message, ageDays = 1, outcome = 'done', model = 'a/model', tools = [], firstWordMs = 1000 }: Run) =>
  db.query(
    `INSERT INTO ask_runs (thread_id, message_id, created_at, outcome, answered_by, tools, total_ms, first_word_ms)
     VALUES ($1, $2, now() - make_interval(days => $3::int), $4, $5, $6, 2000, $7)`,
    [thread, message, ageDays, outcome, model, tools, firstWordMs],
  );

describe('loadAskStats', () => {
  let db: TestDb;

  beforeEach(async () => {
    db = await createTestDb();
  });

  it('is empty without chats', async () => {
    expect(await loadAskStats(db)).toEqual(EMPTY_ASK_STATS);
  });

  it('counts chats, questions, replies, tools and models in the window', async () => {
    await thread(db, 't1', 1, 2, true);
    await thread(db, 't2', 3, 1);
    await thread(db, 'old', 40, 5);
    await run(db, { thread: 't1', message: 'm1', tools: ['search_site', 'read_post'] });
    // Paused for Send, then resumed: two runs, one reply.
    await run(db, { thread: 't1', message: 'm2', outcome: 'paused', tools: ['send_message'] });
    await run(db, { thread: 't1', message: 'm2', tools: ['send_message'] });
    await run(db, { thread: 't2', message: 'm3', model: 'b/model', tools: ['search_site'] });
    await run(db, { thread: 'old', message: 'm4', ageDays: 40, tools: ['make_tughra'] });

    const stats = await loadAskStats(db);
    expect(stats).toMatchObject({ chats: 2, questions: 3, replies: 3, messagesSent: 1 });
    expect(stats.tools).toEqual([
      { name: 'search_site', replies: 2 },
      { name: 'read_post', replies: 1 },
      { name: 'send_message', replies: 1 },
    ]);
    expect(stats.models).toEqual([
      { name: 'a/model', replies: 2 },
      { name: 'b/model', replies: 1 },
    ]);
  });

  it(`keeps the answered share and first-word p75 back until ${MIN_SAMPLES} replies`, async () => {
    await thread(db, 't', 1, MIN_SAMPLES);
    for (let i = 0; i < MIN_SAMPLES - 1; i++) await run(db, { thread: 't', message: `m${i}`, firstWordMs: 1000 + i * 100 });
    expect(await loadAskStats(db)).toMatchObject({ answeredShare: null, firstWordP75: null });

    await run(db, { thread: 't', message: 'failed', outcome: 'failed', model: null, firstWordMs: null });
    await run(db, { thread: 't', message: 'stopped', outcome: 'cancelled' });
    const stats = await loadAskStats(db);
    // Cancelled replies are the visitor's choice, not a failure: 19 answered of 20 finished.
    expect(stats.answeredShare).toBe((MIN_SAMPLES - 1) / MIN_SAMPLES);
    expect(stats.firstWordP75).toBeGreaterThan(1000);
  });
});
