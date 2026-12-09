import { isSharePath } from '@/lib/tughra/share';

/**
 * The page templates measurements are grouped by. A fixed list keeps the data bounded and
 * means a shared tughra's name (in its URL) is never sent or stored.
 */
export const ROUTES = [
  '/',
  '/archive',
  '/blog',
  '/blog/[slug]',
  '/blog/page/[page]',
  '/blog/topic/[topic]',
  '/tughra',
  '/tughra/[share]',
  '/privacy',
  '/stats',
] as const;
export type Route = (typeof ROUTES)[number];

/** How each route is named on /stats. */
export const ROUTE_LABELS: Record<Route, string> = {
  '/': 'Home',
  '/archive': 'Archive',
  '/blog': 'Blog',
  '/blog/[slug]': 'Blog posts',
  '/blog/page/[page]': 'Blog pages',
  '/blog/topic/[topic]': 'Blog topics',
  '/tughra': 'Tughra maker',
  '/tughra/[share]': 'Shared tughras',
  '/privacy': 'Privacy',
  '/stats': 'Stats',
};

const STATIC_ROUTES = new Set<string>(['/', '/archive', '/blog', '/tughra', '/privacy', '/stats']);

/** The route template for a pathname, or `null` for anything else (404s, unknown paths), which is not recorded. */
export function toRouteTemplate(pathname: string): Route | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (STATIC_ROUTES.has(path)) return path as Route;
  if (/^\/blog\/page\/\d+$/.test(path)) return '/blog/page/[page]';
  // A topic's later pages count with the topic.
  if (/^\/blog\/topic\/[a-z0-9-]+(?:\/page\/\d+)?$/.test(path)) return '/blog/topic/[topic]';
  if (/^\/blog\/[a-z0-9-]+$/.test(path)) return '/blog/[slug]';
  if (isSharePath(path)) return '/tughra/[share]';
  return null;
}
