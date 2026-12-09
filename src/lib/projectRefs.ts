import type { Education } from '@/data/education';
import type { Experience } from '@/data/experience';
import type { Project, ProjectRef } from '@/data/projects';

/** A project reference joined with its entry in `src/data/projects.ts`. */
export type ResolvedProjectRef = ProjectRef & { project: Project };

/** An entry (a degree, a job) with its `projects` resolved. */
export type WithProjects<T extends { projects?: ProjectRef[] }> = Omit<T, 'projects'> & {
  projects: ResolvedProjectRef[];
};

export type ResolvedEducation = WithProjects<Education>;
export type ResolvedExperience = WithProjects<Experience>;

/** Looks up each reference by title. Throws on an unknown title so a typo fails the build. */
export const resolveProjectRefs = (refs: ProjectRef[], projects: Project[]): ResolvedProjectRef[] =>
  refs.map((ref) => {
    const project = projects.find((p) => p.title === ref.title);
    if (!project) throw new Error(`Project "${ref.title}" is not in src/data/projects.ts`);
    return { ...ref, project };
  });

/** Resolves the `projects` of each entry (none when it has no `projects`). */
export const withProjects = <T extends { projects?: ProjectRef[] }>(entries: T[], projects: Project[]): WithProjects<T>[] =>
  entries.map((entry) => ({ ...entry, projects: resolveProjectRefs(entry.projects ?? [], projects) }));
