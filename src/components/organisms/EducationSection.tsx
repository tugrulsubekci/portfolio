import { TimelineEntry } from '@/components/molecules';
import type { ResolvedEducation } from '@/lib/projectRefs';
import { ContentSection } from './ContentSection';

export const EducationSection = ({ education }: { education: ResolvedEducation[] }) => (
  <ContentSection id="education" number="03" title="Education">
    <ol className="divide-y divide-line">
      {education.map((edu) => (
        <li key={`${edu.school}-${edu.period}`} className="py-8 first:pt-0 last:pb-0">
          <TimelineEntry
            period={edu.period}
            title={`${edu.degree} · ${edu.school}`}
            href={edu.url}
            meta={`${edu.grade} · ${edu.location}`}
            summary={edu.summary}
            projects={edu.projects}
            projectsContext={edu.degree}
          />
        </li>
      ))}
    </ol>
  </ContentSection>
);
