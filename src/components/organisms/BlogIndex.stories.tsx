import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { topicsOf } from '@/lib/blog/listing';
import { BlogIndex } from './BlogIndex';

const posts = [
  {
    slug: 'blog-posts-as-code',
    title: 'Blog Posts as Code: AI Drafts, I Own the Facts',
    description: 'I write my blog with Claude, but it interviews me and drafts only from my answers, and CI checks every post. The workflow, the code and what I still catch.',
    date: '2026-11-17',
    readingMinutes: 6,
    tags: ['writing', 'ai', 'nextjs', 'mdx'],
  },
  {
    slug: 'portfolio-as-a-product',
    title: 'Building My Portfolio as if It Were a Product',
    description: 'My first portfolio copied someone else’s design. This one has a design system, CI quality gates and privacy built in, all next to a full-time job. Here’s why.',
    date: '2026-11-16',
    readingMinutes: 7,
    tags: ['portfolio', 'design-systems', 'nextjs', 'ai'],
  },
  {
    slug: 'why-i-built-a-tughra-maker',
    title: 'Why I Sign My Projects With a Tughra, Not “Built by”',
    description: 'I replaced “Designed by Tugrul Subekci” with a seal: my name in Orkhon runes, drawn as an Ottoman tughra. Why runes, why a heptagon, and how you can make one.',
    date: '2026-11-13',
    readingMinutes: 5,
    tags: ['design', 'svg', 'typescript', 'heritage'],
  },
  {
    slug: 'logo-as-code',
    title: 'How I Turned My Name Into a Logo Built From Code',
    description: 'From generic AI logos to a falcon-and-rune mark in two hours: built on a 64-unit grid, guarded by 11 tests, one TypeScript source for 9 icons.',
    date: '2026-11-11',
    readingMinutes: 7,
    tags: ['design', 'svg', 'typescript', 'branding'],
  },
];

const meta = {
  title: 'Organisms/BlogIndex',
  component: BlogIndex,
  args: { posts, topics: topicsOf(posts), total: posts.length, page: 1, pages: 1 },
} satisfies Meta<typeof BlogIndex>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Topic: StoryObj<typeof meta> = {
  args: { topic: 'design', posts: posts.filter((p) => p.tags.includes('design')) },
};

/** At twenty posts: the second of two pages. */
export const Paged: StoryObj<typeof meta> = { args: { page: 2, pages: 2, total: 20 } };

export const Mobile: StoryObj<typeof meta> = {
  args: { page: 1, pages: 2, total: 20 },
  globals: { viewport: { value: 'mobile1' } },
};
