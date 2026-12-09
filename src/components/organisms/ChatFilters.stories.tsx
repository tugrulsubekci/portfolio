import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ChatFilters } from './ChatFilters';

const meta = {
  title: 'Organisms/ChatFilters',
  component: ChatFilters,
  args: { filter: 'all' },
  parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof ChatFilters>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Searching: Story = { args: { search: 'tughra', filter: 'fallback' } };
