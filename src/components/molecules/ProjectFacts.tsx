import { Fragment, type ReactNode } from 'react';
import { ArrowIcon, ExternalLink } from '@/components/atoms';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/data/projects';
import { getProjectLinkLabel, getYearFromDate, hasProjectLink } from '@/lib/projects';
import { cn } from '@/lib/utils';

interface ProjectFactsProps {
  project: Project;
  className?: string;
}

/** A project's facts as a ruled list: kind, where it was made, year, tech tags and its link. */
export const ProjectFacts = ({ project, className }: ProjectFactsProps) => {
  const facts: [string, ReactNode][] = [
    ['Kind', project.kind],
    ['Made at', project.madeAt],
    ['Year', getYearFromDate(project.date)],
    [
      'Built with',
      <span key="tech" className="flex flex-wrap gap-1.5">
        {project.tech.map((name) => (
          <Badge key={name} variant="tag">
            {name}
          </Badge>
        ))}
      </span>,
    ],
    [
      'Link',
      hasProjectLink(project) ? (
        <ExternalLink href={project.url} className="group inline-flex items-center gap-1.5 font-medium text-brand">
          {getProjectLinkLabel(project)}
          <ArrowIcon />
        </ExternalLink>
      ) : (
        <span className="text-faint">No public link</span>
      ),
    ],
  ];

  return (
    <dl className={cn('grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-3.5 border-y border-line py-4', className)}>
      {facts.map(([term, value]) => (
        <Fragment key={term}>
          <dt className="pt-0.5 font-mono text-[11px] tracking-[0.1em] text-faint uppercase">{term}</dt>
          <dd className="text-sm text-body">{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
};
