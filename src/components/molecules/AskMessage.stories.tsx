import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { SAMPLE_CONVERSATION, SAMPLE_MESSAGE_PART } from '@/lib/agent/stubTransport';
import { AskMessage } from './AskMessage';

const meta = {
  title: 'Molecules/AskMessage',
  component: AskMessage,
  args: { message: SAMPLE_CONVERSATION[1] },
  argTypes: { message: { control: false } },
  decorators: [
    (Story) => (
      <ol className="flex max-w-md flex-col gap-5">
        <Story />
      </ol>
    ),
  ],
  parameters: {
    nextjs: { appDirectory: true },
    docs: {
      description: {
        component:
          'One message in the Ask panel. Replies render a small, safe Markdown (paragraphs, lists, bold, links) and tool results as site components. A message to Tugrul shows as he would get it, with Send and Don’t send until the visitor answers.',
      },
    },
  },
} satisfies Meta<typeof AskMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Visitor: Story = { args: { message: SAMPLE_CONVERSATION[0] } };
export const Reply: Story = {};
export const Tughra: Story = { args: { message: SAMPLE_CONVERSATION[3] } };
export const Runes: Story = { args: { message: SAMPLE_CONVERSATION[5] } };
export const Working: Story = {
  args: {
    message: {
      id: 'w',
      role: 'assistant',
      parts: [{ type: 'dynamic-tool', toolName: 'search_site', toolCallId: 'c', state: 'input-available', input: { query: 'card games' } }],
    },
  },
};

const messageWith = (part: Partial<typeof SAMPLE_MESSAGE_PART>) => ({
  id: 'm',
  role: 'assistant' as const,
  parts: [{ ...SAMPLE_MESSAGE_PART, ...part } as typeof SAMPLE_MESSAGE_PART],
});

/** The agent wants to send Tugrul a message: nothing goes until the visitor chooses Send. */
export const MessageToSend: Story = { args: { message: messageWith({}), onApproval: fn() } };
export const MessageSent: Story = {
  args: { message: messageWith({ state: 'output-available', output: JSON.stringify({ sent: true }), approval: { id: 'm1', approved: true } } as never) },
};
export const MessageNotSent: Story = {
  args: { message: messageWith({ state: 'output-error', errorText: 'declined', approval: { id: 'm1', approved: false } } as never) },
};
