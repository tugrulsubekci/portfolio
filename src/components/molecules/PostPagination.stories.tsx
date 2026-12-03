import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PostPagination } from './PostPagination';

const meta = {
  title: 'Molecules/PostPagination',
  component: PostPagination,
  args: { page: 1, pages: 2 },
} satisfies Meta<typeof PostPagination>;
export default meta;

export const FirstPage: StoryObj<typeof meta> = {};

export const LastPage: StoryObj<typeof meta> = { args: { page: 2 } };

/** Many pages: the ends and the current page's neighbours, with gaps. */
export const ManyPages: StoryObj<typeof meta> = { args: { page: 5, pages: 10 } };

export const InTopic: StoryObj<typeof meta> = { args: { page: 1, pages: 3, topic: 'design' } };

export const Mobile: StoryObj<typeof meta> = {
  args: { page: 5, pages: 10 },
  globals: { viewport: { value: 'mobile1' } },
};
