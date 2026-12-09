import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { aboutParagraphs, profile, type RichTextParagraph } from '@/data/profile';
import { projects } from '@/data/projects';
import type { Post } from '@/lib/blog/posts';
import { postUrl } from '@/lib/blog/schema';
import { withProjects } from '@/lib/projectRefs';
import { SITE_URL } from '@/lib/site';

/**
 * The site's content as plain-text documents, one per post, project, job and degree, plus the About text, each with the URL that
 * shows it. `src/data/` and the MDX posts stay the source; this is the one projection of them that search, the
 * embeddings (`src/lib/rag/`) and `/llms-full.txt` read, so they can't drift apart.
 */
export interface SiteDoc {
  id: string;
  kind: 'about' | 'job' | 'degree' | 'project' | 'post';
  title: string;
  url: string;
  /** Posts keep their `##` sections, so chunks don't straddle two topics; everything else is one section. */
  sections: { heading?: string; text: string }[];
}

/** The site's pages, for `/llms.txt` and the agent's fact sheet (too short to be worth searching). */
export const SITE_PAGES = [
  { path: '', title: 'Home', note: 'About, experience and education (each with its projects) and selected projects' },
  { path: '/archive', title: 'Project archive', note: 'Every project, by year' },
  { path: '/blog', title: 'Blog', note: 'Build logs and notes' },
  { path: '/tughra', title: 'Tughra maker', note: 'Write a name in Orkhon runes and draw it as a tughra (a seal)' },
  { path: '/stats', title: 'Site stats', note: 'Real-user Core Web Vitals against public SLOs, updated hourly' },
  { path: '/privacy', title: 'Privacy', note: 'What the site collects, the cookies it sets and the analytics opt-out' },
];

/** A paragraph as Markdown: links keep their URL, so the agent can cite them. */
export const paragraphToMarkdown = (paragraph: RichTextParagraph) =>
  paragraph.map((s) => (typeof s === 'string' ? s : `[${s.text}](${s.href})`)).join('');

/**
 * Plain text of an MDX post body: drops imports, JSX tags, code fences and Markdown punctuation, keeping the words
 * the agent searches and quotes.
 */
export function mdxToText(body: string): string {
  return body
    .replace(/^(import|export) .*$/gm, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>|]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** A post body split at its `##` headings (code fences can't hold a heading), as plain text. */
export function postSections(body: string): SiteDoc['sections'] {
  const sections: SiteDoc['sections'] = [];
  let heading: string | undefined;
  let lines: string[] = [];
  let inFence = false;
  const flush = () => {
    const text = mdxToText(lines.join('\n'));
    if (text) sections.push(heading ? { heading, text } : { text });
    lines = [];
  };
  // Posts on disk may have CRLF endings, and `.` in a regex stops at \r, so a heading line would never match.
  for (const line of body.split(/\r?\n/)) {
    if (line.startsWith('```')) inFence = !inFence;
    const match = !inFence && /^##\s+(.+)$/.exec(line);
    if (match) {
      flush();
      heading = mdxToText(match[1]);
    } else lines.push(line);
  }
  flush();
  return sections;
}

/** A document's whole text, headings included. */
export const docText = (doc: SiteDoc) =>
  doc.sections.map((s) => (s.heading ? `${s.heading}\n${s.text}` : s.text)).join('\n\n');

type PostInput = Pick<Post, 'slug' | 'title' | 'description' | 'body'>;

/** Every document on the site. `posts` is passed in (published ones in production; fixed ones in tests). */
export function siteDocs(posts: PostInput[]): SiteDoc[] {
  const one = (text: string) => [{ text }];
  return [
    {
      id: 'about',
      kind: 'about',
      title: `About ${profile.name}`,
      url: `${SITE_URL}/`,
      sections: one([`${profile.name}, ${profile.title}. ${profile.bio}`, ...aboutParagraphs.map(paragraphToMarkdown)].join('\n\n')),
    },
    ...withProjects(experiences, projects).map((job) => ({
      id: `job:${job.company}`,
      kind: 'job' as const,
      title: `${job.title}, ${job.company}`,
      url: `${SITE_URL}/#experience`,
      sections: one(
        [
          `${job.title} at ${job.company} (${job.period}).`,
          ...job.bullets,
          job.projects.length ? `Projects: ${job.projects.map((r) => r.project.title).join(', ')}.` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      ),
    })),
    ...withProjects(education, projects).map((d) => ({
      id: `degree:${d.degree}`,
      kind: 'degree' as const,
      title: `${d.degree}, ${d.school}`,
      url: `${SITE_URL}/#education`,
      sections: one(
        [
          `${d.degree} at ${d.school}, ${d.location} (${d.period}). Grade: ${d.grade}.`,
          d.summary,
          d.projects.length ? `Projects: ${d.projects.map((r) => r.project.title).join(', ')}.` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      ),
    })),
    ...projects.map((p) => ({
      id: `project:${p.title}`,
      kind: 'project' as const,
      title: p.title,
      url: `${SITE_URL}/archive`,
      sections: one(`${p.summary}. ${p.description}\n${p.kind}, ${p.madeAt}, ${p.date.split('/')[2]}. Tech: ${p.tech.join(', ')}.`),
    })),
    ...posts.map((p) => ({
      id: `post:${p.slug}`,
      kind: 'post' as const,
      title: p.title,
      url: postUrl(p.slug),
      sections: [{ text: p.description }, ...postSections(p.body)],
    })),
  ];
}
