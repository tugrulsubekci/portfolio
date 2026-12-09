import { beforeEach, describe, expect, it } from 'vitest';
import { TranscriptStore, type TurnRecord } from '@/lib/agent/transcripts';
import { createTestDb } from '@/lib/vitals/testDb';
import { CHATS_PER_PAGE, deleteChat, getChat, likePattern, listAudit, listChats, loadOverview, readPeriod } from './queries';

type Db = Awaited<ReturnType<typeof createTestDb>>;

const qwen = { model: 'alibaba/qwen3.7-flash', ms: 800 };
const gpt = { model: 'openai/gpt-5-mini', ms: 1000 };

const turn = (chatId: string, text: string, overrides: Partial<TurnRecord> = {}): TurnRecord => ({
  chatId,
  question: { id: `q-${chatId}-${text.length}`, text },
  reply: { id: `r-${chatId}-${text.length}`, role: 'assistant', parts: [{ type: 'text', text: `Answer to ${text}` }] },
  outcome: 'done',
  models: [qwen],
  tools: [],
  totalMs: 1500,
  firstWordMs: 900,
  ...overrides,
});

describe('admin queries', () => {
  let db: Db;
  let store: TranscriptStore;
  /** Sets when a chat's last message was, `minutes` ago. */
  const age = (id: string, minutes: number) =>
    db.query(`UPDATE ask_threads SET created_at = now() - make_interval(mins => $2), last_message_at = now() - make_interval(mins => $2) WHERE id = $1`, [
      id,
      minutes,
    ]);

  beforeEach(async () => {
    db = await createTestDb();
    store = new TranscriptStore(db);
  });

  it('lists chats newest first with their first question and flags', async () => {
    await store.save(turn('a', 'What does Tugrul work on now?'));
    await store.save(turn('a', 'And before?'));
    await store.save(turn('b', 'Make me a tughra', { models: [{ ...qwen, error: '429' }, gpt], tools: ['make_tughra'] }));
    await store.save(turn('c', 'Send him a note', { outcome: 'error', error: 'all models failed' }));
    await age('a', 30);
    await age('b', 20);
    await age('c', 10);

    const { chats, next } = await listChats(db, {});
    expect(next).toBeNull();
    expect(chats.map((c) => [c.id, c.firstQuestion, c.turns, c.fellBack, c.failed])).toEqual([
      ['c', 'Send him a note', 1, false, true],
      ['b', 'Make me a tughra', 1, true, false],
      ['a', 'What does Tugrul work on now?', 2, false, false],
    ]);
    expect((await listChats(db, { filter: 'fallback' })).chats.map((c) => c.id)).toEqual(['b']);
    expect((await listChats(db, { filter: 'errors' })).chats.map((c) => c.id)).toEqual(['c']);
    expect((await listChats(db, { filter: 'sent' })).chats).toEqual([]);
    expect((await listChats(db, { filter: 'attention' })).chats.map((c) => c.id)).toEqual(['c', 'b']);
    const latest = await listChats(db, { limit: 2 });
    expect(latest.chats.map((c) => c.id)).toEqual(['c', 'b']);
    expect(latest.next).not.toBeNull();
  });

  it('searches every message, case-insensitively, with % and _ taken literally', async () => {
    await store.save(turn('a', 'Tell me about cardgameshub.io'));
    await store.save(turn('b', 'What is 100% done?'));
    expect((await listChats(db, { search: 'CARDGAMES' })).chats.map((c) => c.id)).toEqual(['a']);
    expect((await listChats(db, { search: 'answer to tell' })).chats.map((c) => c.id)).toEqual(['a']);
    expect((await listChats(db, { search: '100%' })).chats.map((c) => c.id)).toEqual(['b']);
    expect((await listChats(db, { search: '_' })).chats).toEqual([]);
    expect(likePattern('50%_a\\b')).toBe('%50\\%\\_a\\\\b%');
  });

  it('pages with a cursor that neither repeats nor skips a chat', async () => {
    for (let i = 0; i < CHATS_PER_PAGE + 3; i++) {
      await store.save(turn(`chat-${String(i).padStart(2, '0')}`, 'hello'));
      await age(`chat-${String(i).padStart(2, '0')}`, i);
    }
    const first = await listChats(db, {});
    expect(first.chats).toHaveLength(CHATS_PER_PAGE);
    expect(first.next).not.toBeNull();
    const second = await listChats(db, { cursor: first.next! });
    expect(second.next).toBeNull();
    const ids = [...first.chats, ...second.chats].map((c) => c.id);
    expect(new Set(ids).size).toBe(CHATS_PER_PAGE + 3);
    expect(ids[0]).toBe('chat-00');
  });

  it('loads a whole chat in order, and deletes it', async () => {
    await store.save(turn('a', 'First?'));
    await store.save(turn('a', 'Second one?', { tools: ['search_site'] }));
    const chat = await getChat(db, 'a');
    expect(chat?.messages.map((m) => [m.role, m.id])).toEqual([
      ['user', 'q-a-6'],
      ['assistant', 'r-a-6'],
      ['user', 'q-a-11'],
      ['assistant', 'r-a-11'],
    ]);
    expect(chat?.runs.map((r) => [r.messageId, r.answeredBy, r.tools])).toEqual([
      ['r-a-6', 'alibaba/qwen3.7-flash', []],
      ['r-a-11', 'alibaba/qwen3.7-flash', ['search_site']],
    ]);
    expect(await deleteChat(db, 'a')).toBe(true);
    expect(await getChat(db, 'a')).toBeNull();
    expect(await deleteChat(db, 'a')).toBe(false);
  });

  it('sums up the last 30 days, every day included', async () => {
    await store.save(turn('a', 'One', { tools: ['search_site', 'read_post'] }));
    await store.save(turn('b', 'Two', { models: [{ ...qwen, error: '429' }, gpt], tools: ['search_site'] }));
    await store.save(turn('c', 'Three', { question: undefined, approval: 'sent', outcome: 'done' }));
    await store.save(turn('old', 'Old'));
    await age('old', 60 * 24 * 40);
    await db.query(`UPDATE ask_runs SET created_at = now() - interval '40 days' WHERE thread_id = 'old'`);

    const overview = await loadOverview(db);
    expect(overview).toMatchObject({ days: 30, chats: 3, previousChats: 1, questions: 2, messagesSent: 1, replies: 3, medianFirstWordMs: 900 });
    expect(overview.fallbackRate).toBeCloseTo(1 / 3);
    expect(overview.errorRate).toBe(0);
    expect(overview.answeredRate).toBe(1);
    expect(overview.perDay).toHaveLength(30);
    expect((await loadOverview(db, 7)).perDay).toHaveLength(7);
    expect(overview.perDay.at(-1)?.chats).toBe(3);
    expect(overview.models).toEqual([
      { model: 'alibaba/qwen3.7-flash', replies: 2 },
      { model: 'openai/gpt-5-mini', replies: 1 },
    ]);
    expect(overview.tools).toEqual([
      { tool: 'search_site', calls: 2 },
      { tool: 'read_post', calls: 1 },
    ]);
  });

  it('shows an empty window as zeros', async () => {
    expect(await loadOverview(db)).toMatchObject({ chats: 0, replies: 0, fallbackRate: 0, answeredRate: null, medianFirstWordMs: null, models: [] });
  });

  it('counts answered replies out of the finished ones, leaving cancelled ones out', async () => {
    await store.save(turn('a', 'One'));
    await store.save(turn('b', 'Two', { outcome: 'error' }));
    await store.save(turn('c', 'Three', { outcome: 'cancelled' }));
    expect((await loadOverview(db)).answeredRate).toBe(0.5);
  });

  it('reads the period from the URL, falling back to 30 days', () => {
    expect(readPeriod('7')).toBe(7);
    expect(readPeriod('90')).toBe(90);
    expect(readPeriod('31')).toBe(30);
    expect(readPeriod(undefined)).toBe(30);
  });

  it('lists sign-in events newest first', async () => {
    await db.query(`INSERT INTO admin_audit (at, event, detail) VALUES (now() - interval '1 day', 'signed-in', 'Firefox'), (now(), 'signed-out', null)`);
    expect((await listAudit(db)).map((e) => e.event)).toEqual(['signed-out', 'signed-in']);
  });
});
