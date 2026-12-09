import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { tughraParts } from '@/data/tughra';
import { TughraAnatomy } from './TughraAnatomy';

const meta = {
  title: 'Molecules/TughraAnatomy',
  component: TughraAnatomy,
  args: { parts: tughraParts, className: 'max-w-2xl text-strong' },
} satisfies Meta<typeof TughraAnatomy>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Unmarked: Story = { args: { parts: [] } };
