import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { socialLinks } from '@/data/social';
import type { Post } from '@/lib/blog/posts';
import { postUrl } from '@/lib/blog/schema';
import { SITE_PAGES } from '@/lib/content/docs';
import { sortProjectsByDate } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';

type PostSummary = Pick<Post, 'slug' | 'title'>;

/**
 * The index the agent always has: who Tugrul is, his jobs and degrees (one line each), the names of his projects and
 * posts, how to reach him and the site's pages. Everything else (what a job or project involved, its tech, what a
 * post says) comes from `search_site`, so the prompt stays small (about 1k tokens) and the same size as the site grows.
 */
export function buildFactSheet(posts: PostSummary[]): string {
  return [
    `# ${profile.name}, ${profile.title}`,
    profile.bio,
    '## Jobs (newest first)',
    experiences.map((job) => `- ${job.title}, ${job.company} (${job.period})`).join('\n'),
    '## Degrees',
    education.map((d) => `- ${d.degree}, ${d.school}, ${d.location} (${d.period}). Grade: ${d.grade}`).join('\n'),
    `## Projects (newest first; all at ${SITE_URL}/archive)`,
    sortProjectsByDate(projects)
      .map((p) => p.title)
      .join(', '),
    `## Blog posts (${SITE_URL}/blog)`,
    posts.map((p) => `- [${p.title}](${postUrl(p.slug)})`).join('\n'),
    '## Contact',
    socialLinks.map((l) => `- ${l.name}: ${l.url.replace(/^mailto:/, '')}`).join('\n'),
    '## Pages',
    SITE_PAGES.map((p) => `- ${SITE_URL}${p.path || '/'} ${p.title}: ${p.note}`).join('\n'),
  ].join('\n\n');
}
