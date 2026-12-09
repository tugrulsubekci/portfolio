import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AskLauncher } from './AskLauncher';

const meta = {
  title: 'Organisms/AskLauncher',
  component: AskLauncher,
  decorators: [
    (Story) => {
      // On the site the button waits for the cookie choice; stories show it as after one.
      document.documentElement.dataset.consent = 'answered';
      return <Story />;
    },
  ],
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    docs: {
      description: {
        component:
          'The floating Ask button (bottom right, every page): a brand square with a chat icon that turns into a close icon while the chat is open. It loads and opens `AskPanel` on the first click; here the panel would call `/api/agent`, which Storybook doesn’t have.',
      },
    },
  },
} satisfies Meta<typeof AskLauncher>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
