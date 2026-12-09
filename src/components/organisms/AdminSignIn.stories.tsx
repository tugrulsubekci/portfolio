import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NOT_THE_OWNER } from '@/lib/admin/signInErrors';
import { AdminSignIn } from './AdminSignIn';

const meta = {
  title: 'Organisms/AdminSignIn',
  component: AdminSignIn,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    docs: {
      description: {
        component:
          'The owner’s sign-in on /admin/sign-in, “the owner’s door”: a passkey or GitHub in one panel, over the logo’s rune. Only the owner’s account gets in.',
      },
    },
  },
} satisfies Meta<typeof AdminSignIn>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Another GitHub account tried: the server sent it back with `?error=not_the_owner`. */
export const NotTheOwner: Story = { args: { error: NOT_THE_OWNER } };
/** Any other failure Better Auth reports, such as an expired sign-in. */
export const AfterAFailedSignIn: Story = { args: { error: 'state_mismatch' } };
