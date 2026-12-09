import { AIMessage } from '@langchain/core/messages';
import { beforeEach, describe, expect, it } from 'vitest';
import { readAllPosts } from '@/lib/blog/posts';
import { createTestDb } from '@/lib/vitals/testDb';
import { buildSystemPrompt, createSiteAgent } from './agent';
import { ApprovalStore } from './approvals';
import { DECLINED, OVER_LIMIT, handleAgentRequest } from './handle';
import { MESSAGES_PER_DAY } from './limits';
import { createCloudflareMailer, messageEmail, type VisitorMessage } from './message';
import { agentRequestSchema } from './request';
import { ScriptedChatModel, toolCall } from './testModel';
import { TranscriptStore } from './transcripts';

const posts = readAllPosts().filter((p) => !p.draft);
const note = { message: 'Hello Tugrul, I enjoyed the post about your logo.', name: 'Ada', email: 'ada@example.com' };

const post = (body: unknown) =>
  new Request('https://tugrulsubekci.com/api/agent', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { host: 'tugrulsubekci.com', origin: 'https://tugrulsubekci.com', 'user-agent': 'Mozilla/5.0', 'x-real-ip': '203.0.113.7' },
  });
const user = { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'Tell Tugrul I enjoyed the logo post. I’m Ada, ada@example.com' }] };
const chunksOf = async (response: Response) =>
  (await response.text())
    .split('\n\n')
    .filter((line) => line.startsWith('data: {'))
    .map((line) => JSON.parse(line.slice(6)));
/** The chat's request once the visitor answers: the paused reply comes back with their answer on the tool part. */
const answer = (threadId: string, approved: boolean, toolCallId = 'call_send_message') => ({
  messages: [
    user,
    {
      id: threadId,
      role: 'assistant',
      parts: [
        { type: 'step-start' },
        { type: 'dynamic-tool', toolName: 'send_message', toolCallId, state: 'approval-responded', input: note, approval: { id: toolCallId, approved } },
      ],
    },
  ],
});

// Each test runs whole turns through the real graph on PGlite.
describe('send_message with the visitor’s approval', { timeout: 30_000 }, () => {
  let db: Awaited<ReturnType<typeof createTestDb>>;
  let sent: VisitorMessage[];
  let model: ScriptedChatModel;
  let deps: Parameters<typeof handleAgentRequest>[1];

  const setup = (...replies: AIMessage[]) => {
    model = new ScriptedChatModel(replies);
    const approvals = new ApprovalStore(db);
    const agent = createSiteAgent({
      models: { primary: model, fallbacks: [] },
      posts,
      tools: { mailer: async (message) => void sent.push(message) },
      checkpointer: approvals,
    });
    deps = { agent, db, salt: 's', approvals, log: () => {} };
  };
  /** Asks for a message and returns the paused turn's id. */
  const pause = async () => {
    const chunks = await chunksOf(await handleAgentRequest(post({ messages: [user] }), deps));
    expect(chunks.filter((c) => c.type === 'tool-approval-request')).toEqual([
      expect.objectContaining({ approvalId: 'call_send_message', toolCallId: 'call_send_message' }),
    ]);
    return chunks[0].messageId as string;
  };

  beforeEach(async () => {
    db = await createTestDb();
    sent = [];
  });

  it('pauses before sending, keeps only the paused turn, and sends once the visitor chooses Send', async () => {
    setup(toolCall('send_message', note), new AIMessage('Sent: he’ll see it soon.'));
    const threadId = await pause();
    expect(threadId).toMatch(/^[0-9a-f-]{36}$/);
    expect(sent).toEqual([]);
    expect(await db.query('SELECT thread_id FROM agent_approvals')).toEqual([{ thread_id: threadId }]);

    const chunks = await chunksOf(await handleAgentRequest(post(answer(threadId, true)), deps));
    expect(sent).toEqual([note]);
    expect(chunks[0]).toEqual({ type: 'start', messageId: threadId });
    const output = chunks.find((c) => c.type === 'tool-output-available');
    expect(output).toMatchObject({ toolCallId: 'call_send_message' });
    expect(JSON.parse(output.output)).toEqual({ sent: true });
    expect(chunks.filter((c) => c.type === 'text-delta').map((c) => c.delta).join('')).toBe('Sent: he’ll see it soon.');
    // The reply isn't sent again: no second approval request or tool call for the same message.
    expect(chunks.filter((c) => c.type === 'tool-approval-request' || c.type === 'tool-input-start')).toEqual([]);
    expect(await db.query('SELECT * FROM agent_approvals')).toEqual([]);
  });

  it('counts an answer once: a replayed one finds nothing to resume', async () => {
    setup(toolCall('send_message', note), new AIMessage('Sent.'));
    const threadId = await pause();
    await (await handleAgentRequest(post(answer(threadId, true)), deps)).text();
    expect((await handleAgentRequest(post(answer(threadId, true)), deps)).status).toBe(409);
    expect((await handleAgentRequest(post(answer('made-up', true)), deps)).status).toBe(409);
    expect(sent).toHaveLength(1);
  });

  it('sends nothing when the visitor chooses Don’t send, and tells the model so', async () => {
    setup(toolCall('send_message', note), new AIMessage('No problem, nothing was sent.'));
    const threadId = await pause();
    await (await handleAgentRequest(post(answer(threadId, false)), deps)).text();
    expect(sent).toEqual([]);
    expect(model.calls[1].at(-1)?.text).toBe(DECLINED);
  });

  it('never asks the visitor about a message without a reply address: the model is told to ask for one', async () => {
    const noEmail = { message: note.message, name: note.name };
    setup(toolCall('send_message', noEmail), new AIMessage('What email address should he reply to?'));
    const chunks = await chunksOf(await handleAgentRequest(post({ messages: [user] }), deps));
    expect(chunks.filter((c) => c.type === 'tool-approval-request')).toEqual([]);
    expect(sent).toEqual([]);
    expect(model.calls[1].at(-1)?.text).toMatch(/email/i);
    expect(await db.query('SELECT * FROM agent_approvals')).toEqual([]);
  });

  it('refuses an answer for another tool call, and drops the turn', async () => {
    setup(toolCall('send_message', note));
    const threadId = await pause();
    expect((await handleAgentRequest(post(answer(threadId, true, 'call_other')), deps)).status).toBe(400);
    expect(await db.query('SELECT * FROM agent_approvals')).toEqual([]);
    expect(sent).toEqual([]);
  });

  it(`sends at most ${MESSAGES_PER_DAY} messages a day per visitor`, async () => {
    setup(...Array.from({ length: MESSAGES_PER_DAY + 1 }, () => [toolCall('send_message', note), new AIMessage('Done.')]).flat());
    for (let i = 0; i <= MESSAGES_PER_DAY; i++) {
      await (await handleAgentRequest(post(answer(await pause(), true)), deps)).text();
    }
    expect(sent).toHaveLength(MESSAGES_PER_DAY);
    expect(model.calls.at(-1)?.at(-1)?.text).toBe(OVER_LIMIT);
  });

  it('keeps paused turns in memory without a database', async () => {
    setup(toolCall('send_message', note), new AIMessage('Sent.'));
    const approvals = new ApprovalStore(null);
    const agent = createSiteAgent({ models: { primary: model, fallbacks: [] }, posts, tools: { mailer: async (m) => void sent.push(m) }, checkpointer: approvals });
    deps = { agent, db: null, salt: 's', approvals, log: () => {} };
    const threadId = await pause();
    await (await handleAgentRequest(post(answer(threadId, true)), deps)).text();
    expect(sent).toEqual([note]);
  });

  it('only offers to send messages when it can', () => {
    expect(buildSystemPrompt(posts)).not.toContain('send_message');
    expect(buildSystemPrompt(posts, { canMessage: true })).toContain('send_message');
  });
});

describe('agentRequestSchema with approvals', () => {
  it('accepts a conversation ending with an answered approval, and not with any other reply', () => {
    expect(agentRequestSchema.safeParse(answer('t1', true)).success).toBe(true);
    const unanswered = { messages: [user, { id: 'a', role: 'assistant', parts: [{ type: 'dynamic-tool', toolName: 'send_message', state: 'approval-requested' }] }] };
    expect(agentRequestSchema.safeParse(unanswered).success).toBe(false);
  });
});

describe('messageEmail', () => {
  it('puts the visitor’s name in the subject on one line, and their address in Reply-To', () => {
    const email = messageEmail({ message: 'Hello there, nice site.', name: 'Ada\r\nBcc: x@example.com', email: 'ada@example.com' });
    expect(email.subject).toBe('Ada Bcc: x@example.com sent you a message from Ask on tugrulsubekci.com');
    expect(email.replyTo).toBe('ada@example.com');
    expect(email.text).toMatch(/^Hello there, nice site\.\n/);
    expect(messageEmail({ message: 'Hello there, nice site.', email: 'ada@example.com' }).text).toContain('From: A visitor <ada@example.com>');
  });
});

describe('createCloudflareMailer', () => {
  it('posts to Email Service with the token, and throws unless the mail was delivered or queued', async () => {
    const requests: [string, RequestInit][] = [];
    let reply: unknown = { success: true, result: { delivered: ['me@example.com'] } };
    const fetch = async (url: string | URL | Request, init?: RequestInit) => {
      requests.push([String(url), init!]);
      return Response.json(reply);
    };
    const mail = createCloudflareMailer({ accountId: 'acc', token: 'tok', to: 'me@example.com', fetch: fetch as typeof globalThis.fetch });
    await mail(note);
    expect(requests[0][0]).toBe('https://api.cloudflare.com/client/v4/accounts/acc/email/sending/send');
    expect(new Headers(requests[0][1].headers).get('authorization')).toBe('Bearer tok');
    expect(JSON.parse(String(requests[0][1].body))).toMatchObject({ to: 'me@example.com', reply_to: 'ada@example.com', from: { address: 'ask@tugrulsubekci.com' } });
    // Queued for delivery counts as sent (Cloudflare often answers that way).
    reply = { success: true, result: { delivered: [], queued: ['me@example.com'] } };
    await mail(note);
    reply = { success: true, result: { delivered: [], queued: [], permanent_bounces: ['me@example.com'] } };
    await expect(mail(note)).rejects.toThrow();
    reply = { success: false, errors: [{ code: 10204 }] };
    await expect(mail(note)).rejects.toThrow();
  });
});

describe('the transcript of a turn that paused for Send', { timeout: 30_000 }, () => {
  it('keeps the question, then the finished reply in place of the paused one, without the reply address', async () => {
    const db = await createTestDb();
    const approvals = new ApprovalStore(db);
    const agent = createSiteAgent({
      models: { primary: new ScriptedChatModel([toolCall('send_message', note), new AIMessage('Sent.')]), fallbacks: [] },
      posts,
      tools: { mailer: async () => {} },
      checkpointer: approvals,
    });
    const deps = { agent, db, salt: 's', approvals, transcripts: new TranscriptStore(db), log: () => {} };

    const chunks = await chunksOf(await handleAgentRequest(post({ id: 'chat-ada', messages: [user] }), deps));
    const threadId = chunks[0].messageId as string;
    expect(await db.query('SELECT outcome, approval FROM ask_runs')).toEqual([{ outcome: 'paused', approval: null }]);

    await (await handleAgentRequest(post({ id: 'chat-ada', ...answer(threadId, true) }), deps)).text();
    const [thread] = await db.query('SELECT id, turns, sent_message FROM ask_threads');
    expect(thread).toEqual({ id: 'chat-ada', turns: 1, sent_message: true });
    const messages = await db.query<{ id: string; parts: { type: string; state?: string }[]; text_content: string }>(
      'SELECT id, parts, text_content FROM ask_messages ORDER BY created_at',
    );
    expect(messages.map((m) => m.id)).toEqual(['u1', threadId]);
    const reply = messages[1];
    expect(reply.text_content).toBe('Sent.');
    expect(reply.parts.find((p) => p.type === 'dynamic-tool')).toMatchObject({ state: 'output-available' });
    expect(JSON.stringify(reply.parts)).not.toContain(note.email);
    expect(await db.query('SELECT outcome, approval FROM ask_runs ORDER BY id')).toEqual([
      { outcome: 'paused', approval: null },
      { outcome: 'done', approval: 'sent' },
    ]);
  });
});
