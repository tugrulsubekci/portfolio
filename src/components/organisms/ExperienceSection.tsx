import { TimelineEntry } from '@/components/molecules';
import type { ResolvedExperience } from '@/lib/projectRefs';
import { ContentSection } from './ContentSection';

export const ExperienceSection = ({ experiences }: { experiences: ResolvedExperience[] }) => (
  <ContentSection id="experience" number="02" title="Experience">
    <ol className="divide-y divide-line">
      {experiences.map((exp) => (
        <li key={`${exp.company}-${exp.period}`} className="py-8 first:pt-0 last:pb-0">
          <TimelineEntry
            period={exp.period}
            title={`${exp.title} · ${exp.company}`}
            href={exp.url}
            bullets={exp.bullets}
            projects={exp.projects}
            projectsContext={exp.company}
          />
        </li>
      ))}
    </ol>
  </ContentSection>
);
