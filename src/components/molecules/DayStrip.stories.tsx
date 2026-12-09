import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { dayCells } from '@/lib/vitals/days';
import { SAMPLE_NOW, SAMPLE_TREND } from '@/lib/vitals/sampleData';
import { DayStrip } from './DayStrip';

const meta = {
  title: 'Molecules/DayStrip',
  component: DayStrip,
  args: { metric: 'LCP', cells: dayCells('LCP', SAMPLE_TREND.LCP, SAMPLE_NOW) },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
  parameters: { docs: { description: { component: 'One Core Web Vital day by day on /stats: each day rated by its p75.' } } },
} satisfies Meta<typeof DayStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithPoorDays: Story = { args: { metric: 'CLS', cells: dayCells('CLS', SAMPLE_TREND.CLS, SAMPLE_NOW) } };
export const NoData: Story = { args: { cells: dayCells('LCP', [], SAMPLE_NOW) } };
