import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type Project, projects, selectedProjectTitles } from '@/data/projects';
import {
  ARCHIVE_GROUPS,
  archiveFilterCss,
  filterByGroup,
  getArchiveGroup,
  getProjectThumb,
  pickProjects,
  getProjectHostname,
  getProjectLinkLabel,
  getYearFromDate,
  getYearRange,
  hasProjectLink,
  parseProjectDate,
  sortProjectsByDate,
  startsYear,
  startsYearInGroup,
} from './projects';

const project = (date: string, title = date): Project => ({
  date,
  title,
  summary: '',
  description: '',
  kind: 'Product',
  tech: [],
  madeAt: '',
  url: '#',
});

describe('parseProjectDate', () => {
  it('reads DD/MM/YYYY (not MM/DD)', () => {
    const d = new Date(parseProjectDate('05/11/2026'));
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 10, 5]);
  });
});

describe('getYearFromDate', () => {
  it('returns the year part', () => {
    expect(getYearFromDate('01/06/2023')).toBe('2023');
  });

  it('returns an empty string for a malformed date', () => {
    expect(getYearFromDate('2023')).toBe('');
  });
});

describe('sortProjectsByDate', () => {
  it('sorts newest first, using day and month too', () => {
    const sorted = sortProjectsByDate([
      project('01/01/2022'),
      project('15/03/2024'),
      project('02/03/2024'),
    ]);
    expect(sorted.map((p) => p.date)).toEqual(['15/03/2024', '02/03/2024', '01/01/2022']);
  });

  it('does not mutate the input array', () => {
    const input = [project('01/01/2020'), project('01/01/2021')];
    sortProjectsByDate(input);
    expect(input.map((p) => p.date)).toEqual(['01/01/2020', '01/01/2021']);
  });
});

describe('project links', () => {
  it("treats '#' as no link", () => {
    expect(hasProjectLink({ url: '#' })).toBe(false);
    expect(getProjectHostname({ url: '#' })).toBe('Coming soon');
  });

  it('returns the hostname for real links', () => {
    expect(hasProjectLink({ url: 'https://rapidrender.app/' })).toBe(true);
    expect(getProjectHostname({ url: 'https://www.youtube.com/watch?v=x' })).toBe('www.youtube.com');
  });
});

describe('getYearRange', () => {
  it('spans the oldest to the newest year', () => {
    expect(getYearRange([project('01/01/2023'), project('01/01/2020'), project('01/01/2024')])).toBe('2020–2024');
  });

  it('collapses to one year when they all match', () => {
    expect(getYearRange([project('01/01/2024'), project('05/06/2024')])).toBe('2024');
  });

  it('is empty for no projects', () => {
    expect(getYearRange([])).toBe('');
  });
});

describe('getProjectLinkLabel', () => {
  it.each([
    ['https://youtu.be/abc', 'Watch the demo'],
    ['https://tugrulsubekci.notion.site/x', 'Read the write-up'],
    ['https://gist.github.com/x/y', 'View the code'],
    ['https://rapidrender.app/', 'Visit the project'],
  ])('%s → %s', (url, label) => {
    expect(getProjectLinkLabel({ url })).toBe(label);
  });
});

describe('pickProjects', () => {
  it('returns the named projects in the given order', () => {
    expect(pickProjects(projects, selectedProjectTitles).map((p) => p.title)).toEqual(['cardgameshub.io', 'tugrulsubekci.com']);
  });

  it('throws on a title that is not a project', () => {
    expect(() => pickProjects(projects, ['Nope'])).toThrow(/Nope/);
  });

  it('selected projects have images (the home page shows them)', () => {
    for (const p of pickProjects(projects, selectedProjectTitles)) expect(p.image, p.title).toBeTruthy();
  });
});

describe('archive groups', () => {
  it('puts each kind in exactly one group', () => {
    const kinds = ARCHIVE_GROUPS.flatMap((g) => [...g.kinds]);
    expect(new Set(kinds).size).toBe(kinds.length);
    expect(getArchiveGroup({ kind: 'Game jam', madeAt: 'Game Jam' })).toBe('games');
    expect(getArchiveGroup({ kind: 'Coursework', madeAt: 'University of Greenwich' })).toBe('university');
  });

  it('puts independent products under Personal, not Work', () => {
    expect(getArchiveGroup({ kind: 'Product', madeAt: 'Independent' })).toBe('personal');
    expect(getArchiveGroup({ kind: 'Product', madeAt: 'Pauzible' })).toBe('work');
    expect(getArchiveGroup({ kind: 'Game', madeAt: 'Independent' })).toBe('games');
    const personal = filterByGroup(projects, 'personal').map((p) => p.title);
    expect(personal.sort()).toEqual(['cardgameshub.io', 'tugrulsubekci.com']);
  });

  it('filters by group, or keeps all without one', () => {
    const list = [{ ...project('01/01/2024', 'a'), kind: 'Game' as const }, project('01/01/2023', 'b')];
    expect(filterByGroup(list, 'games').map((p) => p.title)).toEqual(['a']);
    expect(filterByGroup(list)).toHaveLength(2);
  });

  it('marks the first project of each year', () => {
    const list = [project('01/06/2024'), project('01/01/2024'), project('01/01/2023')];
    expect(list.map((_, i) => startsYear(list, i))).toEqual([true, false, true]);
  });
});

describe('startsYearInGroup', () => {
  it('marks the first project of each year within its group', () => {
    const list = [
      { ...project('01/06/2024'), kind: 'Game' as const },
      { ...project('01/05/2024'), kind: 'Coursework' as const },
      { ...project('01/04/2024'), kind: 'Game' as const },
      { ...project('01/01/2023'), kind: 'Game' as const },
    ];
    expect(list.map((_, i) => startsYearInGroup(list, i))).toEqual([true, true, false, true]);
  });
});

describe('archiveFilterCss', () => {
  it('is empty without a group', () => {
    expect(archiveFilterCss('a')).toBe('');
  });

  it('hides rows outside the group and moves the year marks, scoped to one archive', () => {
    const css = archiveFilterCss('a', 'games');
    expect(css).toContain('[data-archive="a"] li[data-group]:not([data-group="games"]){display:none}');
    expect(css).toContain('[data-archive="a"] li[data-first-in-group]{border-top-color:var(--color-line-strong)}');
    expect(css.split('\n').every((rule) => rule.startsWith('[data-archive="a"] '))).toBe(true);
  });
});

describe('getProjectThumb', () => {
  it('points at the WebP thumbnail of a screenshot', () => {
    expect(getProjectThumb('/projects/metro-map.png')).toBe('/projects/thumbs/metro-map.webp');
    expect(getProjectThumb('/projects/uppar.webp')).toBe('/projects/thumbs/uppar.webp');
    expect(getProjectThumb(undefined)).toBeUndefined();
  });
});

// Guards against content mistakes when editing src/data/projects.ts.
describe.each(projects.map((p) => [p.title, p] as const))('%s', (_, p) => {
  it('has a one-line summary, a kind and tech', () => {
    expect(p.summary.length).toBeGreaterThan(20);
    expect(p.summary.length).toBeLessThanOrEqual(90);
    expect(p.summary.endsWith('.')).toBe(false);
    expect(p.tech.length).toBeGreaterThan(0);
  });

  it.runIf(p.image)('has its screenshot and a thumbnail on disk (run `pnpm thumbnails`)', () => {
    expect(existsSync(`public${p.image}`)).toBe(true);
    expect(existsSync(`public${getProjectThumb(p.image)}`)).toBe(true);
  });
});
