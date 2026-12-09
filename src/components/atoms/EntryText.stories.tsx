import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { EntryText } from './EntryText';

const meta = {
  title: 'Atoms/EntryText',
  component: EntryText,
  args: {
    children:
      'A platform for free online card games with real-time multiplayer. A Socket.io server runs multiplayer matches, and the Cribbage client runs Rust compiled to WebAssembly.',
  },
} satisfies Meta<typeof EntryText>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Capped at 62 characters a line. */
export const Prose: Story = {};

/** Fills its container, as in the project dialog. */
export const Full: Story = { args: { measure: 'full' }, decorators: [(Story) => <div className="max-w-sm">{Story()}</div>] };
