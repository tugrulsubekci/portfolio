import { describe, expect, it } from 'vitest';
import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { projects } from '@/data/projects';
import { resolveProjectRefs, withProjects } from './projectRefs';

describe('resolveProjectRefs', () => {
  it('joins each reference with its project', () => {
    const [resolved] = resolveProjectRefs(
      [{ title: 'Online Booking System', shortTitle: 'Booking' }],
      projects,
    );
    expect(resolved.project.url).toBe('https://youtu.be/JHlpEvzrGQs');
    expect(resolved.shortTitle).toBe('Booking');
  });

  it('throws on a title that is not a project', () => {
    expect(() => resolveProjectRefs([{ title: 'Nope' }], projects)).toThrow(/Nope/);
  });
});

describe('withProjects', () => {
  it('gives an entry without projects an empty list', () => {
    const [entry] = withProjects([{ company: 'Acme', projects: undefined }], projects);
    expect(entry).toEqual({ company: 'Acme', projects: [] });
  });

  it('puts RapidRender first under Sugar Technology', () => {
    const sugar = withProjects(experiences, projects).find((e) => e.company === 'Sugar Technology');
    expect(sugar?.projects[0].project.title).toBe('RapidRender');
  });
});

// Guards against content mistakes when editing src/data/education.ts and experience.ts.
const entries = [
  ...education.map((e) => [e.degree, e] as const),
  ...experiences.map((e) => [`${e.title} · ${e.company}`, e] as const),
];

describe('project references in content', () => {
  it.each(entries)('%s is valid', (_, entry) => {
    expect(() => resolveProjectRefs(entry.projects ?? [], projects)).not.toThrow();
    expect(entry.period).toMatch(/^[A-Z]{3} \d{4} — ([A-Z]{3} \d{4}|PRESENT)$/);
    if (entry.url) expect(new URL(entry.url).protocol).toBe('https:');
  });

  it('lists each project once', () => {
    const titles = entries.flatMap(([, e]) => (e.projects ?? []).map((p) => p.title));
    expect(new Set(titles).size).toBe(titles.length);
  });
});
