import type { Project, ProjectKind } from '@/data/projects';

/** Project dates are stored as DD/MM/YYYY. */
export const parseProjectDate = (date: string) => {
  const [day, month, year] = date.split('/').map(Number);
  return new Date(year, month - 1, day).getTime();
};

export const getYearFromDate = (date: string) => date.split('/')[2] ?? '';

/** Newest first. Returns a new array. */
export const sortProjectsByDate = (projects: Project[]) =>
  [...projects].sort((a, b) => parseProjectDate(b.date) - parseProjectDate(a.date));

/** The projects named in `titles`, in that order. Throws on an unknown title so a typo fails the build. */
export const pickProjects = (projects: Project[], titles: string[]) =>
  titles.map((title) => {
    const project = projects.find((p) => p.title === title);
    if (!project) throw new Error(`Project "${title}" is not in src/data/projects.ts`);
    return project;
  });

/** Projects without a live link use '#' as their URL. */
export const hasProjectLink = (project: Pick<Project, 'url'>) => project.url !== '#';

/** Call to action for a project's link, from where it points. */
export const getProjectLinkLabel = (project: Pick<Project, 'url'>) => {
  const host = getProjectHostname(project);
  if (host === 'youtu.be' || host.endsWith('youtube.com')) return 'Watch the demo';
  if (host.endsWith('notion.site')) return 'Read the write-up';
  if (host.endsWith('github.com')) return 'View the code';
  return 'Visit the project';
};

export const getProjectHostname = (project: Pick<Project, 'url'>) =>
  hasProjectLink(project) ? new URL(project.url).hostname : 'Coming soon';

/** "2020–2024" for a set of projects (a single year when they all share one). */
export const getYearRange = (projects: Pick<Project, 'date'>[]) => {
  const years = projects.map((p) => Number(getYearFromDate(p.date))).filter(Boolean);
  if (years.length === 0) return '';
  const [first, last] = [Math.min(...years), Math.max(...years)];
  return first === last ? `${first}` : `${first}–${last}`;
};

/** Products and prototypes made on my own rather than for an employer. */
export const PERSONAL_MADE_AT = 'Independent';

/**
 * The archive's filter groups, each a set of project kinds. Every kind belongs to exactly one group,
 * except that work-kind projects made independently go under Personal instead of Work.
 */
export const ARCHIVE_GROUPS = [
  { id: 'work', label: 'Work', kinds: ['Product', 'Prototype'] },
  { id: 'personal', label: 'Personal', kinds: [] },
  { id: 'university', label: 'University', kinds: ['Dissertation', 'Coursework', 'Group project'] },
  { id: 'games', label: 'Games', kinds: ['Game', 'Game jam', 'Study'] },
] as const satisfies readonly { id: string; label: string; kinds: readonly ProjectKind[] }[];

export type ArchiveGroup = (typeof ARCHIVE_GROUPS)[number]['id'];

/** The archive group a project falls in, from its kind and where it was made. */
export const getArchiveGroup = ({ kind, madeAt }: Pick<Project, 'kind' | 'madeAt'>): ArchiveGroup => {
  const group = ARCHIVE_GROUPS.find((g) => (g.kinds as readonly ProjectKind[]).includes(kind))!.id;
  return group === 'work' && madeAt === PERSONAL_MADE_AT ? 'personal' : group;
};

/** The projects in `group` (all of them without one), keeping their order. */
export const filterByGroup = <T extends Pick<Project, 'kind' | 'madeAt'>>(projects: T[], group?: ArchiveGroup) =>
  group ? projects.filter((p) => getArchiveGroup(p) === group) : projects;

/** Whether the project at `index` is the first of its year in a date-sorted list. */
export const startsYear = (projects: Pick<Project, 'date'>[], index: number) =>
  index === 0 || getYearFromDate(projects[index - 1].date) !== getYearFromDate(projects[index].date);

/** The small WebP thumbnail of a project screenshot (`/projects/x.png` → `/projects/thumbs/x.webp`), made by `pnpm thumbnails`. */
export const getProjectThumb = (image?: string) => image?.replace(/^\/projects\/([^/]+)\.\w+$/, '/projects/thumbs/$1.webp');

/** Whether the project at `index` is the first of its year within its archive group, in a date-sorted list. */
export const startsYearInGroup = (projects: Pick<Project, 'date' | 'kind' | 'madeAt'>[], index: number) => {
  const group = getArchiveGroup(projects[index]);
  const year = getYearFromDate(projects[index].date);
  return !projects.slice(0, index).some((p) => getArchiveGroup(p) === group && getYearFromDate(p.date) === year);
};

/**
 * CSS that applies an archive filter to the server-rendered rows inside `[data-archive="<scope>"]`: it hides the rows
 * outside `group` (`li[data-group]`) and moves the year marks (`li[data-first]` hairline, `[data-year]` label) to the
 * first row of each year within the group. Empty without a group.
 */
export const archiveFilterCss = (scope: string, group?: ArchiveGroup) => {
  if (!group) return '';
  const s = `[data-archive="${scope}"]`;
  return [
    `${s} li[data-group]:not([data-group="${group}"]){display:none}`,
    `${s} li[data-first]{border-top-color:var(--color-line)}`,
    `${s} li[data-first-in-group]{border-top-color:var(--color-line-strong)}`,
    `${s} [data-year="all"]{display:none}`,
    `${s} [data-year="group"]{display:inline}`,
  ].join('\n');
};
