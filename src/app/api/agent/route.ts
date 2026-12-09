import { createSiteAgent } from '@/lib/agent/agent';
import { ApprovalStore } from '@/lib/agent/approvals';
import { handleAgentRequest } from '@/lib/agent/handle';
import { RequestTimer } from '@/lib/agent/timing';
import { TranscriptStore } from '@/lib/agent/transcripts';
import { createTurnstileCheck } from '@/lib/agent/turnstile';
import { cloudflareEmailOptions, createCloudflareMailer } from '@/lib/agent/message';
import { createModels } from '@/lib/agent/model';
import { getPosts } from '@/lib/blog/posts';
import { localEmbedder } from '@/lib/rag/embed';
import { createVectorSearch } from '@/lib/rag/hybrid';
import { getDb } from '@/lib/vitals/neon';

/** Built once per function instance: the posts and tools don't change between requests. */
let agent: ReturnType<typeof createSiteAgent> | null | undefined;

// Production holds the real Turnstile secret, previews Cloudflare's always-pass test one; local runs and CI have none.
const humanCheck = process.env.TURNSTILE_SECRET_KEY ? createTurnstileCheck(process.env.TURNSTILE_SECRET_KEY) : null;

// Production and previews can email Tugrul (Cloudflare Email Service, to his verified address only); local runs and CI can't.
const emailOptions = cloudflareEmailOptions();
const mailer = emailOptions ? createCloudflareMailer(emailOptions) : undefined;

/**
 * Turns waiting for the visitor's Send or Don't send. Unlike the rate limit, previews use the database too: the
 * answer may reach another function instance. Rows are deleted when answered, or after an hour by the daily job.
 */
let approvals: ApprovalStore | undefined;
const approvalStore = () => (approvals ??= new ApprovalStore(getDb()));

const siteAgent = () => {
  if (agent !== undefined) return agent;
  const started = performance.now();
  const models = createModels();
  if (!models) return (agent = null);
  // Every environment reads the production index (it holds `main`'s content); only the production build writes it.
  const db = getDb();
  if (db) localEmbedder.embed(['warm up'], { query: true }).catch(() => {}); // load the model while the first turn runs
  agent = createSiteAgent({
    models,
    posts: getPosts().filter((post) => !post.draft),
    tools: {
      mailer,
      ...(db && {
        vectorSearch: createVectorSearch(db, localEmbedder),
        onSearchError: (error: unknown) => console.warn('search_site: vector search failed, using keywords only', error),
      }),
    },
    checkpointer: mailer ? approvalStore() : undefined,
  });
  // Once per function instance. `started` counts from process start, so it also shows boot and import time.
  console.info(`agent: built in ${Math.round(performance.now() - started)} ms, ${Math.round(started)} ms after process start`);
  return agent;
};

/**
 * Warm-up, sent by `AskLauncher` when the panel opens: loads this route's code, builds the agent and starts loading the
 * embedding model while the visitor types, so the first question skips the cold start (about 1.5 s on Vercel). It
 * calls no model and touches no database.
 */
export function GET() {
  siteAgent();
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * The Ask panel's agent (see docs/adr/0003-site-agent.md). Only production rate-limits and keeps chats for the
 * dashboard (docs/adr/0004-ask-admin.md): previews and local runs share the production database, as with /api/vitals.
 */
export function POST(request: Request) {
  const timer = new RequestTimer();
  const db = process.env.VERCEL_ENV === 'production' ? getDb() : null;
  const isNew = agent === undefined;
  const start = performance.now();
  const built = siteAgent();
  if (isNew) timer.add('build agent (new instance)', start, `process started ${Math.round(start)} ms before`);
  return handleAgentRequest(request, {
    agent: built,
    db,
    salt: process.env.VITALS_SALT ?? '',
    approvals: mailer ? approvalStore() : null,
    transcripts: db ? new TranscriptStore(db) : null,
    humanCheck,
    timer,
  });
}
