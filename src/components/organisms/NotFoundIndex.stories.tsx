import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { notFoundPages } from '@/data/notFound';
import { NotFoundIndex } from './NotFoundIndex';

const meta = {
  title: 'Organisms/NotFoundIndex',
  component: NotFoundIndex,
  args: {
    pages: notFoundPages,
    posts: [
      { slug: 'startup-years-without-ai', title: 'My Startup Journey: Sugar Technology and RapidRender', date: '2026-11-27' },
      { slug: 'chemical-engineering-to-software', title: 'From Reactors to Load Balancers: What Chemical Engineering Taught Me About Software', date: '2026-11-23' },
      { slug: 'starting-cardgameshub', title: 'How a Lost Freelance Gig Became My Own Card Games Platform', date: '2026-11-20' },
      { slug: 'blog-posts-as-code', title: 'Blog Posts as Code: AI Drafts, I Own the Facts', date: '2026-11-17' },
    ],
  },
  parameters: {
    nextjs: { appDirectory: true },
    docs: { description: { component: 'The 404’s way back: every page, the latest posts and the Ask prompt (shown once the cookie banner is answered).' } },
  },
} satisfies Meta<typeof NotFoundIndex>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoPosts: Story = { args: { posts: [] } };
