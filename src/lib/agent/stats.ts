import type { Db } from '@/lib/vitals/db';
import { MIN_SAMPLES, SLO_WINDOW_DAYS } from '@/lib/vitals/slo';

/**
 * Public totals for the Ask agent on /stats, over the same 28 days as the vitals. Only counts and timings from
 * `ask_threads` / `ask_runs`: never what anyone asked, nor where they asked from.
 */
export interface AskStats {
  windowDays: number;
  /** Conversations started in the window. */
  chats: number;
  /** Questions asked in those conversations. */
  questions: number;
  /** Replies the agent gave or tried to give (a reply paused for Send counts once). */
  replies: number;
  /** Share of finished replies that ended with an answer rather than an error; null under `MIN_SAMPLES` replies. */
  answeredShare: number | null;
  /** p75 time from the question to the first word of the answer, in ms; null under `MIN_SAMPLES` replies. */
  firstWordP75: number | null;
  /** Messages visitors chose to send to Tugrul. */
  messagesSent: number;
  /** How many replies used each tool, most used first. */
  tools: { name: string; replies: number }[];
  /** How many replies each model gave, most first. */
  models: { name: string; replies: number }[];
}

export const EMPTY_ASK_STATS: AskStats = {
  windowDays: SLO_WINDOW_DAYS,
  chats: 0,
  questions: 0,
  replies: 0,
  answeredShare: null,
  firstWordP75: null,
  messagesSent: 0,
  tools: [],
  models: [],
};

const SINCE = `now() - make_interval(days => $1::int)`;

/** A reply is one assistant message; a reply paused for Send has two runs, so replies count message ids. */
export const ASK_SUMMARY = `
  SELECT
    (SELECT count(*) FROM ask_threads WHERE created_at >= ${SINCE})::int AS chats,
    (SELECT coalesce(sum(turns), 0) FROM ask_threads WHERE created_at >= ${SINCE})::int AS questions,
    (SELECT count(*) FROM ask_threads WHERE created_at >= ${SINCE} AND sent_message)::int AS messages_sent,
    count(DISTINCT (thread_id, message_id))::int AS replies,
    count(*) FILTER (WHERE outcome IN ('done', 'paused'))::int AS answered,
    count(*) FILTER (WHERE outcome IN ('done', 'paused', 'error', 'failed'))::int AS finished,
    percentile_cont(0.75) WITHIN GROUP (ORDER BY first_word_ms) AS first_word_p75
  FROM ask_runs
  WHERE created_at >= ${SINCE}`;

export const ASK_TOOLS = `
  SELECT tool AS name, count(DISTINCT (thread_id, message_id))::int AS replies
  FROM ask_runs, unnest(tools) AS tool
  WHERE created_at >= ${SINCE}
  GROUP BY tool
  ORDER BY replies DESC, tool`;

export const ASK_MODELS = `
  SELECT answered_by AS name, count(DISTINCT (thread_id, message_id))::int AS replies
  FROM ask_runs
  WHERE created_at >= ${SINCE} AND answered_by IS NOT NULL
  GROUP BY answered_by
  ORDER BY replies DESC, answered_by`;

interface SummaryRow {
  chats: number;
  questions: number;
  messages_sent: number;
  replies: number;
  answered: number;
  finished: number;
  first_word_p75: number | null;
}

/** The Ask totals for /stats. Ratios and timings stay null until there are `MIN_SAMPLES` replies. */
export async function loadAskStats(db: Db, windowDays = SLO_WINDOW_DAYS): Promise<AskStats> {
  const [[summary], tools, models] = await Promise.all([
    db.query<SummaryRow>(ASK_SUMMARY, [windowDays]),
    db.query<{ name: string; replies: number }>(ASK_TOOLS, [windowDays]),
    db.query<{ name: string; replies: number }>(ASK_MODELS, [windowDays]),
  ]);
  const enough = summary.replies >= MIN_SAMPLES;
  return {
    windowDays,
    chats: summary.chats,
    questions: summary.questions,
    replies: summary.replies,
    answeredShare: enough && summary.finished ? summary.answered / summary.finished : null,
    firstWordP75: enough && summary.first_word_p75 !== null ? Math.round(Number(summary.first_word_p75)) : null,
    messagesSent: summary.messages_sent,
    tools,
    models,
  };
}
