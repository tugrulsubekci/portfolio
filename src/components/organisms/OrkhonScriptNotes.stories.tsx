import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { orkhonAlphabetParagraphs, orkhonInscriptions, orkhonScriptParagraphs, orkhonSources } from '@/data/orkhon';
import { OrkhonScriptNotes } from './OrkhonScriptNotes';

const meta = {
  title: 'Organisms/OrkhonScriptNotes',
  component: OrkhonScriptNotes,
  args: {
    paragraphs: orkhonScriptParagraphs,
    inscriptions: orkhonInscriptions,
    alphabetParagraphs: orkhonAlphabetParagraphs,
    sources: orkhonSources,
  },
} satisfies Meta<typeof OrkhonScriptNotes>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
