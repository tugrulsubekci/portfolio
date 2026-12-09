import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { VitalsTable } from './VitalsTable';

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
  title: 'Organisms/VitalsTable',
  component: VitalsTable,
  args: {
    caption: 'p75 by page, last 28 days',
    rowHeading: 'Page',
    rows: [
      row('Home', 612, 1380, 88, 0.01),
      row('Archive', 204, 2140, 120, 0.02),
      row('Blog posts', 341, 1620, 72, 0),
      row('Tughra maker', 96, 2710, 248, 0.04),
      row('Privacy', 12, 900, 40, 0),
    ],
  },
} satisfies Meta<typeof VitalsTable>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Below md the table becomes a ruled list. "Privacy" has too few views for a value. */
export const ByPage: Story = {};

export const ByDevice: Story = {
  args: {
    caption: 'p75 by device, last 28 days',
    rowHeading: 'Device',
    rows: [row('Phone', 702, 2380, 160, 0.03), row('Tablet', 41, 1700, 90, 0.01), row('Desktop', 522, 1100, 60, 0)],
  },
};
