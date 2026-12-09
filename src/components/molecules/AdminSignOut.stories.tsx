import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AdminSignOut } from './AdminSignOut';

const meta = {
  title: 'Molecules/AdminSignOut',
  component: AdminSignOut,
  parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof AdminSignOut>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
