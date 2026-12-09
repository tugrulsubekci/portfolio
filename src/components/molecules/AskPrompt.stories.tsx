import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AskPrompt } from './AskPrompt';

const meta = {
  title: 'Molecules/AskPrompt',
  component: AskPrompt,
  // The prompt shows once the cookie banner is answered; the story sets that up.
  decorators: [
    (Story) => (
      <div data-consent="answered" className="max-w-sm">
        {Story()}
      </div>
    ),
  ],
} satisfies Meta<typeof AskPrompt>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
