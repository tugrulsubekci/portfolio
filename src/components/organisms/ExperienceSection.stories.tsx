import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { experiences } from '@/data/experience';
import { projects } from '@/data/projects';
import { withProjects } from '@/lib/projectRefs';
import { ExperienceSection } from './ExperienceSection';

const meta = {
  title: 'Organisms/ExperienceSection',
  component: ExperienceSection,
  args: { experiences: withProjects(experiences, projects) },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof ExperienceSection>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
