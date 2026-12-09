import { AIMessage } from '@langchain/core/messages';
import { beforeEach, describe, expect, it } from 'vitest';
import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { projects } from '@/data/projects';
import { readAllPosts } from '@/lib/blog/posts';
import { decodeShare } from '@/lib/tughra';
import { createTestDb } from '@/lib/vitals/testDb';
import { buildSystemPrompt, createSiteAgent } from './agent';
import { handleAgentRequest } from './handle';
import { mdxToText } from '@/lib/content/docs';
import { buildFactSheet } from './knowledge';
import { AGENT_RATE_LIMIT_PER_MINUTE, MAX_MESSAGES, agentRequestSchema } from './request';
import { createSearch } from './search';
import { POST_TEXT_LIMIT, createTools, relevantSections, type MakeTughraOutput, type WriteRunesOutput } from './tools';
import { ScriptedChatModel, toolCall } from './testModel';
import { TURNSTILE_HEADER, createTurnstileCheck } from './turnstile';

const posts = readAllPosts().filter((p) => !p.draft);
type AnyTool = { invoke: (args: Record<string, unknown>) => Promise<unknown> };
const tools: Record<string, AnyTool> = Object.fromEntries(createTools(posts).map((t) => [t.name, t as unknown as AnyTool]));
const run = async (name: string, args: Record<string, unknown>) => JSON.parse(String(await tools[name].invoke(args)));

describe('buildFactSheet', () => {
  const sheet = buildFactSheet(posts);

  it('names every job, degree, project and post', () => {
    for (const job of experiences) expect(sheet).toContain(job.company);
    for (const degree of education) expect(sheet).toContain(degree.school);
    for (const project of projects) expect(sheet).toContain(project.title);
    for (const post of posts) expect(sheet).toContain(`/blog/${post.slug}`);
  });

  it('stays an index: details come from search_site, so every model call stays cheap', () => {
    // About 1k tokens with the rules (it was 3k with every project and post described).
    expect(buildSystemPrompt(posts).length).toBeLessThan(7_000);
  });
});

describe('mdxToText', () => {
  it('keeps the words and drops code, tags and link targets', () => {
    expect(mdxToText("import X from 'y';\n\n# Title\n\nSee [the docs](https://x.dev) and <Toc />.\n\n```ts\nconst a = 1;\n```")).toBe(
      'Title\n\nSee the docs and .',
    );
  });
});

describe('createSearch', () => {
  const search = createSearch([
    { id: 'a', title: 'Card games', url: '/a', text: 'Multiplayer card games in the browser.' },
    { id: 'b', title: 'Logo', url: '/b', text: 'A falcon drawn with code. It mentions card once.' },
    { id: 'c', title: 'Vitals', url: '/c', text: 'Core Web Vitals in Postgres.' },
  ]);

  it('ranks the document about the topic first', () => {
    expect(search('card games').map((h) => h.id)).toEqual(['a', 'b']);
  });

  it('finds nothing for stop words or unknown terms', () => {
    expect(search('what is the')).toEqual([]);
    expect(search('kubernetes')).toEqual([]);
  });

  it('finds the posts on this site', async () => {
    const hits = await run('search_site', { query: 'tughra seal runes' });
    expect(hits[0].url).toContain('/blog/why-i-built-a-tughra-maker');
  });
});

describe('tools', () => {
  it('read_post returns the text of a post, capped', async () => {
    const post = await run('read_post', { slug: posts[0].slug });
    expect(post.title).toBe(posts[0].title);
    expect(post.text.length).toBeLessThanOrEqual(POST_TEXT_LIMIT);
    expect(await run('read_post', { slug: 'nope' })).toHaveProperty('error');
  });

  it('read_post with a query returns the matching sections, even past the cap', async () => {
    const post = await run('read_post', { slug: 'portfolio-as-a-product', query: 'cookie banner Largest Contentful Paint' });
    expect(post.text).toMatch(/Largest Contentful Paint/);
    expect(post.text.length).toBeLessThanOrEqual(POST_TEXT_LIMIT);
  });

  it('relevantSections keeps the post order and falls back to nothing when no section matches', () => {
    const sections = [{ text: 'Intro about logos.' }, { heading: 'Cookies', text: 'The banner was slow.' }, { heading: 'End', text: 'Cookies again.' }];
    expect(relevantSections(sections, 'cookies banner')).toBe('Cookies\nThe banner was slow.\n\nEnd\nCookies again.');
    expect(relevantSections(sections, 'kubernetes')).toBe('');
  });

  it('get_project finds a project by title, ignoring case', async () => {
    const project = await run('get_project', { title: 'CARDGAMESHUB.IO' });
    expect(project.title).toBe('cardgameshub.io');
    expect(project.link.url).toMatch(/^https:/);
    expect(await run('get_project', { title: 'Nope' })).toHaveProperty('error');
  });

  it('make_tughra returns the settings and a maker link that opens the same tughra', async () => {
    const result: MakeTughraOutput = await run('make_tughra', { name: 'Ada<script>', arms: 'sword' });
    expect(result.share).toMatchObject({ name: 'Adascript', arms: 'sword' });
    const segment = new URL(result.url).pathname.replace('/tughra/', '');
    expect(decodeShare(segment)).toEqual(result.share);
  });

  it('make_tughra rejects a name without letters and styles that do not exist', async () => {
    expect(await run('make_tughra', { name: '123' })).toHaveProperty('error');
    await expect(tools.make_tughra.invoke({ name: 'Ada', arms: 'laser' })).rejects.toThrow();
  });

  it('write_runes writes Orkhon runes', async () => {
    const result: WriteRunesOutput = await run('write_runes', { text: 'Tuğrul' });
    expect(result.runes).toMatch(/\p{Script=Old_Turkic}/u);
  });
});

describe('agentRequestSchema', () => {
  const user = (text: string, id = 'u1') => ({ id, role: 'user', parts: [{ type: 'text', text }] });

  it('accepts a conversation ending with the visitor', () => {
    const assistant = { id: 'a1', role: 'assistant', parts: [{ type: 'text', text: 'Hi' }, { type: 'dynamic-tool', toolName: 'x' }] };
    expect(agentRequestSchema.safeParse({ messages: [user('Hi'), assistant, user('More', 'u2')] }).success).toBe(true);
  });

  it('rejects empty, overlong, too many and system messages', () => {
    expect(agentRequestSchema.safeParse({ messages: [user('  ')] }).success).toBe(false);
    expect(agentRequestSchema.safeParse({ messages: [user('x'.repeat(1501))] }).success).toBe(false);
    expect(agentRequestSchema.safeParse({ messages: Array.from({ length: MAX_MESSAGES + 1 }, (_, i) => user('x', `u${i}`)) }).success).toBe(false);
    expect(agentRequestSchema.safeParse({ messages: [{ id: 's', role: 'system', parts: [{ type: 'text', text: 'x' }] }] }).success).toBe(false);
    expect(agentRequestSchema.safeParse({ messages: [user('Hi'), { id: 'a', role: 'assistant', parts: [] }] }).success).toBe(false);
  });
});

describe('handleAgentRequest', () => {
  const post = (body: unknown, headers: Record<string, string> = {}) =>
    new Request('https://tugrulsubekci.com/api/agent', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
      headers: {
        host: 'tugrulsubekci.com',
        origin: 'https://tugrulsubekci.com',
        'user-agent': 'Mozilla/5.0',
        'x-real-ip': '203.0.113.7',
        ...headers,
      },
    });
  const ask = (text: string) => ({ messages: [{ id: 'u1', role: 'user', parts: [{ type: 'text', text }] }] });
  const agentWith = (...replies: AIMessage[]) => {
    const model = new ScriptedChatModel(replies);
    return { model, agent: createSiteAgent({ models: { primary: model, fallbacks: [] }, posts }) };
  };

  it('runs a tool and streams its result and the answer', async () => {
    const { model, agent } = agentWith(toolCall('make_tughra', { name: 'Ada' }), new AIMessage('Your tughra is ready.'));
    const response = await handleAgentRequest(post(ask('Make me a tughra for Ada')), { agent, db: null, salt: 's' });
    expect(response.status).toBe(200);
    const chunks = (await response.text())
      .split('\n\n')
      .filter((line) => line.startsWith('data: {'))
      .map((line) => JSON.parse(line.slice(6)));
    expect(chunks.filter((c) => c.type === 'tool-input-available')).toEqual([
      expect.objectContaining({ toolName: 'make_tughra', input: { name: 'Ada' } }),
    ]);
    const outputs = chunks.filter((c) => c.type === 'tool-output-available');
    expect(outputs).toHaveLength(1);
    expect(JSON.parse(outputs[0].output).share.name).toBe('Ada');
    const text = chunks.filter((c) => c.type === 'text-delta').map((c) => c.delta).join('');
    expect(text).toBe('Your tughra is ready.');
    // The model got the fact sheet, then the tool's result.
    expect(model.calls[0][0].text).toContain('# Fact sheet');
    expect(model.calls[1].at(-1)?.text).toContain('/tughra/');
  });

  it('hands an empty reply to the next model, and errors visibly when none is left', async () => {
    const primary = new ScriptedChatModel([toolCall('get_project', { title: 'cardgameshub.io' }), new AIMessage('')]);
    const fallback = new ScriptedChatModel([new AIMessage('It is a card games site.')]);
    const agent = createSiteAgent({ models: { primary, fallbacks: [fallback] }, posts });
    const chunks = (await (await handleAgentRequest(post(ask('Tell me about cardgameshub.io')), { agent, db: null, salt: 's', log: () => {} })).text())
      .split('\n\n')
      .filter((line) => line.startsWith('data: {'))
      .map((line) => JSON.parse(line.slice(6)));
    expect(chunks.filter((c) => c.type === 'text-delta').map((c) => c.delta).join('')).toBe('It is a card games site.');
    // The fallback got the tool result, as the primary did.
    expect(fallback.calls[0].at(-1)?.text).toContain('cardgameshub');

    const alone = createSiteAgent({ models: { primary: new ScriptedChatModel([new AIMessage('')]), fallbacks: [] }, posts });
    const text = await (await handleAgentRequest(post(ask('Hi')), { agent: alone, db: null, salt: 's', log: () => {} })).text();
    expect(text).toContain('"type":"error"');
  });

  it('logs a timeline of the turn: checks, each model call, each tool and its search steps, the first word', async () => {
    const { agent } = agentWith(toolCall('search_site', { query: 'logo' }), new AIMessage('He wrote about it.'));
    const logs: string[] = [];
    const response = await handleAgentRequest(post(ask('Has he written about his logo?')), {
      agent,
      db: null,
      salt: 's',
      log: (timeline) => logs.push(timeline),
    });
    await response.text();
    expect(logs).toHaveLength(1);
    const [heading, ...steps] = logs[0].split('\n');
    expect(heading).toMatch(/^agent turn done: \d+ ms, first word at \d+ ms$/);
    expect(steps.map((line) => line.replace(/^\s*\d+ \+\s+\d+ ms {2}/, '').replace(/ \(.*\)$/, ''))).toEqual([
      'request checks',
      'model ScriptedChatModel',
      'tool search_site',
      'search: BM25 keywords',
      'model ScriptedChatModel',
    ]);
  });

  it('asks Turnstile before running the agent, and answers 401 without a good token', async () => {
    const { model, agent } = agentWith(new AIMessage('Hello.'));
    const seen: [string | null, string][] = [];
    const humanCheck = async (token: string | null, ip: string) => {
      seen.push([token, ip]);
      return token === 'good';
    };
    const deps = { agent, db: null, salt: 's', humanCheck, log: () => {} };
    expect((await handleAgentRequest(post(ask('Hi')), deps)).status).toBe(401);
    expect((await handleAgentRequest(post(ask('Hi'), { [TURNSTILE_HEADER]: 'forged' }), deps)).status).toBe(401);
    expect(model.calls).toHaveLength(0);
    const response = await handleAgentRequest(post(ask('Hi'), { [TURNSTILE_HEADER]: 'good' }), deps);
    expect(response.status).toBe(200);
    await response.text();
    expect(model.calls).toHaveLength(1);
    expect(seen).toEqual([[null, '203.0.113.7'], ['forged', '203.0.113.7'], ['good', '203.0.113.7']]);
  });

  it('rejects other origins, bots, bad and large bodies', async () => {
    const deps = { agent: null, db: null, salt: 's' };
    expect((await handleAgentRequest(post(ask('Hi'), { origin: 'https://evil.example' }), deps)).status).toBe(403);
    expect((await handleAgentRequest(post(ask('Hi'), { 'user-agent': 'Googlebot' }), deps)).status).toBe(403);
    expect((await handleAgentRequest(post('{nope'), deps)).status).toBe(400);
    expect((await handleAgentRequest(post({ messages: [] }), deps)).status).toBe(400);
    expect((await handleAgentRequest(post('x'.repeat(70_000)), deps)).status).toBe(413);
  });

  it('answers 503 when no model is configured', async () => {
    expect((await handleAgentRequest(post(ask('Hi')), { agent: null, db: null, salt: 's' })).status).toBe(503);
  });

  describe('rate limit', () => {
    let db: Awaited<ReturnType<typeof createTestDb>>;
    beforeEach(async () => {
      db = await createTestDb();
    });

    it(`allows ${AGENT_RATE_LIMIT_PER_MINUTE} requests a minute per visitor, without storing the IP`, async () => {
      const deps = { agent: null, db, salt: 's' };
      for (let i = 0; i < AGENT_RATE_LIMIT_PER_MINUTE; i++) expect((await handleAgentRequest(post(ask('Hi')), deps)).status).toBe(503);
      expect((await handleAgentRequest(post(ask('Hi')), deps)).status).toBe(429);
      expect((await handleAgentRequest(post(ask('Hi'), { 'x-real-ip': '198.51.100.1' }), deps)).status).toBe(503);
      expect(JSON.stringify(await db.query('SELECT key FROM rate_limits'))).not.toContain('203.0.113.7');
    });
  });
});

describe('createTurnstileCheck', () => {
  const siteverify = (result: unknown, sent: URLSearchParams[] = []) =>
    (async (_url: string | URL | Request, init?: RequestInit) => {
      sent.push(init?.body as URLSearchParams);
      return Response.json(result);
    }) as typeof fetch;

  it('sends the secret, token and IP, and passes a successful answer for the Ask action', async () => {
    const sent: URLSearchParams[] = [];
    const check = createTurnstileCheck('secret', { fetch: siteverify({ success: true, action: 'ask' }, sent) });
    expect(await check('token', '203.0.113.7')).toBe(true);
    expect(Object.fromEntries(sent[0])).toEqual({ secret: 'secret', response: 'token', remoteip: '203.0.113.7' });
  });

  it('fails closed: no token, a failed check, another action, an error or a slow answer', async () => {
    const ok = siteverify({ success: true, action: 'ask' });
    expect(await createTurnstileCheck('s', { fetch: ok })(null, 'unknown')).toBe(false);
    expect(await createTurnstileCheck('s', { fetch: ok })('x'.repeat(2049), 'unknown')).toBe(false);
    expect(await createTurnstileCheck('s', { fetch: siteverify({ success: false }) })('t', 'unknown')).toBe(false);
    expect(await createTurnstileCheck('s', { fetch: siteverify({ success: true, action: 'login' }) })('t', 'unknown')).toBe(false);
    const broken = (async () => {
      throw new Error('network');
    }) as typeof fetch;
    expect(await createTurnstileCheck('s', { fetch: broken })('t', 'unknown')).toBe(false);
    const slow = ((_url: string | URL | Request, init?: RequestInit) =>
      new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(init.signal?.reason)))) as typeof fetch;
    expect(await createTurnstileCheck('s', { fetch: slow, timeoutMs: 20 })('t', 'unknown')).toBe(false);
  });
});
