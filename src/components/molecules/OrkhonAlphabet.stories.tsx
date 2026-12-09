import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { OrkhonAlphabet } from './OrkhonAlphabet';

const meta = {
  title: 'Molecules/OrkhonAlphabet',
  component: OrkhonAlphabet,
} satisfies Meta<typeof OrkhonAlphabet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
