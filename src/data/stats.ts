import { MIN_DAY_SAMPLES } from '@/lib/vitals/days';
import type { PrivacySection } from './privacy';

/** Copy for /stats. Numbers come from the database at render time (`src/lib/vitals/queries.ts`). */

export const statsTitle = 'Stats';

export const statsDescription =
  'Real-user Core Web Vitals for tugrulsubekci.com: p75 LCP, INP and CLS over 28 days against public SLOs, with error budgets, per page and device.';

export const statsLede = 'How fast this site is for the people who visit it, measured in their browsers and checked against public targets.';

const adr = {
  text: 'design record',
  href: 'https://github.com/tugrulsubekci/portfolio/blob/main/docs/adr/0001-real-user-vitals.md',
  external: true,
};

export const sloSection: PrivacySection = {
  id: 'objectives',
  heading: 'Every day, every measure',
  paragraphs: [
    [
      `Each Core Web Vital has a target: over the last 28 days, the 75th percentile (p75) must be within Google’s “good” threshold, and the error budget allows 5% of page views to be rated worse than good. Each cell is one day, rated by that day’s p75; a day with fewer than ${MIN_DAY_SAMPLES} page views is too few to rate.`,
    ],
  ],
};

export const byPageSection: PrivacySection = {
  id: 'pages',
  heading: 'By page',
  paragraphs: [['p75 for each kind of page over the same 28 days. Blog posts, blog index pages, topics and shared tughras are each grouped.']],
};

export const byDeviceSection: PrivacySection = {
  id: 'devices',
  heading: 'By device',
  paragraphs: [['Phones are below 768 pixels wide, tablets below 1024, desktops anything wider.']],
};

export const askStatsSection: PrivacySection = {
  id: 'ask',
  heading: 'Ask',
  paragraphs: [
    [
      'The Ask button opens an AI assistant that answers from this site’s own content. These are its totals over the same 28 days: how much it was used, how often it answered, how quickly the first word arrived, and which tools and models it used. What anyone asked is never shown; the ',
      { text: 'privacy page', href: '/privacy#ask' },
      ' says what is kept. Rates and timings show a dash until there are 20 replies.',
    ],
  ],
};

/** What each Ask tool did, in words, for the tools list on /stats. A tool missing here shows its own name. */
export const ASK_TOOL_LABELS: Record<string, string> = {
  search_site: 'Searched the site',
  read_post: 'Read a blog post',
  get_project: 'Looked up a project',
  make_tughra: 'Drew a tughra',
  write_runes: 'Wrote Orkhon runes',
  send_message: 'Drafted a message to Tugrul',
};

export const methodSection: PrivacySection = {
  id: 'method',
  heading: 'How this is measured',
  paragraphs: [
    [
      'Each page measures itself with Google’s web-vitals library and, when you leave it, sends one small request with the kind of page, the values and a device type. The server checks and rate-limits it and stores it in Postgres; a daily job builds the totals. Nothing identifies you, and opting out on the ',
      { text: 'privacy page', href: '/privacy' },
      ' stops it. Only the page you land on is measured, not pages opened from it within the site.',
    ],
    [
      'This page is rebuilt every hour. Groups with fewer than 20 page views show a dash rather than a noisy number. The ',
      adr,
      ' explains the choices behind it.',
    ],
  ],
};
