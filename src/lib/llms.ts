import { profile } from '@/data/profile';
import type { PostFrontmatter } from '@/lib/blog/frontmatter';
import { SAME_AS } from '@/lib/schema';
import { SITE_URL } from '@/lib/site';

type PostLink = Pick<PostFrontmatter, 'slug' | 'title' | 'description'>;

const PAGES = [
  { path: '', title: 'Home', note: 'About, experience and education (each with its projects) and selected projects' },
  { path: '/archive', title: 'Project archive', note: 'Every project, by year' },
  { path: '/blog', title: 'Blog', note: 'Build logs and notes' },
  { path: '/tughra', title: 'Tughra maker', note: 'Write a name in Orkhon runes and draw it as a tughra' },
  { path: '/stats', title: 'Site stats', note: 'Real-user Core Web Vitals against public SLOs, updated hourly' },
];

/** `/llms.txt` (llmstxt.org): a Markdown map of the site for agents and LLM tools. */
export function buildLlmsTxt(posts: PostLink[]): string {
  const link = (title: string, url: string, note: string) => `- [${title}](${url}): ${note}`;
  const sections = [
    `# ${profile.name}`,
    `> ${profile.title}. ${profile.bio}`,
    `## Pages\n\n${PAGES.map((p) => link(p.title, `${SITE_URL}${p.path}`, p.note)).join('\n')}`,
    posts.length
      ? `## Posts\n\n${posts.map((p) => link(p.title, `${SITE_URL}/blog/${p.slug}`, p.description)).join('\n')}`
      : '',
    `## Elsewhere\n\n${SAME_AS.map((url) => `- ${url}`).join('\n')}\n- RSS: ${SITE_URL}/rss.xml`,
  ];
  return `${sections.filter(Boolean).join('\n\n')}\n`;
}
