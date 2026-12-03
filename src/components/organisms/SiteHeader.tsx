import Link from 'next/link';
import { Logo, ThemeToggle } from '@/components/atoms';
import { SocialLinks } from '@/components/molecules';
import { Separator } from '@/components/ui/separator';
import type { NavItem } from '@/data/navigation';
import type { SocialLink } from '@/data/social';
import { MobileNav } from './MobileNav';
import { SiteNav } from './SiteNav';

interface SiteHeaderProps {
  navItems: NavItem[];
  socialLinks: SocialLink[];
}

/**
 * Sticky site-wide header: wordmark, primary nav, socials and theme toggle.
 * Below `md` the nav and socials move into a drawer opened from the menu button.
 */
export const SiteHeader = ({ navItems, socialLinks }: SiteHeaderProps) => (
  <header className="sticky top-0 z-40 border-b border-line bg-page">
    <a
      href="#content"
      className="sr-only bg-page px-3 py-2 font-mono text-xs text-strong focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
    >
      Skip to content
    </a>

    <div className="mx-auto flex h-14 max-w-328 items-center gap-8 px-6 md:h-16 md:px-16">
      <Link href="/" className="flex items-center gap-2.5 font-mono text-xs tracking-[0.04em] text-strong">
        <Logo className="size-7" />
        tugrulsubekci.com
      </Link>

      <SiteNav items={navItems} className="mx-auto hidden md:block" />

      <div className="ml-auto flex items-center md:ml-0">
        <SocialLinks links={socialLinks} className="hidden md:flex" />
        <Separator orientation="vertical" className="mx-2 hidden data-vertical:h-4 data-vertical:self-center md:block" />
        <ThemeToggle className="md:-mr-3" />
        <MobileNav items={navItems} socialLinks={socialLinks} className="-mr-3 md:hidden" />
      </div>
    </div>
  </header>
);
