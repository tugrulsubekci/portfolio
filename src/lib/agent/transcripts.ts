import type { UIMessage } from 'ai';
import type { Db } from '@/lib/vitals/db';
import type { ModelCall } from './timing';

/** How a reply ended, as `ask_runs.outcome` keeps it. */
export type RunOutcome = 'done' | 'paused' | 'error' | 'cancelled' | 'failed';

/** What the visitor chose on a message to Tugrul: `ask_runs.approval`. */
export type ApprovalOutcome = 'sent' | 'declined' | 'over-limit';

/** One reply, with the question that asked for it, ready to be kept (`db/migrations/0004_ask_transcripts.sql`). */
export interface TurnRecord {
  /** The chat's id (`useChat`'s), naming the conversation. */
  chatId: string;
  /** The visitor's new question; absent when the reply resumed after Send or Don't send. */
  question?: { id: string; text: string };
  /** The reply as the visitor's chat built it from the stream. */
  reply: UIMessage;
  outcome: RunOutcome;
  models: ModelCall[];
  tools: string[];
  approval?: ApprovalOutcome;
  totalMs: number;
  firstWordMs?: number;
  error?: string;
  /** Two-letter country from the request's geolocation, if any. */
  country?: string | null;
}

/** Tool output longer than this (as JSON) is cut: the dashboard shows that it was. */
export const MAX_STORED_OUTPUT_CHARS = 8_000;

const SEND_MESSAGE = 'send_message';

type Part = UIMessage['parts'][number];

const isTool = (part: Part): part is Extract<Part, { toolCallId: string }> => 'toolCallId' in part;
const toolName = (part: Extract<Part, { toolCallId: string }>) =>
  'toolName' in part ? part.toolName : part.type.replace(/^tool-/, '');

/**
 * A reply's parts as they are kept: a `send_message` call loses the visitor's email address (the email in Tugrul's
 * inbox is the only copy), and tool output too long to be worth keeping is replaced by a note that it was cut.
 */
export function storedParts(parts: Part[]): Part[] {
  return parts.map((part) => {
    if (!isTool(part)) return part;
    let kept: Part = part;
    if (toolName(part) === SEND_MESSAGE && part.input && typeof part.input === 'object' && 'email' in part.input) {
      const input = { ...(part.input as Record<string, unknown>) };
      delete input.email;
      kept = { ...kept, input } as Part;
    }
    if ('output' in kept && kept.output !== undefined && JSON.stringify(kept.output).length > MAX_STORED_OUTPUT_CHARS) {
      kept = { ...kept, output: { truncated: true } } as Part;
    }
    return kept;
  });
}

/** A message's text, for search: what the visitor typed, or the reply's words. */
export const messageText = (parts: Part[]) =>
  parts
    .flatMap((part) => (part.type === 'text' ? [part.text] : []))
    .join('\n')
    .trim();

/** The model whose answer the visitor got: the last call that didn't fail. */
export const answeredBy = (models: ModelCall[]) => models.findLast((call) => !call.error)?.model ?? null;

/**
 * Keeps a reply in one statement (one round trip): the chat (created, or its last-message time and question count
 * moved on), the visitor's question, the reply (replacing the paused version of it after Send or Don't send), and
 * the run. Postgres runs every data-modifying CTE, and checks foreign keys once the statement ends, so the messages
 * and the run can refer to the chat row inserted beside them.
 */
export const SAVE_TURN = `
WITH thread AS (
  INSERT INTO ask_threads AS t (id, country, turns, sent_message) VALUES ($1, $2, $3, $4)
  ON CONFLICT (id) DO UPDATE SET
    last_message_at = now(),
    turns = t.turns + EXCLUDED.turns,
    sent_message = t.sent_message OR EXCLUDED.sent_message,
    country = coalesce(t.country, EXCLUDED.country)
  RETURNING id
), messages AS (
  INSERT INTO ask_messages (thread_id, id, role, parts, text_content, created_at)
  SELECT (SELECT id FROM thread), m.value->>'id', m.value->>'role', m.value->'parts', m.value->>'text',
    now() + m.ord * interval '1 microsecond'
  FROM jsonb_array_elements($5::jsonb) WITH ORDINALITY AS m(value, ord)
  ON CONFLICT (thread_id, id) DO UPDATE SET parts = EXCLUDED.parts, text_content = EXCLUDED.text_content
)
INSERT INTO ask_runs (thread_id, message_id, outcome, answered_by, models, tools, approval, total_ms, first_word_ms, error)
SELECT (SELECT id FROM thread), $6, $7, $8, $9::jsonb, $10::text[], $11, $12, $13, $14`;

/** The kept parts of one message, to continue a reply that paused for Send or Don't send. */
export const LOAD_MESSAGE = `SELECT parts FROM ask_messages WHERE thread_id = $1 AND id = $2`;

/**
 * Ask chats, kept for the owner's dashboard. Only production keeps them (the route passes no store elsewhere: every
 * environment shares the production database).
 */
export class TranscriptStore {
  constructor(private db: Db) {}

  async save(turn: TurnRecord) {
    const messages = [
      ...(turn.question
        ? [{ id: turn.question.id, role: 'user', parts: [{ type: 'text', text: turn.question.text }], text: turn.question.text }]
        : []),
      { id: turn.reply.id, role: 'assistant', parts: storedParts(turn.reply.parts), text: messageText(turn.reply.parts) },
    ];
    await this.db.query(SAVE_TURN, [
      turn.chatId,
      turn.country ?? null,
      turn.question ? 1 : 0,
      turn.approval === 'sent',
      JSON.stringify(messages),
      turn.reply.id,
      turn.outcome,
      answeredBy(turn.models),
      JSON.stringify(turn.models),
      turn.tools,
      turn.approval ?? null,
      Math.round(turn.totalMs),
      turn.firstWordMs === undefined ? null : Math.round(turn.firstWordMs),
      turn.error?.slice(0, 500) ?? null,
    ]);
  }

  /** A reply's kept parts (the paused version, before the visitor answered), or `null` if it wasn't kept. */
  async load(chatId: string, messageId: string): Promise<UIMessage['parts'] | null> {
    const [row] = await this.db.query<{ parts: UIMessage['parts'] }>(LOAD_MESSAGE, [chatId, messageId]);
    return row?.parts ?? null;
  }
}

/** How long a chat is kept after its last message (the privacy page says so). */
export const CHAT_RETENTION = '1 year';

/** Deletes chats whose last message is older than `CHAT_RETENTION` (with their messages and runs); returns how many. */
export const PRUNE_CHATS = `
WITH deleted AS (DELETE FROM ask_threads WHERE last_message_at < now() - interval '${CHAT_RETENTION}' RETURNING 1)
SELECT count(*)::int AS count FROM deleted`;
