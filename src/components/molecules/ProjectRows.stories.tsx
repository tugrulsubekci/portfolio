import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { projects } from '@/data/projects';
import { resolveProjectRefs } from '@/lib/projectRefs';
import { ProjectRows } from './ProjectRows';

const sugar = experiences.find((e) => e.company === 'Sugar Technology')!;

const meta = {
  title: 'Molecules/ProjectRows',
  component: ProjectRows,
  args: { context: education[0].degree, projects: resolveProjectRefs(education[0].projects, projects) },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof ProjectRows>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Education: Story = {};
export const Work: Story = { args: { context: sugar.company, projects: resolveProjectRefs(sugar.projects ?? [], projects) } };
/** Below `md` only three rows show, with a "Show all" toggle. */
export const Mobile: Story = { globals: { viewport: { value: 'mobile1' } } };
