import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SAMPLE_OVERVIEW } from '@/lib/admin/sampleData';
import { DailyBars } from './DailyBars';

const meta = {
  title: 'Atoms/DailyBars',
  component: DailyBars,
  args: {
    days: SAMPLE_OVERVIEW.perDay.map((d) => ({ day: d.day, value: d.chats })),
    label: 'Chats started per day, last 30 days',
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
  parameters: {
    docs: { description: { component: 'A count per day as bars, server-rendered SVG with a tooltip per bar (the admin dashboard).' } },
  },
} satisfies Meta<typeof DailyBars>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { days: SAMPLE_OVERVIEW.perDay.map((d) => ({ day: d.day, value: 0 })) } };
