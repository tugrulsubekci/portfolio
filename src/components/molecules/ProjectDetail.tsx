import { cva, type VariantProps } from 'class-variance-authority';
import { ArrowIcon, EntryText, ExternalLink, ProjectThumbnail } from '@/components/atoms';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Project } from '@/data/projects';
import { getProjectLinkLabel, hasProjectLink } from '@/lib/projects';

const detail = cva('', {
  variants: {
    layout: {
      /** Image above the text (the project dialog). */
      stack: 'flex flex-col gap-4',
      /** Image beside the text from `md` (an open archive row). */
      split: 'grid gap-4 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:gap-8',
    },
  },
  defaultVariants: { layout: 'stack' },
});

interface ProjectDetailProps extends VariantProps<typeof detail> {
  project: Project;
}

/** A project's 16:9 image (or an empty media tile), description, tech tags and link. */
export const ProjectDetail = ({ project, layout }: ProjectDetailProps) => (
  <div className={detail({ layout })}>
    <ProjectThumbnail src={project.image} alt={`Screenshot of ${project.title}`} size="detail" />
    <div className="flex flex-col gap-4">
      <EntryText measure={layout === 'split' ? 'prose' : 'full'}>{project.description}</EntryText>
      <ul aria-label="Built with" className="flex flex-wrap gap-1.5">
        {project.tech.map((name) => (
          <li key={name}>
            <Badge variant="tag">{name}</Badge>
          </li>
        ))}
      </ul>
      {hasProjectLink(project) && (
        <Button variant="brand-link" asChild className="min-h-11 self-start">
          <ExternalLink href={project.url}>
            {getProjectLinkLabel(project)}
            <ArrowIcon />
          </ExternalLink>
        </Button>
      )}
    </div>
  </div>
);
