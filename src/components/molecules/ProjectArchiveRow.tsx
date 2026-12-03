import { ChevronDownIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { ArrowIcon, ProjectThumbnail } from '@/components/atoms';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Project } from '@/data/projects';
import { getProjectThumb, getYearFromDate } from '@/lib/projects';

/** Row columns. Phones: thumbnail and title. From `md`: year, thumbnail, project, kind; from `lg` also tech and where it was made. Shared by the header and the rows. */
const columns =
  'grid flex-1 grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-3 md:grid-cols-[3.5rem_6rem_minmax(0,1fr)_7rem] md:gap-x-5 lg:grid-cols-[3.5rem_6rem_minmax(0,1fr)_7rem_12rem_9rem]';

/** Mono column labels above the archive, from `md`. Decorative: each row carries its own text. */
export const ProjectArchiveHeader = () => (
  <div
    aria-hidden="true"
    className="flex gap-5 px-2 pb-3 font-mono text-[11px] tracking-[0.1em] text-faint uppercase max-md:hidden [&>span]:shrink-0"
  >
    <span className={columns}>
      <span>Year</span>
      <span />
      <span>Project</span>
      <span>Kind</span>
      <span className="max-lg:hidden">Built with</span>
      <span className="max-lg:hidden">Made at</span>
    </span>
    {/* Holds the chevron's column. */}
    <span className="w-4" />
  </div>
);

interface ProjectArchiveRowProps extends Omit<ComponentProps<'button'>, 'children'> {
  project: Project;
  /** First row of its year: shows the year (from `md`). */
  firstOfYear?: boolean;
  /** First row of its year within its archive group: shows the year while the archive is filtered (see `archiveFilterCss`). */
  firstInGroup?: boolean;
}

/**
 * One archive row, a button. Server-rendered: `ProjectsArchive` handles its clicks and ARIA from the client. Phones: thumbnail, title, year and kind, with an arrow (it opens the project's screen).
 * From `md`: year, thumbnail, title with a one-line summary, kind, then (from `lg`) tech and where it was made, with a
 * chevron that turns over when `aria-expanded` (it opens the project in place).
 */
export const ProjectArchiveRow = ({ project, firstOfYear = false, firstInGroup = firstOfYear, ...props }: ProjectArchiveRowProps) => {
  const year = getYearFromDate(project.date);
  const extraTech = project.tech.length - 2;

  return (
    <Button variant="archive-row" data-slot="archive-row" data-title={project.title} {...props}>
      <span className={columns}>
        <span className="font-mono text-[13px] text-faint max-md:hidden">
          <span data-year="all">{firstOfYear ? year : <span className="sr-only">{year}</span>}</span>
          <span data-year="group" className="hidden">
            {firstInGroup ? year : <span className="sr-only">{year}</span>}
          </span>
        </span>
        <ProjectThumbnail src={getProjectThumb(project.image)} size="archive" />
        <span className="min-w-0">
          <span className="block font-serif text-[17px] leading-[1.25] text-heading transition-colors duration-200 group-hover:text-brand max-md:truncate md:text-xl">
            {project.title}
          </span>
          <span className="mt-0.5 block truncate text-sm text-faint max-md:hidden">{project.summary}</span>
          <span className="mt-0.5 block font-mono text-[11px] text-faint md:hidden">
            {year} · {project.kind}
          </span>
        </span>
        <span className="font-mono text-xs text-subtle max-md:hidden">{project.kind}</span>
        <span className="flex flex-wrap items-center gap-1 max-lg:hidden">
          {project.tech.slice(0, 2).map((name) => (
            <Badge key={name} variant="tag">
              {name}
            </Badge>
          ))}
          {extraTech > 0 && <span className="font-mono text-[11px] text-faint">+{extraTech}</span>}
        </span>
        <span className="text-sm text-body max-lg:hidden">{project.madeAt}</span>
      </span>
      <ArrowIcon direction="right" className="text-faint md:hidden" />
      <ChevronDownIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-faint transition-transform duration-200 group-aria-expanded:rotate-180 max-md:hidden motion-reduce:transition-none"
      />
    </Button>
  );
};
