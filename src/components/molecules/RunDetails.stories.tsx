import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SAMPLE_CHAT } from '@/lib/admin/sampleData';
import { RunDetails } from './RunDetails';

const meta = {
  title: 'Molecules/RunDetails',
  component: RunDetails,
  args: { run: SAMPLE_CHAT.runs[0] },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
  parameters: {
    docs: { description: { component: 'How one Ask reply was made, on the admin chat page: models tried, tools, timings, outcome.' } },
  },
} satisfies Meta<typeof RunDetails>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AfterAFallback: Story = {};
export const FirstModel: Story = { args: { run: SAMPLE_CHAT.runs[1] } };
export const Sent: Story = { args: { run: { ...SAMPLE_CHAT.runs[1], approval: 'sent', tools: ['send_message'] } } };
export const Failed: Story = {
  args: {
    run: {
      ...SAMPLE_CHAT.runs[0],
      outcome: 'error',
      answeredBy: null,
      models: SAMPLE_CHAT.runs[0].models.map((call) => ({ model: call.model, ms: call.ms, error: '503 Service Unavailable' })),
      firstWordMs: null,
      error: 'Every model failed.',
    },
  },
};
