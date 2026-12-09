// Bundle-only stand-in for next/navigation (Next's version needs the App Router
// context). Claude Design has no routing, so every design behaves as the home
// page: usePathname() is '/', which keeps SiteNav's scroll-spy mode.
export const usePathname = (): string => '/';
export const useSearchParams = (): URLSearchParams => new URLSearchParams();
export const useParams = (): Record<string, string> => ({});
export const useRouter = () => ({
  push: (href: string) => window.location.assign(href),
  replace: (href: string) => window.location.replace(href),
  back: () => window.history.back(),
  forward: () => window.history.forward(),
  refresh: () => {},
  prefetch: () => {},
});
