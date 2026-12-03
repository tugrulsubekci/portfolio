import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { projects } from '@/data/projects';
import { ProjectArchiveHeader, ProjectArchiveRow } from './ProjectArchiveRow';

const byTitle = (title: string) => projects.find((p) => p.title === title)!;

const meta = {
  title: 'Molecules/ProjectArchiveRow',
  component: ProjectArchiveRow,
  args: { project: byTitle('RapidRender'), firstOfYear: true, 'aria-expanded': false },
  render: (args) => (
    <div>
      <ProjectArchiveHeader />
      <div className="border-y border-line-strong">
        <ProjectArchiveRow {...args} />
      </div>
    </div>
  ),
  parameters: {
    docs: { description: { component: 'An archive row with the column header above it (from `md`). Tech and "made at" join from `lg`.' } },
  },
} satisfies Meta<typeof ProjectArchiveRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Open in place: the chevron turns over. */
export const Expanded: Story = { args: { 'aria-expanded': true } };
/** Not the first of its year: no year label. */
export const LaterInYear: Story = { args: { project: byTitle('Mixed Reality'), firstOfYear: false } };
/** No screenshot: the empty media tile holds the space. */
export const NoImage: Story = { args: { project: byTitle('3D Math') } };
/** Phones: thumbnail, title, year and kind; the row opens the project's screen. */
export const Phone: Story = { args: { 'aria-expanded': undefined, 'aria-haspopup': 'dialog' }, globals: { viewport: { value: 'mobile1' } } };
/** Phones: a long title is cut to one line. */
export const PhoneLongTitle: Story = {
  args: { project: byTitle('Data Analysis - Fraud and Computer Misuse Offences'), 'aria-expanded': undefined },
  globals: { viewport: { value: 'mobile1' } },
};
