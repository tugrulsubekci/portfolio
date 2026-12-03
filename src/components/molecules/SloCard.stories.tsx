import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SloCard } from './SloCard';

const days = (values: number[]) =>
  values.map((p75, i) => ({ day: `2026-11-${String(i + 1).padStart(2, '0')}`, p75 }));

const meta = {
  title: 'Molecules/SloCard',
  component: SloCard,
  args: {
    metric: 'LCP',
    summary: { samples: 1284, p75: 1460, good: 1262 },
    trend: days([1420, 1510, 1380, 1650, 1490, 1320, 1400, 1580, 1460, 1390]),
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof SloCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Met: Story = {};

export const Missed: Story = {
  args: {
    metric: 'INP',
    summary: { samples: 940, p75: 236, good: 802 },
    trend: days([170, 190, 210, 230, 240, 236, 228]),
  },
};

export const Cls: Story = {
  args: { metric: 'CLS', summary: { samples: 1290, p75: 0.012, good: 1281 }, trend: days([0.01, 0.02, 0.01, 0.01]) },
};

export const Collecting: Story = {
  args: { summary: { samples: 7, p75: 1200, good: 7 }, trend: [] },
};
