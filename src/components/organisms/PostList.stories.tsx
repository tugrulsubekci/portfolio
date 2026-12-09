import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PostList } from './PostList';

const post = {
  slug: 'logo-as-code',
  title: 'How I Turned My Name Into a Logo Built From Code',
  description: 'From generic AI logos to a falcon-and-rune mark in two hours: built on a 64-unit grid, guarded by 11 tests, one TypeScript source for 9 icons.',
  date: '2026-11-11',
  readingMinutes: 7,
  tags: ['design', 'svg', 'typescript', 'branding'],
};

const meta = {
  title: 'Organisms/PostList',
  component: PostList,
  args: {
    posts: [post, { ...post, slug: 'second', title: 'A second post', date: '2026-10-02', readingMinutes: 3, tags: ['ai'] }],
  },
} satisfies Meta<typeof PostList>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Empty: StoryObj<typeof meta> = { args: { posts: [] } };
