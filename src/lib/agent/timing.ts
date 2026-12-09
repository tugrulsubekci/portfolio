import { BaseCallbackHandler } from '@langchain/core/callbacks/base';
import type { LLMResult } from '@langchain/core/outputs';

/** One step of a turn: when it started (ms after the request arrived), how long it took (ms), and what it was. */
export interface Span {
  name: string;
  start: number;
  ms: number;
  detail?: string;
}

/** Where a step reports its timing (`search_site` reports its embedding, pgvector and keyword steps). */
export interface SpanSink {
  /** Records a step that began at `start` (a `performance.now()` value) and ends now. */
  add(name: string, start: number, detail?: string): void;
}

/** The timer a tool was given in its run config (`configurable.timer`), if any. */
export const timerOf = (config?: { configurable?: Record<string, unknown> }) =>
  config?.configurable?.timer as SpanSink | undefined;

const tokensOf = (output: LLMResult) =>
  (output.generations[0]?.[0] as { message?: { usage_metadata?: { input_tokens: number; output_tokens: number } } })?.message
    ?.usage_metadata;

const usage = (output: LLMResult) => {
  const tokens = tokensOf(output);
  return tokens ? `, ${tokens.input_tokens} in / ${tokens.output_tokens} out tokens` : '';
};

/** One model call in a turn, as the Ask dashboard shows it (`ask_runs.models`). */
export interface ModelCall {
  model: string;
  ms: number;
  /** Time to the first streamed token; absent if it never streamed. */
  firstTokenMs?: number;
  inputTokens?: number;
  outputTokens?: number;
  /** Why it failed (the turn then went to the next model). */
  error?: string;
}

/**
 * Times one Ask turn, step by step: the request checks, building the agent on a new instance, every model call (time
 * to its first token, tokens, errors that sent it to the fallback), every tool call and search's own steps, and when
 * the visitor saw the first word. `summary()` prints it as a timeline, logged once per turn.
 */
export class RequestTimer implements SpanSink {
  readonly started = performance.now();
  readonly spans: Span[] = [];
  /** When the first text reached the visitor's stream, in ms after the request arrived. */
  firstWord?: number;
  /** Every model call, in the order they ended. */
  readonly models: ModelCall[] = [];
  /** The tools the agent called, in order. */
  readonly tools: string[] = [];

  /** Milliseconds since the request arrived. */
  now() {
    return Math.round(performance.now() - this.started);
  }

  add(name: string, start: number, detail?: string) {
    this.spans.push({ name, start: start - this.started, ms: performance.now() - start, detail });
  }

  /** Times `fn` as a step called `name`. */
  async time<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now();
    try {
      return await fn();
    } finally {
      this.add(name, start);
    }
  }

  /** A LangChain callback handler that records model and tool calls (pass it in the run's `callbacks`). */
  callbacks() {
    const runs = new Map<string, { name: string; start: number; firstToken?: number; model?: string }>();
    const call = (run: { start: number; firstToken?: number; model?: string }, extra: Partial<ModelCall>) =>
      this.models.push({
        model: run.model ?? 'unknown',
        ms: Math.round(performance.now() - run.start),
        ...(run.firstToken !== undefined && { firstTokenMs: Math.round(run.firstToken - run.start) }),
        ...extra,
      });
    const end = (runId: string, detail: (run: { firstToken?: number; start: number }) => string) => {
      const run = runs.get(runId);
      if (!run) return;
      runs.delete(runId);
      this.add(run.name, run.start, detail(run));
    };
    const handler = BaseCallbackHandler.fromMethods({
      handleChatModelStart: (llm, _messages, runId, _parent, _extra, _tags, metadata) => {
        const model = (metadata?.ls_model_name as string | undefined) ?? llm.id.at(-1);
        runs.set(runId, { name: `model ${model}`, start: performance.now(), model });
      },
      handleLLMNewToken: (_token, _index, runId) => {
        const run = runs.get(runId);
        if (run) run.firstToken ??= performance.now();
      },
      handleLLMEnd: (output, runId) =>
        end(runId, (run) => {
          const tokens = tokensOf(output);
          call(run, tokens ? { inputTokens: tokens.input_tokens, outputTokens: tokens.output_tokens } : {});
          return `${run.firstToken ? `first token after ${Math.round(run.firstToken - run.start)} ms` : 'not streamed'}${usage(output)}`;
        }),
      handleLLMError: (error, runId) =>
        end(runId, (run) => {
          call(run, { error: String(error.message).slice(0, 200) });
          return `failed: ${String(error.message).slice(0, 100)}`;
        }),
      handleToolStart: (tool, _input, runId, _parent, _tags, _metadata, runName) => {
        const name = runName ?? tool.id.at(-1) ?? 'tool';
        this.tools.push(name);
        runs.set(runId, { name: `tool ${name}`, start: performance.now() });
      },
      handleToolEnd: (_output, runId) => end(runId, () => ''),
      handleToolError: (error, runId) => end(runId, () => `failed: ${String(error.message).slice(0, 100)}`),
    });
    // Record each moment as it happens, not when LangChain's background queue gets to it.
    handler.awaitHandlers = true;
    return handler;
  }

  /** The turn as a timeline: one line per step, `start + duration`, in the order they started. */
  summary(heading = 'agent turn') {
    const total = this.now();
    const lines = [...this.spans]
      // A step and the steps inside it can start in the same millisecond: the longer (outer) one goes first.
      .sort((a, b) => a.start - b.start || b.ms - a.ms)
      .map((s) => `${String(Math.round(s.start)).padStart(6)} + ${String(Math.round(s.ms)).padStart(5)} ms  ${s.name}${s.detail ? ` (${s.detail})` : ''}`);
    const first = this.firstWord === undefined ? 'no text' : `first word at ${this.firstWord} ms`;
    return [`${heading}: ${total} ms, ${first}`, ...lines].join('\n');
  }
}
