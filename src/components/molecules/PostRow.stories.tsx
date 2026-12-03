import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PostRow } from './PostRow';

const meta = {
  title: 'Molecules/PostRow',
  component: PostRow,
  args: {
    post: {
      slug: 'logo-as-code',
      title: 'How I Turned My Name Into a Logo Built From Code',
      description: 'From generic AI logos to a falcon-and-rune mark in two hours: built on a 64-unit grid, guarded by 11 tests, one TypeScript source for 9 icons.',
      date: '2026-11-11',
      readingMinutes: 7,
      tags: ['design', 'svg', 'typescript', 'branding'],
    },
  },
} satisfies Meta<typeof PostRow>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Mobile: StoryObj<typeof meta> = {
  globals: { viewport: { value: 'mobile1' } },
};
