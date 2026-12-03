import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { projects } from '@/data/projects';
import { withProjects } from '@/lib/projectRefs';
import { TimelineEntry } from './TimelineEntry';

const sugar = withProjects(experiences, projects).find((e) => e.company === 'Sugar Technology')!;
const masters = withProjects(education, projects)[0];

const meta = {
  title: 'Molecules/TimelineEntry',
  component: TimelineEntry,
  args: {
    period: sugar.period,
    title: `${sugar.title} · ${sugar.company}`,
    href: sugar.url,
    bullets: sugar.bullets,
    projects: sugar.projects,
    projectsContext: sugar.company,
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof TimelineEntry>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A job: bullets and the projects built there. */
export const Job: Story = {};

/** A degree: meta line, summary and the degree's projects. */
export const Degree: Story = {
  args: {
    period: masters.period,
    title: `${masters.degree} · ${masters.school}`,
    href: masters.url,
    meta: `${masters.grade} · ${masters.location}`,
    summary: masters.summary,
    bullets: undefined,
    projects: masters.projects,
    projectsContext: masters.degree,
  },
};

/** Just a period and a title: no link, body or projects. */
export const Minimal: Story = {
  args: { period: 'MAR 2026 — PRESENT', title: 'Full Stack Engineer · Pauzible', href: undefined, bullets: undefined, projects: undefined },
};
