import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { splitFrontmatter, validateFrontmatter, type PostFrontmatter } from './frontmatter';
import { countWords, extractToc, readingMinutes, type TocItem } from './toc';

export interface Post extends PostFrontmatter {
  /** The MDX after the frontmatter. */
  body: string;
  headings: TocItem[];
  readingMinutes: number;
}

export const POSTS_DIR = join(process.cwd(), 'src/content/blog');

/** Drafts show in development, on Vercel preview deploys, and with BLOG_DRAFTS=1 (local Lighthouse). */
export const showDrafts = () =>
  process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview' || process.env.BLOG_DRAFTS === '1';

/** Parses and validates one post's source. Pure: the tests run it on every file. */
export function parsePost(source: string, fileSlug: string): Post {
  const { data, body } = splitFrontmatter(source);
  const fm = validateFrontmatter(data, fileSlug);
  const headings = extractToc(body);
  if (headings.filter((h) => h.depth === 2).length >= 4 && !fm.toc)
    throw new Error(`${fileSlug}.mdx has four or more ## sections: set toc: true`);
  return { ...fm, body, headings, readingMinutes: readingMinutes(countWords(body)) };
}

/** Every post on disk, drafts included, newest first. */
export function readAllPosts(dir = POSTS_DIR): Post[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => parsePost(readFileSync(join(dir, file), 'utf8'), file.replace(/\.mdx$/, '')))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** The posts this build publishes, newest first. */
export const getPosts = (): Post[] => readAllPosts().filter((post) => !post.draft || showDrafts());

export const getPost = (slug: string): Post | undefined => getPosts().find((post) => post.slug === slug);

/** Whether the blog has anything to show (the nav hides "Blog" until it does). */
export const hasPosts = () => getPosts().length > 0;
