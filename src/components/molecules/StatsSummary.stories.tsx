import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PENDING_OVERALL, SAMPLE_OVERALL } from '@/lib/vitals/sampleData';
import { StatsSummary } from './StatsSummary';

const meta = {
  title: 'Molecules/StatsSummary',
  component: StatsSummary,
  args: { overall: SAMPLE_OVERALL, views: 1184 },
} satisfies Meta<typeof StatsSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Collecting: Story = { args: { overall: PENDING_OVERALL, views: 7 } };
