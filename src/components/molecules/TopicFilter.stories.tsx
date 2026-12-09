import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TopicFilter } from './TopicFilter';

const topics = [
  { slug: 'ai', count: 2 },
  { slug: 'design', count: 2 },
  { slug: 'nextjs', count: 2 },
  { slug: 'svg', count: 2 },
  { slug: 'typescript', count: 2 },
  { slug: 'branding', count: 1 },
  { slug: 'design-systems', count: 1 },
  { slug: 'heritage', count: 1 },
  { slug: 'mdx', count: 1 },
];

const meta = {
  title: 'Molecules/TopicFilter',
  component: TopicFilter,
  args: { topics, total: 4 },
} satisfies Meta<typeof TopicFilter>;
export default meta;

export const AllPosts: StoryObj<typeof meta> = {};

export const TopicSelected: StoryObj<typeof meta> = { args: { active: 'design' } };

/** A topic outside the first eight still shows, filled, when it is the one selected. */
export const RareTopicSelected: StoryObj<typeof meta> = { args: { active: 'mdx' } };

export const Mobile: StoryObj<typeof meta> = {
  globals: { viewport: { value: 'mobile1' } },
};
