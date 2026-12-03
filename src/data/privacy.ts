import type { RichTextParagraph } from './profile';

/** Bump when the page's content changes. */
export const privacyUpdated = '2026-11-17';

export interface PrivacySection {
  id: string;
  heading: string;
  paragraphs: RichTextParagraph[];
}

/** Something this site keeps in the visitor's browser, listed on /privacy. */
export interface StorageItem {
  name: string;
  kind: 'Cookie' | 'Local storage';
  setBy: string;
  purpose: string;
  kept: string;
}

const email = { text: 'tugrulsubekci@gmail.com', href: 'mailto:tugrulsubekci@gmail.com' };

export const privacyIntro: PrivacySection = {
  id: 'who',
  heading: 'Who runs this site',
  paragraphs: [
    [
      'tugrulsubekci.com is the personal site of Tugrul Subekci, a software engineer in London. I decide what the site collects and I answer for it. For any question about your data, email ',
      email,
      '.',
    ],
  ],
};

export const statisticsSection: PrivacySection = {
  id: 'statistics',
  heading: 'Visit statistics',
  paragraphs: [
    [
      'I count page views with ',
      { text: 'Vercel Web Analytics', href: 'https://vercel.com/docs/analytics/privacy-policy', external: true },
      ' to see which pages people read and where they come from, such as LinkedIn, GitHub or a search engine. It sets no cookies and stores nothing in your browser. It tells visits apart by a hash of the incoming request that resets every day, so it cannot follow you from one day to the next or across sites. It records the page, the site that linked to it, your country, and your browser, operating system and device type.',
    ],
    [
      'Vercel Speed Insights measures how fast each page loads (Core Web Vitals) in the same cookieless way.',
    ],
    [
      'The site also measures its own page speed and publishes the totals. For the page you landed on it records the kind of page (such as "a blog post"), how fast it loaded and responded, a device type worked out from your screen width (phone, tablet or desktop) and, in some browsers, your connection type (such as "4G"). It stores no IP address, cookie or identifier, so a measurement cannot be linked to you or to your other visits. The measurements are kept in a database run for me by ',
      { text: 'Neon', href: 'https://neon.com/privacy-policy', external: true },
      '. Individual measurements are deleted after 30 days; only daily totals are kept after that. To stop abuse, the site counts requests per visitor for one minute using a scrambled form of your IP address that changes every day, and deletes the count within an hour.',
    ],
    [
      'Vercel hosts the site and processes this data for me. I rely on my legitimate interest in knowing how the site is used and keeping it fast. You can opt out below.',
    ],
    [
      'A shared tughra link (',
      { text: '/tughra', href: '/tughra' },
      ') carries the name typed into it. The statistics, Speed Insights and Google Analytics record such pages as "/tughra/shared", never the name. Like any web host, Vercel keeps short-lived request logs that include the full address.',
    ],
  ],
};

export const googleSection: PrivacySection = {
  id: 'google-analytics',
  heading: 'Google Analytics, only if you agree',
  paragraphs: [
    [
      'If you choose "Accept all", or turn Analytics on in the cookie settings, the site also loads Google Analytics 4. It sets the cookies listed below to tell repeat visits apart and to count sessions. Until you agree, the site does not load it at all, so nothing is sent to Google and none of its cookies exist. Advertising features stay off either way.',
    ],
    [
      'Google processes this data and may also use it for its own purposes, as its ',
      { text: 'privacy policy', href: 'https://policies.google.com/privacy', external: true },
      ' explains. The legal basis is your consent, which you can withdraw at any time with "Cookie settings" in the footer. Withdrawing deletes the Google Analytics cookies.',
    ],
  ],
};

export const storageSection: PrivacySection = {
  id: 'storage',
  heading: "What's stored in your browser",
  paragraphs: [['Everything the site keeps on your device:']],
};

export const storageItems: StorageItem[] = [
  {
    name: 'theme',
    kind: 'Local storage',
    setBy: 'This site',
    purpose: 'Remembers whether you chose the light or dark theme',
    kept: 'Until you clear it',
  },
  {
    name: 'analytics-opt-out',
    kind: 'Local storage',
    setBy: 'This site',
    purpose: 'Remembers that you opted out of the visit statistics',
    kept: 'Until you clear it',
  },
  {
    name: 'consent',
    kind: 'Cookie',
    setBy: 'This site',
    purpose: 'Remembers your cookie choice, so the banner does not ask again',
    kept: '6 months',
  },
  {
    name: '_ga',
    kind: 'Cookie',
    setBy: 'Google Analytics, only if you agree',
    purpose: 'Tells one visitor from another',
    kept: '2 years',
  },
  {
    name: '_ga_<ID>',
    kind: 'Cookie',
    setBy: 'Google Analytics, only if you agree',
    purpose: 'Keeps track of the current session',
    kept: '2 years',
  },
];

export const choicesSection: PrivacySection = {
  id: 'choices',
  heading: 'Your choices',
  paragraphs: [
    [
      'Change or withdraw your Google Analytics choice at any time with "Cookie settings" in the footer.',
    ],
    [
      'The cookieless visit statistics need no consent, but you can still object: turn the switch off and this browser stops sending Vercel Web Analytics, Speed Insights and the speed measurements described above. Both choices are saved in this browser only, so set them again on other devices.',
    ],
    [
      'You can also ask me what data relates to you, or ask me to delete it, by emailing ',
      email,
      '. For what Vercel holds, see its ',
      { text: 'privacy policy', href: 'https://vercel.com/legal/privacy-policy', external: true },
      ". You have the right to complain to the UK Information Commissioner's Office (",
      { text: 'ico.org.uk', href: 'https://ico.org.uk/make-a-complaint/', external: true },
      ').',
    ],
  ],
};

export const changesSection: PrivacySection = {
  id: 'changes',
  heading: 'Changes',
  paragraphs: [['I update this page whenever the tools on the site change.']],
};
