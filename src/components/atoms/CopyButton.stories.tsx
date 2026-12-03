import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CopyButton } from './CopyButton';

const meta = {
  title: 'Atoms/CopyButton',
  component: CopyButton,
  args: { value: '𐱃𐰆𐰍𐰺𐰆𐰞', label: 'Copy runes' },
} satisfies Meta<typeof CopyButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Disabled while there is nothing to copy. */
export const Empty: Story = { args: { value: '' } };
