import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AskOverview } from '@/components/organisms/AskOverview';
import { ChatTable } from '@/components/organisms/ChatTable';
import { SAMPLE_CHATS, SAMPLE_OVERVIEW } from '@/lib/admin/sampleData';
import { AdminShell } from './AdminShell';

const meta = {
  title: 'Templates/AdminShell',
  component: AdminShell,
  args: {
    signedInAs: 'Tugrul Subekci',
    active: '/admin',
    children: (
      <AskOverview
        overview={SAMPLE_OVERVIEW}
        attention={SAMPLE_CHATS.filter((chat) => chat.sentMessage || chat.fellBack || chat.failed)}
        latest={SAMPLE_CHATS}
      />
    ),
  },
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    docs: { description: { component: 'The admin pages’ frame: a sidebar that stays dark in either theme, beside the page.' } },
  },
} satisfies Meta<typeof AdminShell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {};
export const Chats: Story = { args: { active: '/admin/chats', children: <ChatTable chats={SAMPLE_CHATS} /> } };
