import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { orkhonInscriptions } from '@/data/orkhon';
import { tughraExamples } from '@/data/tughra';
import { SourcedFigure } from './SourcedFigure';

const meta = {
  title: 'Molecules/SourcedFigure',
  component: SourcedFigure,
  args: { image: tughraExamples[1], className: 'max-w-sm' },
} satisfies Meta<typeof SourcedFigure>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Landscape: Story = {};
export const Portrait: Story = { args: { image: orkhonInscriptions[0], aspect: 'portrait' } };
