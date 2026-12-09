import type { ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '@/components/organisms';
import { navItems } from '@/data/navigation';
import { hasPosts } from '@/lib/blog/posts';
import { socialLinks } from '@/data/social';
import { LAST_UPDATED } from '@/lib/site';

/** Every page's frame: sticky site header, a centred 1184px content column, footer. */
export const SiteShell = ({ children }: { children: ReactNode }) => {
  // The Blog link appears once the blog has a post this build publishes.
  const blog = hasPosts();
  const items = blog ? navItems : navItems.filter((item) => item.href !== '/blog');
  return (
  <div className="flex min-h-screen flex-col bg-page text-strong">
    <SiteHeader navItems={items} socialLinks={socialLinks} />
    <main id="content" className="mx-auto w-full max-w-328 flex-1 px-6 md:px-16">
      {children}
    </main>
    <SiteFooter lastUpdated={LAST_UPDATED} navItems={items} socialLinks={socialLinks} showFeed={blog} />
  </div>
  );
};
