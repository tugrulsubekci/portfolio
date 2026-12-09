import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageTitle } from './PageTitle';

const meta = {
  title: 'Atoms/PageTitle',
  component: PageTitle,
  args: { children: 'All projects' },
} satisfies Meta<typeof PageTitle>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
