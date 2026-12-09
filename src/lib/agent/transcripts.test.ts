import type { UIMessage } from 'ai';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/lib/vitals/testDb';
import { MAX_STORED_OUTPUT_CHARS, TranscriptStore, answeredBy, messageText, storedParts, type TurnRecord } from './transcripts';

type Db = Awaited<ReturnType<typeof createTestDb>>;

const reply = (id: string, parts: UIMessage['parts']): UIMessage => ({ id, role: 'assistant', parts });

const turn = (overrides: Partial<TurnRecord> = {}): TurnRecord => ({
  chatId: 'chat-1',
  question: { id: 'q1', text: 'What does Tugrul work on now?' },
  reply: reply('r1', [{ type: 'text', text: 'He builds card games.' }]),
  outcome: 'done',
  models: [
    { model: 'alibaba/qwen3.7-flash', ms: 900, error: '429 rate limited' },
    { model: 'openai/gpt-5-mini', ms: 1200, firstTokenMs: 400, inputTokens: 2000, outputTokens: 80 },
  ],
  tools: ['search_site'],
  totalMs: 1850.4,
  firstWordMs: 1100,
  country: 'GB',
  ...overrides,
});

const sendMessagePart = (output: unknown) =>
  ({
    type: 'dynamic-tool',
    toolName: 'send_message',
    toolCallId: 'call-1',
    state: 'output-available',
    input: { message: 'Hello from Ada', name: 'Ada', email: 'ada@example.com' },
    output,
  }) as UIMessage['parts'][number];

describe('storedParts', () => {
  it('drops the visitor’s email address from a message to Tugrul', () => {
    const [part] = storedParts([sendMessagePart({ sent: true })]);
    expect(part).toMatchObject({ input: { message: 'Hello from Ada', name: 'Ada' }, output: { sent: true } });
    expect(JSON.stringify(part)).not.toContain('ada@example.com');
  });

  it('cuts tool output too long to keep, and keeps the rest as it was', () => {
    const long = { svg: 'x'.repeat(MAX_STORED_OUTPUT_CHARS) };
    const search = { type: 'dynamic-tool', toolName: 'search_site', toolCallId: 'c2', state: 'output-available', input: {}, output: long };
    const text = { type: 'text', text: 'Here it is.' };
    const [cut, kept] = storedParts([search, text] as UIMessage['parts']);
    expect(cut).toMatchObject({ output: { truncated: true } });
    expect(kept).toEqual(text);
  });
});

describe('messageText', () => {
  it('joins the text parts and skips the rest', () => {
    expect(messageText([{ type: 'text', text: 'One' }, sendMessagePart({}), { type: 'text', text: 'Two' }])).toBe('One\nTwo');
  });
});

describe('answeredBy', () => {
  it('names the last model that didn’t fail, or none', () => {
    expect(answeredBy(turn().models)).toBe('openai/gpt-5-mini');
    expect(answeredBy([{ model: 'a', ms: 1, error: 'down' }])).toBeNull();
  });
});

describe('TranscriptStore', () => {
  let db: Db;
  let store: TranscriptStore;
  beforeEach(async () => {
    db = await createTestDb();
    store = new TranscriptStore(db);
  });

  it('keeps the chat, the question, the reply and the run in one go', async () => {
    await store.save(turn());
    const [thread] = await db.query<{ turns: number; country: string; sent_message: boolean }>('SELECT * FROM ask_threads');
    expect(thread).toMatchObject({ turns: 1, country: 'GB', sent_message: false });
    const messages = await db.query<{ id: string; role: string; text_content: string }>(
      'SELECT id, role, text_content FROM ask_messages ORDER BY created_at',
    );
    expect(messages).toEqual([
      { id: 'q1', role: 'user', text_content: 'What does Tugrul work on now?' },
      { id: 'r1', role: 'assistant', text_content: 'He builds card games.' },
    ]);
    const [run] = await db.query('SELECT message_id, outcome, answered_by, tools, total_ms, first_word_ms FROM ask_runs');
    expect(run).toEqual({
      message_id: 'r1',
      outcome: 'done',
      answered_by: 'openai/gpt-5-mini',
      tools: ['search_site'],
      total_ms: 1850,
      first_word_ms: 1100,
    });
  });

  it('adds later questions to the same chat, in order', async () => {
    await store.save(turn());
    await store.save(turn({ question: { id: 'q2', text: 'And before that?' }, reply: reply('r2', [{ type: 'text', text: 'Sugar.' }]) }));
    const [thread] = await db.query<{ turns: number }>('SELECT turns FROM ask_threads');
    expect(thread.turns).toBe(2);
    const ids = await db.query<{ id: string }>('SELECT id FROM ask_messages ORDER BY created_at');
    expect(ids.map((m) => m.id)).toEqual(['q1', 'r1', 'q2', 'r2']);
  });

  it('replaces a paused reply with its finished version, without counting a new question', async () => {
    const paused = reply('r1', [sendMessagePart(undefined)]);
    await store.save(turn({ reply: paused, outcome: 'paused' }));
    expect(await store.load('chat-1', 'r1')).toEqual(storedParts(paused.parts));

    const finished = reply('r1', [sendMessagePart({ sent: true }), { type: 'text', text: 'Sent.' }]);
    await store.save(turn({ question: undefined, reply: finished, approval: 'sent' }));
    const [thread] = await db.query<{ turns: number; sent_message: boolean }>('SELECT turns, sent_message FROM ask_threads');
    expect(thread).toEqual({ turns: 1, sent_message: true });
    const [message] = await db.query<{ text_content: string }>(`SELECT text_content FROM ask_messages WHERE id = 'r1'`);
    expect(message.text_content).toBe('Sent.');
    expect(await db.query('SELECT approval FROM ask_runs ORDER BY id')).toEqual([{ approval: null }, { approval: 'sent' }]);
  });

  it('finds nothing to continue for a reply it never kept', async () => {
    expect(await store.load('chat-1', 'nope')).toBeNull();
  });

  it('deletes a chat’s messages and runs with it', async () => {
    await store.save(turn());
    await db.query('DELETE FROM ask_threads');
    expect(await db.query('SELECT 1 FROM ask_messages UNION ALL SELECT 1 FROM ask_runs')).toEqual([]);
  });
});
