import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { projects } from '@/data/projects';
import { ProjectFacts } from './ProjectFacts';

const byTitle = (title: string) => projects.find((p) => p.title === title)!;

const meta = {
  title: 'Molecules/ProjectFacts',
  component: ProjectFacts,
  args: { project: byTitle('RapidRender') },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof ProjectFacts>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** No live link ('#'): says so instead. */
export const NoLink: Story = { args: { project: byTitle('Banking System Web Application') } };
