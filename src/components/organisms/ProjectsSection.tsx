import Link from 'next/link';
import { ArrowIcon } from '@/components/atoms';
import { ProjectCard } from '@/components/molecules';
import { Button } from '@/components/ui/button';
import type { Project } from '@/data/projects';
import { ContentSection } from './ContentSection';

interface ProjectsSectionProps {
  projects: Project[];
  /** Show thumbnails beside each entry (text-only by default). */
  showImages?: boolean;
}

export const ProjectsSection = ({ projects, showImages = false }: ProjectsSectionProps) => (
  <ContentSection id="projects" number="04" title="Selected projects">
    <ul className="divide-y divide-line">
      {projects.map((project) => (
        <li key={project.title} className="py-8 first:pt-0">
          <ProjectCard project={project} showImage={showImages} />
        </li>
      ))}
    </ul>

    <div className="mt-4 border-t border-line pt-8">
      <Button variant="heading-link" asChild>
        <Link href="/archive">
          View full project archive
          <ArrowIcon direction="right" />
        </Link>
      </Button>
    </div>
  </ContentSection>
);
