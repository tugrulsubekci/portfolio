import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { choicesSection, statisticsSection } from '@/data/privacy';
import { AnalyticsOptOut } from './AnalyticsOptOut';
import { PolicySection } from './PolicySection';

const meta = {
  title: 'Molecules/PolicySection',
  component: PolicySection,
  args: statisticsSection,
} satisfies Meta<typeof PolicySection>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** With a control after the copy, as in "Your choices". */
export const WithControl: Story = {
  args: { ...choicesSection, children: <AnalyticsOptOut /> },
};
