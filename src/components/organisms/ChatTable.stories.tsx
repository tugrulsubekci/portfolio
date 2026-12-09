import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SAMPLE_CHATS } from '@/lib/admin/sampleData';
import { ChatTable } from './ChatTable';

const meta = {
  title: 'Organisms/ChatTable',
  component: ChatTable,
  args: { chats: SAMPLE_CHATS },
  parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof ChatTable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoMatches: Story = { args: { chats: [] } };
