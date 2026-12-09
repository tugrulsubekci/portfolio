import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { education } from '@/data/education';
import { projects } from '@/data/projects';
import { withProjects } from '@/lib/projectRefs';
import { EducationSection } from './EducationSection';

const meta = {
  title: 'Organisms/EducationSection',
  component: EducationSection,
  args: { education: withProjects(education, projects) },
} satisfies Meta<typeof EducationSection>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
