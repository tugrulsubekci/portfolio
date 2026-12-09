import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { EMPTY_ASK_STATS } from '@/lib/agent/stats';
import { AskStats } from './AskStats';

const meta = {
  title: 'Organisms/AskStats',
  component: AskStats,
  args: {
    stats: {
      windowDays: 28,
      chats: 142,
      questions: 311,
      replies: 318,
      answeredShare: 0.987,
      firstWordP75: 2140,
      messagesSent: 6,
      tools: [
        { name: 'search_site', replies: 164 },
        { name: 'get_project', replies: 58 },
        { name: 'read_post', replies: 41 },
        { name: 'make_tughra', replies: 23 },
        { name: 'write_runes', replies: 12 },
        { name: 'send_message', replies: 7 },
      ],
      models: [
        { name: 'alibaba/qwen3.7-flash', replies: 297 },
        { name: 'openai/gpt-5-mini', replies: 21 },
      ],
    },
  },
} satisfies Meta<typeof AskStats>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** The first days: counts show, rates and timings wait for 20 replies. */
export const Collecting: Story = {
  args: {
    stats: {
      ...EMPTY_ASK_STATS,
      chats: 3,
      questions: 5,
      replies: 5,
      models: [{ name: 'alibaba/qwen3.7-flash', replies: 5 }],
    },
  },
};
export const Empty: Story = { args: { stats: EMPTY_ASK_STATS } };
