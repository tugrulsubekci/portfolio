import type { Metadata } from 'next';
import type { ReactNode } from 'react';

/** The owner's pages (docs/adr/0004-ask-admin.md): never indexed. Each page checks the owner itself; this layout doesn't. */
/**
 * Every admin page renders per request, wherever it is built: a page prerendered where sign-in is off would be a
 * static 404 forever, and one prerendered where it is on would skip the per-request owner check.
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | Admin' },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
