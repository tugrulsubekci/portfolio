import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { profile } from '@/data/profile';
import { ProfileIntro } from './ProfileIntro';

const meta = {
  title: 'Molecules/ProfileIntro',
  component: ProfileIntro,
  args: { ...profile },
  parameters: {
    docs: { description: { component: 'Home page masthead. The name scales from 52px (mobile) to 104px (lg).' } },
  },
} satisfies Meta<typeof ProfileIntro>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: 'mobile1' } } };
