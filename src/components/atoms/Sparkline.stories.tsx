import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Sparkline } from './Sparkline';

const meta = {
  title: 'Atoms/Sparkline',
  component: Sparkline,
  args: {
    values: [1420, 1510, 1380, 1650, 1490, 1320, 1400, 1580, 1460, 1390, 1350, 1440],
    threshold: 2500,
    label: 'Daily p75 LCP over the last 12 days, against the 2.5 s target',
  },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof Sparkline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const UnderTarget: Story = {};
export const CrossingTarget: Story = {
  args: { values: [160, 180, 210, 240, 230, 190, 170], threshold: 200, label: 'Daily p75 INP, crossing the target' },
};
export const NoTrendYet: Story = { args: { values: [1400], label: 'Not enough days of LCP data for a trend yet' } };
