import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TableOfContents } from './TableOfContents';

const meta = {
  title: 'Molecules/TableOfContents',
  component: TableOfContents,
  args: {
    items: [
      { depth: 2, text: 'Why did I need a logo?', id: 'why' },
      { depth: 2, text: 'How is the logo constructed?', id: 'construction' },
      { depth: 3, text: 'The beak arc', id: 'beak' },
      { depth: 2, text: 'How do you test a logo?', id: 'tests' },
    ],
  },
} satisfies Meta<typeof TableOfContents>;
export default meta;

/** The sticky sidebar beside a post (from lg). */
export const Sidebar: StoryObj<typeof meta> = {};
/** Collapsible, at the top of a post below lg. */
export const Inline: StoryObj<typeof meta> = { args: { variant: 'inline' } };
