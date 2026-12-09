import { ArrowIcon, EntryText, EntryTitle, ExternalLink, ProjectThumbnail } from '@/components/atoms';
import { Card } from '@/components/ui/card';
import type { Project } from '@/data/projects';
import { getYearFromDate } from '@/lib/projects';

interface ProjectCardProps {
  project: Project;
  /** Show the project's thumbnail beside the text (off by default: text-only entries). */
  showImage?: boolean;
}

/** Selected project entry: mono year and context, serif title, short description. */
export const ProjectCard = ({ project, showImage = false }: ProjectCardProps) => (
  <Card variant="interactive" asChild>
    <ExternalLink href={project.url}>
      <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
        {showImage && project.image && <ProjectThumbnail src={project.image} size="card" />}

        <div className="flex-1">
          <p className="font-mono text-xs tracking-[0.04em] text-faint">
            {getYearFromDate(project.date)} · {project.madeAt}
          </p>
          <EntryTitle hover="group" className="mt-2.5">
            {project.title}
            <ArrowIcon className="ml-1.5 inline-block text-base" />
          </EntryTitle>
          <EntryText className="mt-2">{project.description}</EntryText>
        </div>
      </div>
    </ExternalLink>
  </Card>
);
