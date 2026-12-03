import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Kicker } from './Kicker';

const meta = {
  title: 'Atoms/Kicker',
  component: Kicker,
  args: { children: 'Software Engineer' },
} satisfies Meta<typeof Kicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const PageKicker: Story = { args: { children: 'Archive · 16 projects · 2020–2024' } };
