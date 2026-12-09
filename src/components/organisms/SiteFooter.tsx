import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowIcon, ExternalLink, Kicker } from '@/components/atoms';
import { CookieSettingsButton, LastUpdated, TughraSeal } from '@/components/molecules';
import { Button } from '@/components/ui/button';
import { feedLink, legalLinks, siteLinks, type FooterLink } from '@/data/footer';
import type { NavItem } from '@/data/navigation';
import { profile } from '@/data/profile';
import type { SocialLink } from '@/data/social';

interface SiteFooterProps {
  lastUpdated: Date;
  /** The header's nav items (SiteShell drops Blog until a post is published). */
  navItems: NavItem[];
  socialLinks: SocialLink[];
  /** List the RSS feed under Elsewhere (once the blog has a post). */
  showFeed?: boolean;
}

const FooterEntry = ({ label, href, external }: FooterLink) => (
  <li>
    <Button variant="footer-index" asChild>
      {external ? (
        <ExternalLink href={href}>
          {label} <ArrowIcon className="text-faint" />
        </ExternalLink>
      ) : href.startsWith('/') ? (
        <Link href={href}>{label}</Link>
      ) : (
        <a href={href}>{label}</a>
      )}
    </Button>
  </li>
);

const FooterColumn = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <nav aria-labelledby={id} className="flex flex-col gap-3">
    <Kicker as="h2" className="mb-1">
      <span id={id}>{title}</span>
    </Kicker>
    <ul className="flex flex-col">{children}</ul>
  </nav>
);

/**
 * Site-wide footer: an index of the site in four columns (Site, Elsewhere, This site, Legal), the
 * tughra seal that signs the page and links to /tughra, and a line with the copyright (year follows
 * the build date) and the last-updated date.
 */
export const SiteFooter = ({ lastUpdated, navItems, socialLinks, showFeed = false }: SiteFooterProps) => {
  const elsewhere: FooterLink[] = [
    ...socialLinks.map(({ name, url }) => ({ label: name, href: url, external: url.startsWith('http') })),
    ...(showFeed ? [feedLink] : []),
  ];
  return (
    <footer className="mx-auto w-full max-w-328 px-6 md:px-16">
      <div className="flex flex-col gap-12 border-t border-line-strong pt-12 pb-10 md:pt-14">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 lg:grid-cols-[repeat(4,minmax(0,1fr))_1.6fr]">
          <FooterColumn id="footer-site" title="Site">
            {navItems.map(({ label, href }) => (
              <FooterEntry key={href} label={label} href={href} />
            ))}
          </FooterColumn>
          <FooterColumn id="footer-elsewhere" title="Elsewhere">
            {elsewhere.map((link) => (
              <FooterEntry key={link.href} {...link} />
            ))}
          </FooterColumn>
          <FooterColumn id="footer-this-site" title="This site">
            {siteLinks.map((link) => (
              <FooterEntry key={link.href} {...link} />
            ))}
          </FooterColumn>
          <FooterColumn id="footer-legal" title="Legal">
            {legalLinks.map((link) => (
              <FooterEntry key={link.href} {...link} />
            ))}
            <li>
              <CookieSettingsButton variant="footer-index" />
            </li>
          </FooterColumn>
          <Button
            variant="heading-link"
            asChild
            className="col-span-full flex-col items-center gap-3 justify-self-center lg:col-span-1 lg:items-end lg:justify-self-end"
          >
            <Link href="/tughra" aria-label="The seal is a tughra in Orkhon runes: make your own">
              <TughraSeal decorative className="h-20 md:h-24 lg:h-28" />
              <Kicker as="span">
                Make your own <ArrowIcon direction="right" />
              </Kicker>
            </Link>
          </Button>
        </div>
        <div className="flex flex-col items-center gap-2 border-t text-center md:flex-row md:justify-between md:gap-6 border-line pt-5 font-mono text-xs text-faint">
          <p>© {lastUpdated.getFullYear()} {profile.name} · London</p>
          <LastUpdated date={lastUpdated} />
        </div>
      </div>
    </footer>
  );
};
