import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DeviceShares } from './DeviceShares';

const row = (label: string, views: number, lcp: number, inp: number, cls: number) => ({
  label,
  views,
  metrics: {
    LCP: { samples: views, p75: lcp, good: views },
    INP: { samples: Math.round(views * 0.6), p75: inp, good: views },
    CLS: { samples: views, p75: cls, good: views },
  },
});

const meta = {
  title: 'Organisms/DeviceShares',
  component: DeviceShares,
  args: { rows: [row('Phone', 561, 2710, 112, 0.02), row('Tablet', 84, 1600, 80, 0.01), row('Desktop', 539, 1200, 48, 0)] },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof DeviceShares>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const FewViews: Story = { args: { rows: [row('Phone', 12, 1900, 90, 0.01), row('Desktop', 9, 1100, 40, 0)] } };
