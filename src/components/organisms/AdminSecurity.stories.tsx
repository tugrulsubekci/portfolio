import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AdminSecurity } from './AdminSecurity';

const meta = {
  title: 'Organisms/AdminSecurity',
  component: AdminSecurity,
  parameters: {
    nextjs: { appDirectory: true },
    docs: {
      description: {
        component: 'Passkeys and sessions on /admin/security. In Storybook there is no sign-in server, so it shows no passkeys.',
      },
    },
  },
} satisfies Meta<typeof AdminSecurity>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
