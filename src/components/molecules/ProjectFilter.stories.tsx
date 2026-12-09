import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { ProjectFilter } from './ProjectFilter';

const meta = {
  title: 'Molecules/ProjectFilter',
  component: ProjectFilter,
  args: {
    options: [
      { label: 'All', count: 22 },
      { id: 'work', label: 'Work', count: 5 },
      { id: 'personal', label: 'Personal', count: 2 },
      { id: 'university', label: 'University', count: 6 },
      { id: 'games', label: 'Games', count: 9 },
    ],
    onChange: fn(),
  },
} satisfies Meta<typeof ProjectFilter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const All: Story = {};
export const GroupSelected: Story = { args: { active: 'university' } };
