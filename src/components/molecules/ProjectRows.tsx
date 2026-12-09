'use client';

import { useId, useState } from 'react';
import { Kicker, ProjectThumbnail } from '@/components/atoms';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { ResolvedProjectRef } from '@/lib/projectRefs';
import { getProjectThumb } from '@/lib/projects';
import { ProjectDetail } from './ProjectDetail';

/** Rows shown on phones before "Show all"; from `md` every row shows. */
const COLLAPSED_COUNT = 3;

interface ProjectRowsProps {
  /** Where the projects were made (a degree, a company): labels the list and each dialog. */
  context: string;
  projects: ResolvedProjectRef[];
}

/** Projects under a degree or a job as compact rows (two columns from `md`). Each row opens the project in a dialog (a bottom sheet on phones). */
export const ProjectRows = ({ context, projects }: ProjectRowsProps) => {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const collapsible = projects.length > COLLAPSED_COUNT;

  return (
    <div className="mt-5">
      <ul id={listId} aria-label={`${context} projects`} className="border-t border-line md:grid md:grid-cols-2 md:gap-x-8">
        {projects.map(({ project, shortTitle }, i) => (
          <li key={project.title} className={!expanded && i >= COLLAPSED_COUNT ? 'max-md:hidden' : undefined}>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="row">
                  <ProjectThumbnail src={getProjectThumb(project.image)} size="row" />
                  <span className="min-w-0">
                    <span className="block text-sm text-heading transition-colors duration-200 group-hover:text-brand">
                      {shortTitle ?? project.title}
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px] text-faint max-md:hidden">
                      {project.tech.slice(0, 2).join(' · ')}
                    </span>
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent variant="project">
                <div className="pr-8">
                  <Kicker>
                    {project.kind} · {context}
                  </Kicker>
                  <DialogTitle className="mt-2 font-serif text-2xl leading-[1.2] font-normal tracking-[-0.01em] text-strong md:text-[30px]">
                    {project.title}
                  </DialogTitle>
                  <DialogDescription className="sr-only">{project.description}</DialogDescription>
                </div>
                <ProjectDetail project={project} />
              </DialogContent>
            </Dialog>
          </li>
        ))}
      </ul>
      {collapsible && (
        <Button
          variant="disclosure"
          className="mt-1 md:hidden"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? 'Show fewer' : `Show all ${projects.length} projects`}
        </Button>
      )}
    </div>
  );
};
