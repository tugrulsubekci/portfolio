import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SAMPLE_CONVERSATION, SAMPLE_MESSAGE_CONVERSATION, stubTransport } from '@/lib/agent/stubTransport';
import { AskPanel } from './AskPanel';

const meta = {
  title: 'Organisms/AskPanel',
  component: AskPanel,
  args: {
    open: true,
    onOpenChange: () => {},
    // Stories never call the agent: every message gets this reply.
    transport: stubTransport('This is a story, so the agent is stubbed. On the site it answers from the site’s content.'),
  },
  argTypes: { transport: { control: false }, initialMessages: { control: false } },
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    docs: {
      description: {
        component:
          'The site agent’s chat (`/api/agent`): a card floating above `AskLauncher` from `sm`, full screen on phones. It doesn’t block the page; Escape or Minimise closes it. Tool results render as site components: a tughra, runes with Copy, status lines with a check once done. A message to Tugrul waits for the visitor’s Send or Don’t send.',
      },
    },
  },
} satisfies Meta<typeof AskPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

/** No messages yet: an intro and suggestions. */
export const Empty: Story = {};

/** A conversation with each kind of tool result. */
export const Conversation: Story = { args: { initialMessages: SAMPLE_CONVERSATION } };

/** The agent has written a message to Tugrul; Send or Don't send answers it (the stub then "sends" it). */
export const SendMessage: Story = { args: { initialMessages: SAMPLE_MESSAGE_CONVERSATION } };

export const Phone: Story = {
  args: { initialMessages: SAMPLE_CONVERSATION },
  globals: { viewport: { value: 'mobile1' } },
};
