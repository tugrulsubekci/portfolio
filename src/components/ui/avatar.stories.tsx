import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { profile } from '@/data/profile';
import { SITE_URL } from '@/lib/site';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';

const meta = {
  title: 'UI/Avatar',
  component: Avatar,
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Site style: the home-page masthead photo. Absolute URL so it also loads outside the site (Claude Design). */
export const Portrait: Story = {
  render: () => (
    <Avatar size="portrait">
      <AvatarImage src={`${SITE_URL}${profile.portrait}`} alt={`Portrait of ${profile.name}`} />
      <AvatarFallback>TS</AvatarFallback>
    </Avatar>
  ),
};

/** Shown until the image loads, or if it fails. */
export const Fallback: Story = {
  render: () => (
    <Avatar size="portrait">
      <AvatarFallback>TS</AvatarFallback>
    </Avatar>
  ),
};
