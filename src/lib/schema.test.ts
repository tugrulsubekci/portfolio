import { describe, expect, it } from 'vitest';
import robots, { AI_CRAWLERS } from '@/app/robots';
import { buildLlmsTxt } from '@/lib/llms';
import { PERSON_ID, profilePageJsonLd, SAME_AS, siteJsonLd, toJsonLd, WEBSITE_ID } from '@/lib/schema';
import { SITE_URL } from '@/lib/site';

describe('site JSON-LD', () => {
  const graph = siteJsonLd('A description.')['@graph'];
  const person = graph.find((node) => node['@type'] === 'Person');
  const website = graph.find((node) => node['@type'] === 'WebSite');

  it('declares the Person and the WebSite, linked by @id', () => {
    expect(person?.['@id']).toBe(PERSON_ID);
    expect(website?.['@id']).toBe(WEBSITE_ID);
    expect(website?.publisher).toEqual({ '@id': PERSON_ID });
  });

  it('gives the Person absolute https sameAs profiles and image', () => {
    expect(person && 'sameAs' in person && person.sameAs).toBe(SAME_AS);
    expect(SAME_AS.length).toBeGreaterThan(0);
    for (const url of SAME_AS) expect(url).toMatch(/^https:\/\//);
    expect(person && 'image' in person && person.image).toMatch(new RegExp(`^${SITE_URL}/`));
  });

  it('lists the universities as alumniOf', () => {
    const alumniOf = person && 'alumniOf' in person ? person.alumniOf : [];
    expect(alumniOf).toContainEqual({
      '@type': 'CollegeOrUniversity',
      name: 'University of Greenwich',
      url: 'https://www.gre.ac.uk',
    });
  });

  it('points the home ProfilePage at the Person', () => {
    const page = profilePageJsonLd(new Date('2026-11-12T00:00:00Z'));
    expect(page.mainEntity).toEqual({ '@id': PERSON_ID });
    expect(page.isPartOf).toEqual({ '@id': WEBSITE_ID });
    expect(page.dateModified).toBe('2026-11-12T00:00:00.000Z');
  });

  it('escapes < so content cannot close the script tag', () => {
    expect(toJsonLd({ text: '</script>' })).not.toContain('<');
  });
});

describe('robots', () => {
  it('allows every crawler, names the AI crawlers, and points at the sitemap', () => {
    const { rules, sitemap } = robots();
    const list = Array.isArray(rules) ? rules : [rules];
    expect(list.some((rule) => rule.userAgent === '*' && rule.allow === '/' && !rule.disallow)).toBe(true);
    const named = list.flatMap((rule) => [rule.userAgent ?? []].flat());
    for (const bot of AI_CRAWLERS) expect(named).toContain(bot);
    expect(list.every((rule) => !rule.disallow)).toBe(true);
    expect(sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe('llms.txt', () => {
  it('opens with the name and lists pages and posts as absolute links', () => {
    const txt = buildLlmsTxt([{ slug: 'a-post', title: 'A post', description: 'What it says.' }]);
    expect(txt.startsWith('# Tugrul Subekci\n\n> ')).toBe(true);
    expect(txt).toContain(`- [Blog](${SITE_URL}/blog): `);
    expect(txt).toContain(`- [A post](${SITE_URL}/blog/a-post): What it says.`);
    expect(txt).not.toContain('## Posts\n\n\n');
  });

  it('leaves out the posts section when there are none', () => {
    expect(buildLlmsTxt([])).not.toContain('## Posts');
  });
});
