import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { orkhonScriptParagraphs } from '@/data/orkhon';
import { aboutParagraphs } from '@/data/profile';
import { Prose } from './Prose';

const meta = {
  title: 'Atoms/Prose',
  component: Prose,
  args: { paragraphs: aboutParagraphs },
} satisfies Meta<typeof Prose>;
export default meta;
type Story = StoryObj<typeof meta>;

export const About: Story = {};
export const WithLinks: Story = { args: { paragraphs: orkhonScriptParagraphs } };
