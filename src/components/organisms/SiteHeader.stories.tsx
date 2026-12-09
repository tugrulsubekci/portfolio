import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { navItems } from '@/data/navigation';
import { socialLinks } from '@/data/social';
import { SiteHeader } from './SiteHeader';

const meta = {
  title: 'Organisms/SiteHeader',
  component: SiteHeader,
  args: { navItems, socialLinks },
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/' } },
    docs: {
      description: {
        component:
          'Sticky site-wide header. On the home page the nav follows the section in view; elsewhere it marks the current page. Below `md` the nav and socials move into a drawer (`MobileNav`) opened from the menu button.',
      },
    },
  },
} satisfies Meta<typeof SiteHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {};
export const ArchivePage: Story = {
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: '/archive' } } },
};
export const Mobile: Story = { globals: { viewport: { value: 'mobile1' } } };
