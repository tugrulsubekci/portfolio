import { parse } from 'yaml';

/** A post's frontmatter, as written at the top of `src/content/blog/<slug>.mdx`. */
export interface PostFrontmatter {
  /** The H1, shown on the page and the share card. */
  title: string;
  /** The `<title>` tag: key phrase first, ending in `TITLE_SUFFIX`, 50–60 characters. */
  seoTitle: string;
  /** Meta and share description, 140–160 characters with the payoff in the first 120. */
  description: string;
  /** Equals the file name; permanent once published. */
  slug: string;
  /** Publication day, `YYYY-MM-DD`. */
  date: string;
  /** Last substantive update, `YYYY-MM-DD`, never before `date`. */
  updated: string;
  tags: string[];
  /** Show a table of contents (required with four or more H2 sections). */
  toc: boolean;
  /** Drafts are built in development and on preview deploys only. */
  draft: boolean;
  /** Optional slugs of posts to suggest first under this one ("Keep reading"); the rest are picked by topic and text. */
  related: string[];
}

export const TITLE_SUFFIX = ' | Tugrul Subekci';
export const SEO_TITLE_LENGTH = { min: 50, max: 60 } as const;
export const DESCRIPTION_LENGTH = { min: 140, max: 160 } as const;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Slugs the blog index uses for its own routes (`/blog/page/2`, `/blog/topic/design`). */
const RESERVED_SLUGS = new Set(['page', 'topic']);
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Splits `---` YAML frontmatter from the MDX body. */
export function splitFrontmatter(source: string): { data: unknown; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) throw new Error('missing --- frontmatter --- block');
  return { data: parse(match[1]), body: source.slice(match[0].length) };
}

const isDay = (value: unknown): value is string =>
  typeof value === 'string' && DAY.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

/**
 * Checks frontmatter against the blog's rules and returns it typed. Throws one error listing every
 * problem, so a bad post fails the build (and the tests) with a readable message.
 */
export function validateFrontmatter(data: unknown, fileSlug: string): PostFrontmatter {
  const fm = (data ?? {}) as Record<string, unknown>;
  const problems: string[] = [];
  const str = (key: string) => {
    const value = fm[key];
    if (typeof value !== 'string' || !value.trim()) problems.push(`${key} must be a non-empty string`);
    return typeof value === 'string' ? value : '';
  };

  const title = str('title');
  const seoTitle = str('seoTitle');
  const description = str('description');
  const slug = str('slug');

  if (seoTitle && !seoTitle.endsWith(TITLE_SUFFIX)) problems.push(`seoTitle must end with "${TITLE_SUFFIX}"`);
  if (seoTitle && (seoTitle.length < SEO_TITLE_LENGTH.min || seoTitle.length > SEO_TITLE_LENGTH.max))
    problems.push(`seoTitle is ${seoTitle.length} characters; keep it ${SEO_TITLE_LENGTH.min}–${SEO_TITLE_LENGTH.max}`);
  if (description && (description.length < DESCRIPTION_LENGTH.min || description.length > DESCRIPTION_LENGTH.max))
    problems.push(`description is ${description.length} characters; keep it ${DESCRIPTION_LENGTH.min}–${DESCRIPTION_LENGTH.max}`);
  if (slug && !SLUG.test(slug)) problems.push('slug must be lowercase words joined by hyphens');
  if (RESERVED_SLUGS.has(slug)) problems.push(`slug "${slug}" is reserved for the blog index`);
  if (slug && slug !== fileSlug) problems.push(`slug "${slug}" must match the file name "${fileSlug}"`);

  const { date, updated } = fm;
  if (!isDay(date)) problems.push('date must be a YYYY-MM-DD string (quote it if YAML reads it as a date)');
  if (!isDay(updated)) problems.push('updated must be a YYYY-MM-DD string');
  if (isDay(date) && isDay(updated) && updated < date) problems.push('updated must not be before date');

  const tags = fm.tags;
  if (!Array.isArray(tags) || !tags.length || !tags.every((t) => typeof t === 'string' && SLUG.test(t)))
    problems.push('tags must be a non-empty list of lowercase words joined by hyphens (each is a /blog/topic/ URL)');
  if (typeof fm.toc !== 'boolean') problems.push('toc must be true or false');
  if (fm.draft !== undefined && typeof fm.draft !== 'boolean') problems.push('draft must be true or false');
  const related = fm.related ?? [];
  if (!Array.isArray(related) || !related.every((s) => typeof s === 'string' && SLUG.test(s)))
    problems.push('related must be a list of post slugs');
  else if (related.includes(fileSlug)) problems.push('related must not list the post itself');
  else if (new Set(related).size !== related.length) problems.push('related lists a post twice');
  else if (related.length > 3) problems.push('related pins at most three posts (Keep reading shows three)');

  if (problems.length) throw new Error(`Invalid frontmatter in ${fileSlug}.mdx:\n- ${problems.join('\n- ')}`);

  return {
    title,
    seoTitle,
    description,
    slug,
    date: date as string,
    updated: updated as string,
    tags: tags as string[],
    toc: fm.toc as boolean,
    draft: fm.draft === true,
    related: related as string[],
  };
}

/** `2026-11-11` → `11 Nov 2026` (UTC, so the day never shifts with the build machine's zone). */
export const formatPostDate = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
