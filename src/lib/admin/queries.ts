import type { UIMessage } from 'ai';
import type { ModelCall } from '@/lib/agent/timing';
import type { ApprovalOutcome, RunOutcome } from '@/lib/agent/transcripts';
import type { Db } from '@/lib/vitals/db';

/** Chats per page of the list. */
export const CHATS_PER_PAGE = 25;
/** Periods the overview can cover, in days. */
export const OVERVIEW_PERIODS = [7, 30, 90] as const;
export type OverviewPeriod = (typeof OVERVIEW_PERIODS)[number];
/** Days the overview covers unless the URL picks another period. */
export const OVERVIEW_DAYS: OverviewPeriod = 30;

/** Which chats the list shows. `attention`: any chat that sent a message, needed a fallback or failed. */
export const CHAT_FILTERS = ['all', 'attention', 'sent', 'fallback', 'errors'] as const;
export type ChatFilter = (typeof CHAT_FILTERS)[number];

export interface ChatSummary {
  id: string;
  createdAt: Date;
  lastMessageAt: Date;
  turns: number;
  country: string | null;
  sentMessage: boolean;
  /** The visitor's first question. */
  firstQuestion: string | null;
  /** Whether any reply needed a fallback model. */
  fellBack: boolean;
  /** Whether any reply ended in an error. */
  failed: boolean;
}

/** Where the next page starts: just after the last chat shown (newest first). */
export interface ChatCursor {
  lastMessageAt: string;
  id: string;
}

export interface ChatPage {
  chats: ChatSummary[];
  next: ChatCursor | null;
}

/** Escapes `%`, `_` and `\` so search text matches itself in ILIKE. */
export const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

const RUN_FELL_BACK = `EXISTS (SELECT 1 FROM ask_runs r, jsonb_array_elements(r.models) e WHERE r.thread_id = t.id AND e ? 'error')`;
const RUN_FAILED = `EXISTS (SELECT 1 FROM ask_runs r WHERE r.thread_id = t.id AND r.outcome IN ('error', 'failed'))`;

/**
 * Newest chats first, a page at a time: keyset paging on (last message, id), which stays fast however far back you go.
 * $1 search text (ILIKE pattern, matched against every message, trigram-indexed), $2/$3 the cursor, $4 the filter,
 * $5 how many to fetch.
 */
export const LIST_CHATS = `
SELECT t.id, t.created_at, t.last_message_at, t.turns, t.country, t.sent_message,
  (SELECT m.text_content FROM ask_messages m WHERE m.thread_id = t.id AND m.role = 'user' ORDER BY m.created_at LIMIT 1)
    AS first_question,
  ${RUN_FELL_BACK} AS fell_back,
  ${RUN_FAILED} AS failed
FROM ask_threads t
WHERE ($1::text IS NULL OR EXISTS (SELECT 1 FROM ask_messages m WHERE m.thread_id = t.id AND m.text_content ILIKE $1))
  AND ($2::timestamptz IS NULL OR (t.last_message_at, t.id) < ($2::timestamptz, $3::text))
  AND CASE $4::text
    WHEN 'attention' THEN t.sent_message OR ${RUN_FELL_BACK} OR ${RUN_FAILED}
    WHEN 'sent' THEN t.sent_message
    WHEN 'fallback' THEN ${RUN_FELL_BACK}
    WHEN 'errors' THEN ${RUN_FAILED}
    ELSE true
  END
ORDER BY t.last_message_at DESC, t.id DESC
LIMIT $5`;

interface ChatRow {
  id: string;
  created_at: Date | string;
  last_message_at: Date | string;
  turns: number;
  country: string | null;
  sent_message: boolean;
  first_question: string | null;
  fell_back: boolean;
  failed: boolean;
}

const toDate = (value: Date | string) => (value instanceof Date ? value : new Date(value));

/** One page of chats, with the cursor for the next (or `null` on the last page). */
export async function listChats(
  db: Db,
  { search, cursor, filter = 'all', limit = CHATS_PER_PAGE }: { search?: string; cursor?: ChatCursor; filter?: ChatFilter; limit?: number },
): Promise<ChatPage> {
  const rows = await db.query<ChatRow>(LIST_CHATS, [
    search?.trim() ? likePattern(search.trim()) : null,
    cursor?.lastMessageAt ?? null,
    cursor?.id ?? null,
    filter,
    limit + 1,
  ]);
  const chats = rows.slice(0, limit).map((row) => ({
    id: row.id,
    createdAt: toDate(row.created_at),
    lastMessageAt: toDate(row.last_message_at),
    turns: row.turns,
    country: row.country,
    sentMessage: row.sent_message,
    firstQuestion: row.first_question,
    fellBack: row.fell_back,
    failed: row.failed,
  }));
  const last = chats.at(-1);
  return {
    chats,
    next: rows.length > limit && last ? { lastMessageAt: last.lastMessageAt.toISOString(), id: last.id } : null,
  };
}

export interface ChatRun {
  messageId: string;
  createdAt: Date;
  outcome: RunOutcome;
  answeredBy: string | null;
  models: ModelCall[];
  tools: string[];
  approval: ApprovalOutcome | null;
  totalMs: number;
  firstWordMs: number | null;
  error: string | null;
}

export interface ChatDetail {
  id: string;
  createdAt: Date;
  lastMessageAt: Date;
  country: string | null;
  sentMessage: boolean;
  messages: (UIMessage & { createdAt: Date })[];
  runs: ChatRun[];
}

export const GET_CHAT = `SELECT id, created_at, last_message_at, country, sent_message FROM ask_threads WHERE id = $1`;
export const GET_MESSAGES = `SELECT id, role, parts, created_at FROM ask_messages WHERE thread_id = $1 ORDER BY created_at`;
export const GET_RUNS = `
SELECT message_id, created_at, outcome, answered_by, models, tools, approval, total_ms, first_word_ms, error
FROM ask_runs WHERE thread_id = $1 ORDER BY created_at, id`;

/** A whole chat: its messages in order and every reply's run, or `null` if there is none by that id. */
export async function getChat(db: Db, id: string): Promise<ChatDetail | null> {
  const [[thread], messages, runs] = await Promise.all([
    db.query<{ id: string; created_at: Date | string; last_message_at: Date | string; country: string | null; sent_message: boolean }>(
      GET_CHAT,
      [id],
    ),
    db.query<{ id: string; role: 'user' | 'assistant'; parts: UIMessage['parts']; created_at: Date | string }>(GET_MESSAGES, [id]),
    db.query<{
      message_id: string;
      created_at: Date | string;
      outcome: RunOutcome;
      answered_by: string | null;
      models: ModelCall[];
      tools: string[];
      approval: ApprovalOutcome | null;
      total_ms: number;
      first_word_ms: number | null;
      error: string | null;
    }>(GET_RUNS, [id]),
  ]);
  if (!thread) return null;
  return {
    id: thread.id,
    createdAt: toDate(thread.created_at),
    lastMessageAt: toDate(thread.last_message_at),
    country: thread.country,
    sentMessage: thread.sent_message,
    messages: messages.map((m) => ({ id: m.id, role: m.role, parts: m.parts, createdAt: toDate(m.created_at) })),
    runs: runs.map((r) => ({
      messageId: r.message_id,
      createdAt: toDate(r.created_at),
      outcome: r.outcome,
      answeredBy: r.answered_by,
      models: r.models,
      tools: r.tools,
      approval: r.approval,
      totalMs: r.total_ms,
      firstWordMs: r.first_word_ms,
      error: r.error,
    })),
  };
}

/** Deletes a chat (a visitor asked, quoting its id); returns whether there was one. */
export const DELETE_CHAT = `DELETE FROM ask_threads WHERE id = $1 RETURNING id`;

export async function deleteChat(db: Db, id: string): Promise<boolean> {
  return (await db.query(DELETE_CHAT, [id])).length === 1;
}

export interface Overview {
  /** Days covered. */
  days: number;
  chats: number;
  /** Chats started in the `days` before the window, to compare with. */
  previousChats: number;
  questions: number;
  messagesSent: number;
  replies: number;
  /** Share of replies that needed a fallback model, 0–1. */
  fallbackRate: number;
  /** Share of replies that ended in an error, 0–1. */
  errorRate: number;
  /** Share of finished replies (cancelled ones left out) that answered, 0–1; `null` without any. */
  answeredRate: number | null;
  /** Median time to the first word of a reply, ms; `null` without replies. */
  medianFirstWordMs: number | null;
  /** Chats started per day, oldest first, every day of the window (zeros included). */
  perDay: { day: string; chats: number }[];
  /** Which model answered, most first. */
  models: { model: string; replies: number }[];
  /** Tool calls by tool, most first. */
  tools: { tool: string; calls: number }[];
}

export const OVERVIEW_TOTALS = `
SELECT
  (SELECT count(*)::int FROM ask_threads WHERE created_at > now() - make_interval(days => $1)) AS chats,
  (SELECT count(*)::int FROM ask_threads
    WHERE created_at > now() - make_interval(days => $1 * 2) AND created_at <= now() - make_interval(days => $1)) AS previous_chats,
  (SELECT coalesce(sum(turns), 0)::int FROM ask_threads WHERE created_at > now() - make_interval(days => $1)) AS questions,
  (SELECT count(*)::int FROM ask_runs WHERE approval = 'sent' AND created_at > now() - make_interval(days => $1)) AS messages_sent,
  count(*)::int AS replies,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM jsonb_array_elements(r.models) e WHERE e ? 'error'))::int AS fell_back,
  count(*) FILTER (WHERE outcome IN ('error', 'failed'))::int AS errors,
  count(*) FILTER (WHERE outcome IN ('done', 'paused'))::int AS answered,
  count(*) FILTER (WHERE outcome <> 'cancelled')::int AS finished,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY first_word_ms) AS median_first_word_ms
FROM ask_runs r WHERE created_at > now() - make_interval(days => $1)`;

export const OVERVIEW_PER_DAY = `
SELECT to_char(d.day, 'YYYY-MM-DD') AS day, count(t.id)::int AS chats
FROM generate_series((now() AT TIME ZONE 'UTC')::date - ($1 - 1), (now() AT TIME ZONE 'UTC')::date, interval '1 day') AS d(day)
LEFT JOIN ask_threads t ON (t.created_at AT TIME ZONE 'UTC')::date = d.day
GROUP BY d.day ORDER BY d.day`;

export const OVERVIEW_MODELS = `
SELECT answered_by AS model, count(*)::int AS replies FROM ask_runs
WHERE answered_by IS NOT NULL AND created_at > now() - make_interval(days => $1)
GROUP BY answered_by ORDER BY replies DESC, model`;

export const OVERVIEW_TOOLS = `
SELECT tool, count(*)::int AS calls FROM ask_runs, unnest(tools) AS tool
WHERE created_at > now() - make_interval(days => $1)
GROUP BY tool ORDER BY calls DESC, tool`;

/** The period an `?days=` value names, or the default for anything else. */
export const readPeriod = (value: string | undefined): OverviewPeriod =>
  OVERVIEW_PERIODS.find((days) => String(days) === value) ?? OVERVIEW_DAYS;

/** The dashboard's numbers for the last `days` days (UTC). */
export async function loadOverview(db: Db, days = OVERVIEW_DAYS): Promise<Overview> {
  const [[totals], perDay, models, tools] = await Promise.all([
    db.query<{
      chats: number;
      previous_chats: number;
      questions: number;
      messages_sent: number;
      replies: number;
      fell_back: number;
      errors: number;
      answered: number;
      finished: number;
      median_first_word_ms: number | null;
    }>(OVERVIEW_TOTALS, [days]),
    db.query<{ day: string; chats: number }>(OVERVIEW_PER_DAY, [days]),
    db.query<{ model: string; replies: number }>(OVERVIEW_MODELS, [days]),
    db.query<{ tool: string; calls: number }>(OVERVIEW_TOOLS, [days]),
  ]);
  const share = (n: number) => (totals.replies ? n / totals.replies : 0);
  return {
    days,
    chats: totals.chats,
    previousChats: totals.previous_chats,
    questions: totals.questions,
    messagesSent: totals.messages_sent,
    replies: totals.replies,
    fallbackRate: share(totals.fell_back),
    errorRate: share(totals.errors),
    answeredRate: totals.finished ? totals.answered / totals.finished : null,
    medianFirstWordMs: totals.median_first_word_ms === null ? null : Math.round(Number(totals.median_first_word_ms)),
    perDay,
    models,
    tools,
  };
}

export interface AuditEntry {
  at: Date;
  event: string;
  detail: string | null;
}

export const LIST_AUDIT = `SELECT at, event, detail FROM admin_audit ORDER BY at DESC LIMIT $1`;

/** The latest sign-in events, newest first. */
export async function listAudit(db: Db, limit = 50): Promise<AuditEntry[]> {
  const rows = await db.query<{ at: Date | string; event: string; detail: string | null }>(LIST_AUDIT, [limit]);
  return rows.map((row) => ({ at: toDate(row.at), event: row.event, detail: row.detail }));
}
