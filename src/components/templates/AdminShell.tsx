import Link from 'next/link';
import type { ReactNode } from 'react';
import { Kicker } from '@/components/atoms/Kicker';
import { Logo } from '@/components/atoms/Logo';
import { AdminSignOut } from '@/components/molecules/AdminSignOut';
import { Button } from '@/components/ui/button';

export const ADMIN_NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/chats', label: 'Chats' },
  { href: '/admin/security', label: 'Security' },
] as const;

interface AdminShellProps {
  children: ReactNode;
  /** Which nav entry is current. */
  active?: (typeof ADMIN_NAV)[number]['href'];
  /** Who is signed in, shown under the nav. */
  signedInAs: string;
}

/**
 * The owner's pages' frame: a dark sidebar (dark in either theme: it carries `data-theme="dark"`) with the logo, the
 * admin nav and sign-out, beside the page. Below `md` the sidebar is a bar across the top.
 * No site header, footer, cookie banner or Ask button (`PublicOnly` keeps those off /admin).
 */
export const AdminShell = ({ children, active, signedInAs }: AdminShellProps) => (
  <div className="flex min-h-screen flex-col bg-page text-strong md:flex-row">
    <aside
      data-theme="dark"
      className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line-strong bg-page px-6 py-4 text-strong md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:gap-8 md:border-r md:border-b-0 md:px-5 md:py-6"
    >
      <Link href="/" className="flex items-center gap-3">
        <Logo className="size-7" />
        <Kicker as="span">Admin</Kicker>
        <span className="sr-only">, back to tugrulsubekci.com</span>
      </Link>
      <nav aria-label="Admin" className="flex gap-1 md:flex-col">
        {ADMIN_NAV.map((item) => (
          <Button key={item.href} variant="rail" size="none" asChild data-active={item.href === active}>
            <Link href={item.href} aria-current={item.href === active ? 'page' : undefined}>
              {item.label}
            </Link>
          </Button>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-4 md:mt-auto md:ml-0 md:flex-col md:items-start md:gap-2 md:border-t md:border-line-strong md:pt-4">
        <p className="hidden flex-col gap-1 sm:flex">
          <span className="font-mono text-xs text-faint">Signed in as</span>
          <span className="text-sm text-heading">{signedInAs}</span>
        </p>
        <AdminSignOut />
      </div>
    </aside>
    <main id="content" className="w-full min-w-0 flex-1 px-6 py-10 md:px-12 md:py-12">
      <div className="mx-auto max-w-280">{children}</div>
    </main>
  </div>
);
