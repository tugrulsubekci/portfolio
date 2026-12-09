import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SectionHeading } from './SectionHeading';

const meta = {
  title: 'Atoms/SectionHeading',
  component: SectionHeading,
  args: { number: '02', children: 'Experience' },
  parameters: {
    docs: {
      description: {
        component:
          'Mono number + serif title. Stacked (number above title) from `lg` up, where it sits in the margin column; inline below `lg`.',
      },
    },
  },
} satisfies Meta<typeof SectionHeading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LongTitle: Story = { args: { number: '03', children: 'Selected projects' } };
