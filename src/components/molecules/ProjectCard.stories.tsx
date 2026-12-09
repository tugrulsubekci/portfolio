import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { projects, selectedProjectTitles } from '@/data/projects';
import { pickProjects } from '@/lib/projects';
import { ProjectCard } from './ProjectCard';

const meta = {
  title: 'Molecules/ProjectCard',
  component: ProjectCard,
  args: { project: pickProjects(projects, selectedProjectTitles)[0] },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof ProjectCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TextOnly: Story = {};
export const WithThumbnail: Story = { args: { showImage: true } };
