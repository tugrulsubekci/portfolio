import { tool } from 'langchain';
import { z } from 'zod';
import { projects } from '@/data/projects';
import type { Post } from '@/lib/blog/posts';
import { postUrl } from '@/lib/blog/schema';
import { transliterate } from '@/lib/orkhon';
import { getProjectLinkLabel, hasProjectLink } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';
import { ARM_STYLES, DEFAULT_SHARE, TUG_STYLES, cleanName, encodeShare, sharePath, type TughraShare } from '@/lib/tughra';
import { docText, mdxToText, postSections, siteDocs } from '@/lib/content/docs';
import { createHybridSearch, type VectorSearch } from '@/lib/rag/hybrid';
import { messageSchema, type Mailer } from './message';
import { createSearch } from './search';
import { timerOf } from './timing';

/**
 * Characters of a post the agent reads in one call. search_site already returns the passages that match, so this is
 * for "read his post" requests, kept small because every later model call in the turn re-sends it.
 */
export const POST_TEXT_LIMIT = 3000;

/** What `make_tughra` returns: the drawing's settings (the client draws it) and the link to open it in the maker. */
export interface MakeTughraOutput {
  share: TughraShare;
  url: string;
}

/** What `write_runes` returns. */
export interface WriteRunesOutput {
  text: string;
  runes: string;
  /** Letters written with a near sound or left out, with the reason. */
  notes: string[];
}

/**
 * A post's sections that match `query` best (BM25 over the sections), in the post's order, up to POST_TEXT_LIMIT
 * characters: a long post's answer is often past its first few thousand characters. Empty when nothing matches.
 */
export function relevantSections(sections: { heading?: string; text: string }[], query: string): string {
  const docs = sections.map((s, i) => ({ id: String(i), title: s.heading ?? '', url: '', text: s.text }));
  const ranked = createSearch(docs)(query, sections.length).map((hit) => Number(hit.id));
  const picked: number[] = [];
  let length = 0;
  for (const i of ranked) {
    const size = sections.at(i)!.text.length + (sections.at(i)!.heading?.length ?? 0);
    if (picked.length && length + size > POST_TEXT_LIMIT) continue; // too big to add: try the next, smaller match
    picked.push(i);
    length += size;
  }
  return picked
    .sort((a, b) => a - b)
    .map((i) => sections.at(i)!)
    .map((s) => (s.heading ? `${s.heading}\n${s.text}` : s.text))
    .join('\n\n');
}

/** Tool results go back to the model and the UI as JSON text (a LangChain `ToolMessage` holds a string). */
const json = (value: unknown) => JSON.stringify(value);

export interface ToolOptions {
  /** Search by meaning (pgvector, `src/lib/rag/`); without it, `search_site` is keyword search only. */
  vectorSearch?: VectorSearch;
  onSearchError?: (error: unknown) => void;
  /** Sends a visitor's message to Tugrul; without it there is no `send_message` tool (no mail keys: local runs, CI). */
  mailer?: Mailer;
}

/** What `send_message` returns once the visitor has approved it. */
export interface SendMessageOutput {
  sent: boolean;
  error?: string;
}

/** The site's tools. `posts` is passed in so tests can use fixed posts. */
export function createTools(posts: Pick<Post, 'slug' | 'title' | 'description' | 'body'>[], options: ToolOptions = {}) {
  const texts = new Map(posts.map((p) => [p.slug, mdxToText(p.body)]));
  const sections = new Map(posts.map((p) => [p.slug, postSections(p.body)]));
  const keyword = createSearch(siteDocs(posts).map((doc) => ({ id: doc.id, title: doc.title, url: doc.url, text: docText(doc) })));
  const search = createHybridSearch({ keyword, vector: options.vectorSearch, onError: options.onSearchError });

  const searchSite = tool(async ({ query }, config) => json(await search(query, 3, timerOf(config))), {
    name: 'search_site',
    description:
      'Search this site (blog posts, projects, jobs, degrees and pages) by keywords or meaning. Use it for any question the fact sheet does not answer in full. Returns up to 3 matches, each with the passage that matched; use read_post for the start of a whole post.',
    schema: z.object({ query: z.string().min(2).max(200).describe('What to look for, e.g. "web vitals database"') }),
  });

  const readPost = tool(
    ({ slug, query }) => {
      const post = posts.find((p) => p.slug === slug);
      if (!post) return json({ error: `No post "${slug}". Use search_site to find the slug.` });
      const text = (query && relevantSections(sections.get(slug) ?? [], query)) || texts.get(slug) || '';
      return json({
        title: post.title,
        url: postUrl(slug),
        text: text.slice(0, POST_TEXT_LIMIT),
        truncated: text.length > POST_TEXT_LIMIT,
      });
    },
    {
      name: 'read_post',
      description:
        'Read one blog post on this site, by its slug (from the fact sheet or search_site). Pass query to get the sections about it instead of the start of the post.',
      schema: z.object({
        slug: z.string().regex(/^[a-z0-9-]+$/).max(100),
        query: z.string().min(2).max(200).optional().describe('What you want from the post, e.g. "cookie banner LCP"'),
      }),
    },
  );

  const getProject = tool(
    ({ title }) => {
      const wanted = title.toLocaleLowerCase('en');
      const project = projects.find((p) => p.title.toLocaleLowerCase('en') === wanted);
      if (!project) return json({ error: `No project "${title}". Project titles are in the fact sheet.` });
      return json({
        ...project,
        image: undefined,
        link: hasProjectLink(project) ? { label: getProjectLinkLabel(project), url: project.url } : null,
        archive: `${SITE_URL}/archive`,
      });
    },
    {
      name: 'get_project',
      description: 'Get the full details of one project on this site (description, tech, where it was made, link) by its exact title.',
      schema: z.object({ title: z.string().min(1).max(100) }),
    },
  );

  const makeTughra = tool(
    ({ name, tug, arms, language, historical }) => {
      const clean = cleanName(name);
      if (!clean) return json({ error: 'The name has no letters to write. Ask for a name.' });
      const share: TughraShare = {
        ...DEFAULT_SHARE,
        name: clean,
        language: language ?? DEFAULT_SHARE.language,
        historical: historical ?? DEFAULT_SHARE.historical,
        tug: tug ?? DEFAULT_SHARE.tug,
        arms: arms ?? DEFAULT_SHARE.arms,
      };
      const segment = encodeShare(share);
      if (!segment) return json({ error: 'That name cannot be drawn.' });
      return json({ share, url: `${SITE_URL}${sharePath(segment)}` } satisfies MakeTughraOutput);
    },
    {
      name: 'make_tughra',
      description:
        "Draw a tughra (an Ottoman-style seal, here written in Old Turkic Orkhon runes) for a name. The visitor sees the drawing in the chat, with a link to change it in the site's tughra maker. Don't describe the drawing; say it is ready.",
      schema: z.object({
        name: z.string().min(1).max(80).describe('The name to write, as the visitor gave it'),
        tug: z.enum(TUG_STYLES).optional().describe('Style of the banners on the shafts'),
        arms: z.enum(ARM_STYLES).optional().describe('Style of the arms on the left'),
        language: z.enum(['tr', 'en']).optional().describe('How to read the name: Turkish spelling (default) or English'),
        historical: z.boolean().optional().describe('Spell like the 8th-century inscriptions'),
      }),
    },
  );

  const writeRunes = tool(
    ({ text, language, historical }) => {
      const result = transliterate(text, { language, historical });
      const notes = result.words.flatMap((w) =>
        w.tokens.filter((t) => t.status !== 'exact').map((t) => `"${t.source}" in "${w.source}": ${t.note ?? t.status}`),
      );
      return json({ text, runes: result.text, notes } satisfies WriteRunesOutput);
    },
    {
      name: 'write_runes',
      description:
        'Write text in Old Turkic Orkhon runes. The visitor sees the runes in the chat. Mention any notes (letters the runes have no exact sign for).',
      schema: z.object({
        text: z.string().min(1).max(200),
        language: z.enum(['tr', 'en']).optional().describe('How to read the text: Turkish spelling (default) or English'),
        historical: z.boolean().optional().describe('Spell like the 8th-century inscriptions'),
      }),
    },
  );

  const { mailer } = options;
  const sendMessage =
    mailer &&
    tool(
      async (input): Promise<string> => {
        try {
          await mailer(input);
          return json({ sent: true } satisfies SendMessageOutput);
        } catch (error) {
          console.warn('send_message: the email was not sent', error);
          return json({ sent: false, error: 'The message could not be sent. Suggest the contact links on the site instead.' } satisfies SendMessageOutput);
        }
      },
      {
        name: SEND_MESSAGE,
        description:
          'Send Tugrul a message from the visitor, by email. Only when the visitor asks to contact him or leave a message. Use their own words. An email address for the reply is required: ask for it (and their name, which is optional) before calling. The visitor sees the message and chooses Send or Don’t send before anything is sent.',
        schema: messageSchema,
      },
    );

  return [searchSite, readPost, getProject, makeTughra, writeRunes, ...(sendMessage ? [sendMessage] : [])];
}

/** The one tool that acts outside the site, so it waits for the visitor's approval. */
export const SEND_MESSAGE = 'send_message';

/** The tools' names, which the chat UI matches to render their results. */
export type AgentToolName = 'search_site' | 'read_post' | 'get_project' | 'make_tughra' | 'write_runes' | typeof SEND_MESSAGE;
