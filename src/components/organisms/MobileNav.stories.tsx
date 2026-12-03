import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { navItems } from '@/data/navigation';
import { socialLinks } from '@/data/social';
import { MobileNav } from './MobileNav';

const meta = {
  title: 'Organisms/MobileNav',
  component: MobileNav,
  args: { items: navItems, socialLinks },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/archive' } },
    docs: { description: { component: 'Primary navigation below `md`: a menu button that opens a drawer from the right.' } },
  },
  globals: { viewport: { value: 'mobile1' } },
} satisfies Meta<typeof MobileNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
