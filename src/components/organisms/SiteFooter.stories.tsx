import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { navItems } from '@/data/navigation';
import { socialLinks } from '@/data/social';
import { SiteFooter } from './SiteFooter';

const meta = {
  title: 'Organisms/SiteFooter',
  component: SiteFooter,
  args: { lastUpdated: new Date('2026-11-06T12:00:00Z'), navItems, socialLinks, showFeed: true },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SiteFooter>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

/** Before the first post: no Blog link and no RSS feed. */
export const WithoutBlog: StoryObj<typeof meta> = {
  args: { navItems: navItems.filter((item) => item.href !== '/blog'), showFeed: false },
};

export const Mobile: StoryObj<typeof meta> = {
  globals: { viewport: { value: 'mobile1' } },
};
