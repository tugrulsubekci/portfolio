import { Metadata } from 'next';
import { ProjectsArchive } from '@/components/organisms';
import { ArchiveTemplate } from '@/components/templates';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { getYearRange, sortProjectsByDate } from '@/lib/projects';
import { SITE_URL as siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: "All Projects - Archive",
  description: "Browse through all of my completed projects, showcasing various technologies and solutions built over the years.",
  openGraph: {
    title: "All Projects - Archive",
    description: "Browse through all of my completed projects, showcasing various technologies and solutions built over the years.",
    url: `${siteUrl}/archive`,
    type: "website",
  },
  alternates: {
    canonical: `${siteUrl}/archive`,
  },
};

export default function Archive() {
  const sortedProjects = sortProjectsByDate(projects);

  return (
    <ArchiveTemplate
      title="All projects"
      kicker={`Archive · ${sortedProjects.length} projects · ${getYearRange(sortedProjects)}`}
      lede="Everything I’ve built, from game jams to production platforms, newest first."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Archive' }]}
      backLink={{ href: '/', label: profile.name }}
    >
      <h2 className="sr-only">Projects</h2>
      <ProjectsArchive projects={sortedProjects} />
    </ArchiveTemplate>
  );
}
