import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RelatedPosts } from './RelatedPosts';

const posts = [
  {
    slug: 'why-i-built-a-tughra-maker',
    title: 'Why I Sign My Projects With a Tughra, Not “Built by”',
    description:
      'I replaced “Designed by Tugrul Subekci” with a seal: my name in Orkhon runes, drawn as an Ottoman tughra. Why runes, why a heptagon, and how you can make one.',
    date: '2026-11-13',
    readingMinutes: 4,
    tags: ['design', 'svg', 'typescript', 'heritage'],
  },
  {
    slug: 'portfolio-as-a-product',
    title: 'Building My Portfolio as if It Were a Product',
    description:
      'My first portfolio copied someone else’s design. This one has a design system, CI quality gates and privacy built in, all next to a full-time job. Here’s why.',
    date: '2026-11-16',
    readingMinutes: 7,
    tags: ['portfolio', 'design-systems', 'nextjs', 'ai'],
  },
  {
    slug: 'blog-posts-as-code',
    title: 'Blog Posts as Code: AI Drafts, I Own the Facts',
    description:
      'I write my blog with Claude, but it interviews me and drafts only from my answers, and CI checks every post. The workflow, the code and what I still catch.',
    date: '2026-11-17',
    readingMinutes: 5,
    tags: ['writing', 'ai', 'nextjs', 'mdx'],
  },
];

const meta = {
  title: 'Organisms/RelatedPosts',
  component: RelatedPosts,
  args: { posts },
} satisfies Meta<typeof RelatedPosts>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Under "How I Turned My Name Into a Logo Built From Code". */
export const Default: Story = {};
export const One: Story = { args: { posts: posts.slice(0, 1) } };
