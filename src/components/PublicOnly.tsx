'use client';

import { usePathname } from 'next/navigation';

/** Whether a path is the owner's dashboard (or its sign-in), where the public site's extras don't belong. */
export const isAdminPath = (pathname: string | null) => pathname === '/admin' || !!pathname?.startsWith('/admin/');

/**
 * Renders its children everywhere but /admin: the cookie banner, the Ask button and the analytics stay off the
 * owner's pages, so no visit statistics, vitals or Google Analytics ever see an admin URL. Public pages render
 * exactly as before (the children are still server-rendered into their static HTML).
 */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  return isAdminPath(usePathname()) ? null : children;
}
