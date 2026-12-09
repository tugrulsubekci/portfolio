import type { ReactNode } from 'react';
import { ArrowIcon, EntryText, EntryTitle, ExternalLink, Kicker } from '@/components/atoms';
import type { ResolvedProjectRef } from '@/lib/projectRefs';
import { ProjectRows } from './ProjectRows';

interface TimelineEntryProps {
  /** Mono date range in the hanging column, e.g. `OCT 2022 — APR 2025`. */
  period: string;
  /** Serif title, e.g. `Software Engineer · Sugar Technology`. */
  title: string;
  /** Makes the title an external link with an arrow. */
  href?: string;
  /** Mono caps line under the title (grade, location). */
  meta?: ReactNode;
  /** One paragraph under the title. */
  summary?: string;
  /** Quiet dash list under the title. */
  bullets?: string[];
  /** Projects shown as `ProjectRows` under the entry. */
  projects?: ResolvedProjectRef[];
  /** Where the projects were made (a company, a degree): labels the list and each dialog. Defaults to `title`. */
  projectsContext?: string;
}

/** A job or degree: mono period in a hanging column, then the title (linked when `href` is set), optional meta, summary or bullets, and the projects made there. Used by `ExperienceSection` and `EducationSection`. */
export const TimelineEntry = ({
  period,
  title,
  href,
  meta,
  summary,
  bullets = [],
  projects = [],
  projectsContext = title,
}: TimelineEntryProps) => (
  <article className="grid grid-cols-1 gap-2.5 md:grid-cols-[140px_1fr] md:gap-6">
    <p className="font-mono text-xs leading-6 tracking-[0.04em] text-faint">{period}</p>

    <div>
      <EntryTitle>
        {href ? (
          <ExternalLink href={href} className="group transition-colors duration-200 hover:text-brand">
            {title}
            <ArrowIcon className="ml-1.5 inline-block text-base" />
          </ExternalLink>
        ) : (
          title
        )}
      </EntryTitle>

      {meta && <Kicker className="mt-1.5">{meta}</Kicker>}

      {summary && <EntryText className="mt-3">{summary}</EntryText>}

      {bullets.length > 0 && (
        <EntryText as="ul" className="mt-3 space-y-1.5">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2.5">
              <span aria-hidden="true" className="text-line-strong">
                –
              </span>
              <span>{bullet}</span>
            </li>
          ))}
        </EntryText>
      )}

      {projects.length > 0 && <ProjectRows context={projectsContext} projects={projects} />}
    </div>
  </article>
);
