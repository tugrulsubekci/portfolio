import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { drawTughraForName } from '@/lib/tughra';
import { TughraFigure } from './TughraFigure';

const meta = {
  title: 'Molecules/TughraFigure',
  component: TughraFigure,
  args: {
    drawing: drawTughraForName('Tuğrul Sübekci'),
    label: 'Tuğrul Sübekci as a tughra in Orkhon runes',
    className: 'h-80 w-full text-strong',
  },
  argTypes: { drawing: { control: false } },
} satisfies Meta<typeof TughraFigure>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Stacked: Story = {
  args: { drawing: drawTughraForName('Tuğrul Sübekci', { layout: 'stacked', tug: 'pennant', arms: 'arrows' }) },
};
export const SingleWord: Story = {
  args: { drawing: drawTughraForName('Bilge', { tug: 'horsetail', arms: 'sword' }), label: 'Bilge as a tughra in Orkhon runes' },
};
