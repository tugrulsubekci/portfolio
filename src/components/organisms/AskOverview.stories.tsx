import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { EMPTY_OVERVIEW, SAMPLE_CHATS, SAMPLE_OVERVIEW } from '@/lib/admin/sampleData';
import { AskOverview } from './AskOverview';

const meta = {
  title: 'Organisms/AskOverview',
  component: AskOverview,
  args: {
    overview: SAMPLE_OVERVIEW,
    attention: SAMPLE_CHATS.filter((chat) => chat.sentMessage || chat.fellBack || chat.failed),
    latest: SAMPLE_CHATS,
  },
  parameters: {
    docs: {
      description: {
        component: 'The admin’s front page: Ask over a period (7, 30 or 90 days), chats that need a look, models, tools and the latest chats.',
      },
    },
  },
} satisfies Meta<typeof AskOverview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { overview: EMPTY_OVERVIEW, attention: [], latest: [] } };
