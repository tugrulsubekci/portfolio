import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { projects } from '@/data/projects';
import { ProjectDetail } from './ProjectDetail';

const byTitle = (title: string) => projects.find((p) => p.title === title)!;

const meta = {
  title: 'Molecules/ProjectDetail',
  component: ProjectDetail,
  args: { project: byTitle('Online Booking System') },
  decorators: [(Story, { args }) => <div className={args.layout === 'split' ? 'max-w-4xl' : 'max-w-xl'}>{Story()}</div>],
} satisfies Meta<typeof ProjectDetail>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithImage: Story = {};
/** No image yet: an empty media tile holds the space. */
export const NoImage: Story = { args: { project: byTitle('3D Math') } };
/** No live link ('#'): the call to action is left out. */
export const NoLink: Story = { args: { project: byTitle('Banking System Web Application') } };
/** Image beside the text from `md`, as in an open archive row. */
export const Split: Story = { args: { project: byTitle('RapidRender'), layout: 'split' } };
