import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { projects, selectedProjectTitles } from '@/data/projects';
import { pickProjects } from '@/lib/projects';
import { ProjectsSection } from './ProjectsSection';

const meta = {
  title: 'Organisms/ProjectsSection',
  component: ProjectsSection,
  args: { projects: pickProjects(projects, selectedProjectTitles) },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof ProjectsSection>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** As on the home page. */
export const WithImages: Story = { args: { showImages: true } };
