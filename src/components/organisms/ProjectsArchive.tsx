import { ProjectArchiveHeader, ProjectArchiveRow, ProjectDetail } from '@/components/molecules';
import type { Project } from '@/data/projects';
import { getArchiveGroup, startsYear, startsYearInGroup } from '@/lib/projects';
import { ProjectsArchiveControls } from './ProjectsArchiveControls';

interface ProjectsArchiveProps {
  projects: Project[];
  /** Index of a project whose phone screen is open on first render (stories). */
  defaultOpen?: number;
}

/**
 * The project archive: one list of rows for every screen size (`projects` sorted newest first). From `md`, filter
 * chips sit above it and a row opens in place, one at a time. Below `md`, a row opens the project as a full screen
 * with Previous and Next.
 *
 * The rows are server-rendered and `ProjectsArchiveControls` drives them from the client (clicks, ARIA, filter),
 * so hydrating the page doesn't render 22 rows of components on phones, where it cost mobile Lighthouse its margin.
 */
export const ProjectsArchive = ({ projects, defaultOpen }: ProjectsArchiveProps) => (
  <ProjectsArchiveControls projects={projects} defaultOpen={defaultOpen}>
    <ProjectArchiveHeader />
    <ul className="border-b border-line-strong">
      {projects.map((project, i) => {
        const first = startsYear(projects, i);
        const firstInGroup = startsYearInGroup(projects, i);
        const panel = `archive-project-${i}`;
        return (
          <li
            key={project.title}
            data-group={getArchiveGroup(project)}
            data-first={first || undefined}
            data-first-in-group={firstInGroup || undefined}
            className="border-t border-line data-first:border-line-strong"
          >
            <ProjectArchiveRow project={project} firstOfYear={first} firstInGroup={firstInGroup} aria-haspopup="dialog" data-panel={panel} />
            {/* Kept in the HTML while closed, so the descriptions are indexed. */}
            <div id={panel} hidden className="px-2 pt-2 pb-8 text-body md:pl-21">
              <ProjectDetail project={project} layout="split" />
            </div>
          </li>
        );
      })}
    </ul>
  </ProjectsArchiveControls>
);
