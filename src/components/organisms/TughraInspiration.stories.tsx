import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { inspirationParagraphs, tughraExamples, tughraParts, tughraSources } from '@/data/tughra';
import { TughraInspiration } from './TughraInspiration';

const meta = {
  title: 'Organisms/TughraInspiration',
  component: TughraInspiration,
  args: { paragraphs: inspirationParagraphs, examples: tughraExamples, parts: tughraParts, sources: tughraSources },
} satisfies Meta<typeof TughraInspiration>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
