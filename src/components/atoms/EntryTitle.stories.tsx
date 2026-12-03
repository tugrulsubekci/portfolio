import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { EntryTitle } from './EntryTitle';

const meta = {
  title: 'Atoms/EntryTitle',
  component: EntryTitle,
  args: { children: 'Software Engineer · Sugar Technology' },
} satisfies Meta<typeof EntryTitle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Inside a linked entry: hover the block and the title turns ink. */
export const GroupHover: Story = {
  args: { children: 'cardgameshub.io', hover: 'group' },
  render: (args) => (
    <a href="https://cardgameshub.io/" className="group block">
      <EntryTitle {...args} />
    </a>
  ),
};
