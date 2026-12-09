import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PENDING_OVERALL, SAMPLE_NOW, SAMPLE_OVERALL, SAMPLE_TREND } from '@/lib/vitals/sampleData';
import { SloBoard } from './SloBoard';

const meta = {
  title: 'Organisms/SloBoard',
  component: SloBoard,
  args: { overall: SAMPLE_OVERALL, trend: SAMPLE_TREND, now: SAMPLE_NOW },
  parameters: { docs: { description: { component: '/stats objectives: a day strip per Core Web Vital, then p75, target, verdict and budget.' } } },
} satisfies Meta<typeof SloBoard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Collecting: Story = { args: { overall: PENDING_OVERALL, trend: { LCP: [], INP: [], CLS: [] } } };
