import { education } from '@/data/education';
import { profile } from '@/data/profile';
import { SITE_URL } from '@/lib/site';

/** The site's Person entity, declared once in the root layout and referenced everywhere else. */
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Profiles that are the same person, in schema.org `sameAs`. */
export const SAME_AS = [
  'https://github.com/tugrulsubekci',
  'https://www.linkedin.com/in/tugrulsubekci/',
  'https://x.com/tugrulsubekci',
  'https://tugrulsubekci.itch.io',
  'https://www.crunchbase.com/person/tugrul-subekci',
] as const;

/** Person + WebSite graph for every page (root layout). */
export const siteJsonLd = (description: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: profile.name,
      alternateName: 'Tuğrul Sübekci',
      url: SITE_URL,
      image: `${SITE_URL}${profile.portrait}`,
      jobTitle: profile.title,
      description,
      sameAs: SAME_AS,
      alumniOf: education.map((entry) => ({
        '@type': 'CollegeOrUniversity',
        name: entry.school,
        ...(entry.url && { url: new URL(entry.url).origin }),
      })),
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: SITE_URL,
      name: profile.name,
      inLanguage: 'en-GB',
      publisher: { '@id': PERSON_ID },
    },
  ],
});

/** ProfilePage for the home page: the page is about the Person. */
export const profilePageJsonLd = (dateModified: Date) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: SITE_URL,
  isPartOf: { '@id': WEBSITE_ID },
  dateModified: dateModified.toISOString(),
  mainEntity: { '@id': PERSON_ID },
});

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so content can't close the tag. */
export const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
