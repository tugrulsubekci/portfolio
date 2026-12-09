import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ANALYTICS_OPT_OUT_KEY } from '@/lib/analytics';
import { AnalyticsOptOut } from './AnalyticsOptOut';

const meta = {
  title: 'Molecules/AnalyticsOptOut',
  component: AnalyticsOptOut,
} satisfies Meta<typeof AnalyticsOptOut>;
export default meta;

type Story = StoryObj<typeof meta>;

/** A visitor who hasn't opted out. */
export const Counted: Story = {
  beforeEach: () => {
    localStorage.removeItem(ANALYTICS_OPT_OUT_KEY);
  },
};

/** A visitor who has opted out in this browser. */
export const OptedOut: Story = {
  beforeEach: () => {
    localStorage.setItem(ANALYTICS_OPT_OUT_KEY, '1');
    return () => localStorage.removeItem(ANALYTICS_OPT_OUT_KEY);
  },
};
