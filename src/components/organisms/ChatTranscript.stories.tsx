import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SAMPLE_CHAT } from '@/lib/admin/sampleData';
import { ChatTranscript } from './ChatTranscript';

const meta = {
  title: 'Organisms/ChatTranscript',
  component: ChatTranscript,
  args: { chat: SAMPLE_CHAT },
  argTypes: { chat: { control: false } },
  parameters: {
    nextjs: { appDirectory: true },
    docs: { description: { component: 'A kept Ask chat on the admin chat page, with how each reply was made.' } },
  },
} satisfies Meta<typeof ChatTranscript>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
