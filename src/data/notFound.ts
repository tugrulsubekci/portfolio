/** Copy for the 404 page (`src/app/not-found.tsx`). */

export const notFoundTitle = 'This page doesn’t exist.';

export const notFoundLede = 'The link may be out of date, or the page has moved. Here is everything that does exist.';

/** Every page a visitor can reach, in the order the 404 lists them. Blog is left out until a post is published. */
export const notFoundPages = [
  { label: 'Home', href: '/' },
  { label: 'Archive', href: '/archive' },
  { label: 'Blog', href: '/blog' },
  { label: 'Tughra maker', href: '/tughra' },
  { label: 'Stats', href: '/stats' },
  { label: 'Privacy', href: '/privacy' },
] as const;

/** How many of the latest posts the 404 lists. */
export const NOT_FOUND_POSTS = 4;
