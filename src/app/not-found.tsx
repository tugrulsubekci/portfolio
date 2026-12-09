import type { Metadata } from 'next';
import { Kicker, PageTitle } from '@/components/atoms';
import { NotFoundIndex } from '@/components/organisms';
import { SiteShell } from '@/components/templates';
import { NOT_FOUND_POSTS, notFoundLede, notFoundPages, notFoundTitle } from '@/data/notFound';
import { getPosts, hasPosts } from '@/lib/blog/posts';

export const metadata: Metadata = {
  title: 'Page not found',
};

/** The 404: what happened, then every page, the latest posts and the Ask assistant, so no visitor hits a dead end. */
export default function NotFound() {
  const posts = getPosts().slice(0, NOT_FOUND_POSTS);
  const pages = notFoundPages.filter((page) => page.href !== '/blog' || hasPosts());
  return (
    <SiteShell>
      <div className="flex flex-col gap-14 py-16 lg:gap-16 lg:py-24">
        <div className="flex flex-col">
          <Kicker className="mb-4">Error 404</Kicker>
          <PageTitle>{notFoundTitle}</PageTitle>
          <p className="mt-5 max-w-[44ch] font-serif text-[19px] leading-[1.45] text-subtle lg:text-[22px]">{notFoundLede}</p>
        </div>
        <NotFoundIndex pages={pages} posts={posts.map(({ slug, title, date }) => ({ slug, title, date }))} />
      </div>
    </SiteShell>
  );
}
