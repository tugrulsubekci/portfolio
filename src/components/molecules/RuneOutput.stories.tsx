import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { transliterate } from '@/lib/orkhon';
import { RuneOutput } from './RuneOutput';

const meta = {
  title: 'Molecules/RuneOutput',
  component: RuneOutput,
  args: { runes: transliterate('Tuğrul').text, source: 'Tuğrul' },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof RuneOutput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sentence: Story = {
  args: { runes: transliterate('Türk bodun Kül Tigin', { historical: true }).text, source: 'Türk bodun Kül Tigin' },
};
export const Empty: Story = { args: { runes: '', source: '' } };
