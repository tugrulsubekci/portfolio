import { profile } from '@/data/profile';
import type { PostFrontmatter } from '@/lib/blog/frontmatter';
import { SITE_PAGES, docText, type SiteDoc } from '@/lib/content/docs';
import { SAME_AS } from '@/lib/schema';
import { SITE_URL } from '@/lib/site';

type PostLink = Pick<PostFrontmatter, 'slug' | 'title' | 'description'>;

const link = (title: string, url: string, note: string) => `- [${title}](${url}): ${note}`;

/** `/llms.txt` (llmstxt.org): a Markdown map of the site for agents and LLM tools. */
export function buildLlmsTxt(posts: PostLink[]): string {
  const sections = [
    `# ${profile.name}`,
    `> ${profile.title}. ${profile.bio}`,
    `## Pages\n\n${SITE_PAGES.map((p) => link(p.title, `${SITE_URL}${p.path}`, p.note)).join('\n')}`,
    posts.length
      ? `## Posts\n\n${posts.map((p) => link(p.title, `${SITE_URL}/blog/${p.slug}`, p.description)).join('\n')}`
      : '',
    `## Elsewhere\n\n${SAME_AS.map((url) => `- ${url}`).join('\n')}\n- RSS: ${SITE_URL}/rss.xml`,
    `## Optional\n\n${link('Full text', `${SITE_URL}/llms-full.txt`, 'Every page, project and post on the site as plain text')}`,
  ];
  return `${sections.filter(Boolean).join('\n\n')}\n`;
}

/**
 * `/llms-full.txt`: the whole site as plain text, one section per document, from the same documents the Ask agent
 * searches and embeds (`siteDocs`).
 */
export function buildLlmsFullTxt(docs: SiteDoc[]): string {
  const body = docs.map((doc) => `## ${doc.title}\n\nSource: ${doc.url}\n\n${docText(doc)}`);
  return `# ${profile.name}: full text\n\n> ${profile.title}. ${profile.bio}\n\n${body.join('\n\n')}\n`;
}
