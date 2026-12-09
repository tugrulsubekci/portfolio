/** A link in the footer index. `external` links open in a new tab and show an arrow. */
export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

/** "This site" column: how the site is built and measured, plus the tughra maker. */
export const siteLinks: FooterLink[] = [
  { label: 'Stats', href: '/stats' },
  { label: 'Source code', href: 'https://github.com/tugrulsubekci/portfolio', external: true },
  { label: 'Storybook', href: 'https://storybook.tugrulsubekci.com', external: true },
  { label: 'Tughra maker', href: '/tughra' },
];

/** "Legal" column, before the Cookie settings button. */
export const legalLinks: FooterLink[] = [{ label: 'Privacy', href: '/privacy' }];

/** The blog's feed, listed under "Elsewhere" once a post is published. */
export const feedLink: FooterLink = { label: 'RSS', href: '/rss.xml' };
