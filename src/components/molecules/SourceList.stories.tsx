import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { orkhonSources } from '@/data/orkhon';
import { SourceList } from './SourceList';

const meta = {
  title: 'Molecules/SourceList',
  component: SourceList,
  args: { sources: orkhonSources },
} satisfies Meta<typeof SourceList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
