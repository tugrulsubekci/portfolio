import { AboutSection, EducationSection, ExperienceSection, ProjectsSection } from '@/components/organisms';
import { HomeTemplate } from '@/components/templates';
import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { aboutParagraphs, profile } from '@/data/profile';
import { projects, selectedProjectTitles } from '@/data/projects';
import { socialLinks } from '@/data/social';
import { pickProjects } from '@/lib/projects';
import { withProjects } from '@/lib/projectRefs';
import { profilePageJsonLd, toJsonLd } from '@/lib/schema';
import { LAST_UPDATED } from '@/lib/site';

const selectedProjects = pickProjects(projects, selectedProjectTitles);
const experiencesWithProjects = withProjects(experiences, projects);
const educationWithProjects = withProjects(education, projects);

export default function Home() {
  return (
    <HomeTemplate profile={profile} socialLinks={socialLinks}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(profilePageJsonLd(LAST_UPDATED)) }} />
      <AboutSection paragraphs={aboutParagraphs} />
      <ExperienceSection experiences={experiencesWithProjects} />
      <EducationSection education={educationWithProjects} />
      <ProjectsSection projects={selectedProjects} showImages />
    </HomeTemplate>
  );
}
