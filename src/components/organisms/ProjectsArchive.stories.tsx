import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { projects } from '@/data/projects';
import { sortProjectsByDate } from '@/lib/projects';
import { ProjectsArchive } from './ProjectsArchive';

const sorted = sortProjectsByDate(projects);

const meta = {
  title: 'Organisms/ProjectsArchive',
  component: ProjectsArchive,
  args: { projects: sorted },
  parameters: {
    docs: {
      description: {
        component:
          'One list for every screen size. From `md`: filter chips, and a row opens in place (tech and "made at" join from `lg`). Below `md`: compact rows, each opening a full-screen project view with Previous and Next.',
      },
    },
  },
} satisfies Meta<typeof ProjectsArchive>;
export default meta;
type Story = StoryObj<typeof meta>;

/** From `md`: the filter and the ledger of rows. */
export const Default: Story = {};
/** Below `md`: the compact list. */
export const Phone: Story = { globals: { viewport: { value: 'mobile1' } } };
/** The phone project screen, open on RapidRender. */
export const PhoneOpen: Story = {
  args: { defaultOpen: sorted.findIndex((p) => p.title === 'RapidRender') },
  globals: { viewport: { value: 'mobile1' } },
};
