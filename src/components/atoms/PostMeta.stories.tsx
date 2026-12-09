import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PostMeta } from './PostMeta';

const meta = {
  title: 'Atoms/PostMeta',
  component: PostMeta,
  args: { readingMinutes: 7, date: '2026-11-11' },
} satisfies Meta<typeof PostMeta>;
export default meta;

/** Stacked from `md`, one line below it. */
export const Default: StoryObj<typeof meta> = {};

export const Mobile: StoryObj<typeof meta> = {
  globals: { viewport: { value: 'mobile1' } },
};
