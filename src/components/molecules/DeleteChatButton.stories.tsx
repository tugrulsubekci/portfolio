import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { DeleteChatButton } from './DeleteChatButton';

const meta = {
  title: 'Molecules/DeleteChatButton',
  component: DeleteChatButton,
  args: { chatId: 'Xb2kq9LmT0aZ', onDelete: fn(async () => {}) },
} satisfies Meta<typeof DeleteChatButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
