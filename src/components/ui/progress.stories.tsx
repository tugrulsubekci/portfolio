import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Progress } from './progress';

const meta = {
  title: 'UI/Progress',
  component: Progress,
  args: { value: 62, 'aria-label': 'Progress' },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Site variant: error budget on /stats
export const Budget: Story = { args: { variant: 'budget', 'aria-label': 'LCP error budget left' } };
export const BudgetSpent: Story = {
  args: { variant: 'budget', tone: 'danger', value: 0, 'aria-label': 'INP error budget left' },
};
