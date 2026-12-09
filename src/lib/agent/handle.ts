import { toBaseMessages, toUIMessageStream } from '@ai-sdk/langchain';
import { AIMessage } from '@langchain/core/messages';
import { Command } from '@langchain/langgraph';
import type { Decision, HITLRequest } from 'langchain';
import { createUIMessageStreamResponse, readUIMessageStream, type UIMessage, type UIMessageChunk } from 'ai';
import { BOT_UA, clientIp, isSameOrigin, rateLimitKey, readJson } from '@/lib/http';
import type { Db } from '@/lib/vitals/db';
import { HIT_DAILY_LIMIT, HIT_RATE_LIMIT } from '@/lib/vitals/sql';
import type { createSiteAgent } from './agent';
import type { ApprovalStore } from './approvals';
import { RequestTimer } from './timing';
import type { ApprovalOutcome, RunOutcome, TranscriptStore } from './transcripts';
import { TURNSTILE_HEADER, type HumanCheck } from './turnstile';
import {
  AGENT_RATE_LIMIT_PER_MINUTE,
  AGENT_TIMEOUT_MS,
  MAX_REQUEST_BYTES,
  MESSAGES_PER_DAY,
  agentRequestSchema,
  approvalResponses,
  type ApprovalResponse,
} from './request';

type SiteAgent = Pick<ReturnType<typeof createSiteAgent>, 'stream' | 'graph'>;

export interface AgentDeps {
  /** `null` when no model is configured: the route answers 503. */
  agent: SiteAgent | null;
  /** `null` without a database (local runs, previews, CI): no rate limit. */
  db: Db | null;
  salt: string;
  /** Keeps turns that paused for the visitor's approval: the agent's checkpointer. Without it nothing can resume. */
  approvals?: ApprovalStore | null;
  /** Keeps every turn for the owner's dashboard; `null` or absent keeps nothing (everywhere but production). */
  transcripts?: TranscriptStore | null;
  /** Turnstile's bot check; `null` or absent turns it off (no keys: local runs, CI). */
  humanCheck?: HumanCheck | null;
  now?: Date;
  /** Times the turn; the route starts it before building the agent, so a new instance's build is counted. */
  timer?: RequestTimer;
  /** Where the turn's timeline goes once the reply ends (default: the function log). */
  log?: (timeline: string) => void;
}

const empty = (status: number) => new Response(null, { status });

/** What the agent hears when the visitor chooses Don't send. */
export const DECLINED = 'The visitor chose not to send it. Nothing was sent.';
/** What the agent hears when the visitor chose Send but has already sent today's messages. */
export const OVER_LIMIT = `Not sent: this visitor has already sent ${MESSAGES_PER_DAY} messages today. Point them to the contact links on the site instead.`;

/**
 * Handles a chat turn from the Ask panel: origin check, bot filter, size limit, validation, per-visitor rate limit,
 * Turnstile, then runs the agent and streams its reply (text and tool results) in the AI SDK's UI message format.
 *
 * Each turn is a new LangGraph thread, named by the reply's message id. A turn that pauses for the visitor's approval
 * (`send_message`) is kept by `approvals`; the chat then sends the reply back with the visitor's answer, and that
 * thread resumes from where it stopped.
 */
export async function handleAgentRequest(
  request: Request,
  { agent, db, salt, approvals, transcripts, humanCheck, now = new Date(), timer = new RequestTimer(), log = console.info }: AgentDeps,
): Promise<Response> {
  const checks = performance.now();
  if (!isSameOrigin(request)) return empty(403);
  if (BOT_UA.test(request.headers.get('user-agent') ?? '')) return empty(403);

  const body = await readJson(request, MAX_REQUEST_BYTES);
  if ('status' in body) return empty(body.status);
  const parsed = agentRequestSchema.safeParse(body.json);
  if (!parsed.success) return empty(400);
  timer.add('request checks', checks);

  if (db) {
    const key = rateLimitKey(clientIp(request), `agent:${salt}`, now);
    const [{ count }] = await timer.time('rate limit (Neon)', () => db.query<{ count: number }>(HIT_RATE_LIMIT, [key]));
    if (count > AGENT_RATE_LIMIT_PER_MINUTE) return empty(429);
  }
  if (!agent) return empty(503);
  // After the rate limit, so a flood doesn't turn into a flood of calls to Cloudflare.
  if (humanCheck) {
    const human = await timer.time('turnstile', () => humanCheck(request.headers.get(TURNSTILE_HEADER), clientIp(request)));
    if (!human) return empty(401);
  }

  const last = parsed.data.messages.at(-1)!;
  let input: { messages: Awaited<ReturnType<typeof toBaseMessages>> } | Command;
  let threadId: string;
  let answered = new Set<string>();
  let approval: ApprovalOutcome | undefined;
  let resumedParts: UIMessage['parts'] | null = null;
  // The chat's id names the conversation in the dashboard; every reply in it carries the same one.
  const chatId = parsed.data.id ?? crypto.randomUUID();
  if (last.role === 'assistant') {
    // The visitor answered an approval: resume that turn, once. A replayed or expired answer finds nothing.
    threadId = last.id;
    if (!approvals || !(await timer.time('take paused turn', () => approvals.take(threadId)))) return empty(409);
    const underLimit = async () => {
      if (!db) return true;
      const key = rateLimitKey(clientIp(request), `message:${salt}`, now);
      const [{ count }] = await db.query<{ count: number }>(HIT_DAILY_LIMIT, [key]);
      return count <= MESSAGES_PER_DAY;
    };
    const answers = approvalResponses(last);
    answered = new Set(answers.map((a) => a.toolCallId));
    const decisions = await decide(agent, threadId, answers, underLimit);
    if (!decisions) {
      await approvals.discard(threadId);
      return empty(400);
    }
    approval = approvalOutcome(decisions);
    input = new Command({ resume: { decisions } });
    // The reply as it was kept when it paused: the resumed stream continues it.
    resumedParts = (await transcripts?.load(chatId, threadId).catch(() => null)) ?? null;
  } else {
    threadId = crypto.randomUUID();
    input = { messages: await toBaseMessages(parsed.data.messages as unknown as UIMessage[]) };
  }

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(AGENT_TIMEOUT_MS)]);
  let stream;
  try {
    // `messages` streams the text token by token, `values` carries the tool calls and results.
    stream = await agent.stream(input, {
      streamMode: ['values', 'messages'],
      signal,
      callbacks: [timer.callbacks()],
      // The timer rides in the run config: callbacks time model and tool calls, search_site reads it for its own steps.
      configurable: { thread_id: threadId, timer },
    });
  } catch (error) {
    await approvals?.discard(threadId);
    throw error;
  }
  const question =
    last.role === 'user' ? { id: last.id, text: last.parts.map((part) => part.text).join('') } : undefined;
  const keep = transcripts
    ? (reply: UIMessage, outcome: RunOutcome, error?: string) =>
        transcripts.save({
          chatId,
          question,
          reply,
          outcome,
          approval,
          error,
          models: timer.models,
          tools: timer.tools,
          totalMs: timer.now(),
          firstWordMs: timer.firstWord,
          country: request.headers.get('x-vercel-ip-country'),
        })
    : undefined;
  return createUIMessageStreamResponse({
    stream: timed(toUIMessageStream(stream, { sendStart: false }), {
      threadId,
      answered,
      timer,
      log,
      approvals,
      keep,
      resumedParts,
    }),
  });
}

/** What the visitor's answer came to, for the dashboard: the first message they answered decides it. */
function approvalOutcome(decisions: Decision[]): ApprovalOutcome {
  const [first] = decisions;
  if (first?.type === 'approve') return 'sent';
  return first?.type === 'reject' && first.message === OVER_LIMIT ? 'over-limit' : 'declined';
}

/**
 * The decisions to resume a paused turn with: one per message it paused on, matched to the visitor's answers by tool
 * call id. Send counts towards the visitor's daily limit; over it, the message is turned down. `null` if the turn
 * didn't pause or an answer is missing.
 */
async function decide(
  agent: SiteAgent,
  threadId: string,
  answers: ApprovalResponse[],
  underLimit: () => Promise<boolean>,
): Promise<Decision[] | null> {
  const state = await agent.graph.getState({ configurable: { thread_id: threadId } });
  const paused = state.tasks
    .flatMap((task) => task.interrupts)
    .map((interrupt) => interrupt.value as Partial<HITLRequest> | undefined)
    .find((value) => Array.isArray(value?.actionRequests));
  if (!paused?.actionRequests) return null;
  const messages = (state.values as { messages?: unknown[] }).messages ?? [];
  const calls = messages.filter(AIMessage.isInstance).at(-1)?.tool_calls ?? [];
  const decisions: Decision[] = [];
  for (const action of paused.actionRequests) {
    const call = calls.find((c) => c.name === action.name && JSON.stringify(c.args) === JSON.stringify(action.args));
    const answer = answers.find((a) => a.toolCallId === call?.id);
    if (!answer) return null;
    if (!answer.approval.approved) decisions.push({ type: 'reject', message: DECLINED });
    else if (!(await underLimit())) decisions.push({ type: 'reject', message: OVER_LIMIT });
    else decisions.push({ type: 'approve' });
  }
  return decisions;
}

interface TurnOptions {
  /** The reply's message id: the chat sends it back with an approval, naming the thread to resume. */
  threadId: string;
  /** Tool calls the visitor answered: the chat has them already, so the resumed turn doesn't announce them again. */
  answered: Set<string>;
  timer: RequestTimer;
  log: (timeline: string) => void;
  approvals?: ApprovalStore | null;
  /** Keeps the finished reply (the transcript store's `save`, bound to this turn). */
  keep?: (reply: UIMessage, outcome: RunOutcome, error?: string) => Promise<void>;
  /** The reply as kept when it paused, when this turn resumes it. */
  resumedParts?: UIMessage['parts'] | null;
}

/** Builds the reply from the chunks sent, as the visitor's chat did, on top of the paused version when resuming. */
export async function replyFrom(id: string, chunks: UIMessageChunk[], parts: UIMessage['parts'] = []): Promise<UIMessage> {
  let message: UIMessage = { id, role: 'assistant', parts };
  const stream = new ReadableStream<UIMessageChunk>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
  for await (const next of readUIMessageStream({ message, stream, onError: () => {} })) message = next;
  return message;
}

/**
 * Passes the reply through, starting it with the thread's id and noting when the first text goes out. When it ends,
 * keeps the turn if it paused for an approval, and logs the timeline (also when it is cut off).
 */
function timed(
  stream: ReadableStream<UIMessageChunk>,
  { threadId, answered, timer, log, approvals, keep, resumedParts }: TurnOptions,
) {
  const reader = stream.getReader();
  let outcome = 'done';
  let paused = false;
  let logged = false;
  let error: string | undefined;
  const sent: UIMessageChunk[] = [];
  let kept = false;
  /** Keeps the reply once, however the turn ends. A failure to keep it never reaches the visitor. */
  const save = async (how: RunOutcome) => {
    if (!keep || kept) return;
    kept = true;
    try {
      await keep(await replyFrom(threadId, sent, resumedParts ?? undefined), how, error);
    } catch (failure) {
      console.warn('agent: could not keep the transcript', failure);
    }
  };
  const finish = (how: string) => {
    if (logged) return;
    logged = true;
    log(timer.summary(`agent turn ${how}`));
  };
  // A re-announced call would reset its part in the chat, losing the visitor's answer: skip it.
  const repeat = (chunk: UIMessageChunk) =>
    (chunk.type === 'tool-input-start' || chunk.type === 'tool-input-available') && answered.has(chunk.toolCallId);
  const next = async () => {
    for (;;) {
      const result = await reader.read();
      if (result.done || !repeat(result.value)) return result;
    }
  };
  return new ReadableStream<UIMessageChunk>({
    start(controller) {
      const start: UIMessageChunk = { type: 'start', messageId: threadId };
      sent.push(start);
      controller.enqueue(start);
    },
    async pull(controller) {
      try {
        const { done, value } = await next();
        if (done) {
          try {
            // Before the stream closes: the function may stop once the response ends.
            await approvals?.settle(threadId, { paused });
          } catch (error) {
            console.warn('agent: could not keep the paused turn', error);
            controller.enqueue({ type: 'error', errorText: 'This message can’t be sent right now.' });
          }
          // Also before the stream closes, for the same reason.
          await save(paused ? 'paused' : error ? 'error' : 'done');
          finish(paused ? `${outcome}, waiting for the visitor's approval` : outcome);
          controller.close();
          return;
        }
        if (value.type === 'text-delta') timer.firstWord ??= timer.now();
        if (value.type === 'tool-approval-request') paused = true;
        if (value.type === 'error') {
          outcome = `error: ${value.errorText.slice(0, 100)}`;
          error = value.errorText;
        }
        sent.push(value);
        controller.enqueue(value);
      } catch (failure) {
        await approvals?.discard(threadId);
        error = String(failure);
        await save('failed');
        finish(`failed: ${error.slice(0, 100)}`);
        controller.error(failure);
      }
    },
    async cancel(reason) {
      await approvals?.discard(threadId);
      await save('cancelled');
      finish('cancelled by the visitor');
      return reader.cancel(reason);
    },
  });
}
