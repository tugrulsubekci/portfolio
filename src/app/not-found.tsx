import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowIcon, Kicker, PageTitle } from '@/components/atoms';
import { SiteShell } from '@/components/templates';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <SiteShell>
      <div className="py-20 lg:py-40">
        <Kicker className="mb-4">Error 404</Kicker>
        <PageTitle>This page doesn’t exist.</PageTitle>
        <p className="mt-5 max-w-[44ch] font-serif text-[19px] leading-[1.45] text-subtle lg:text-[22px]">
          The link may be out of date, or the page has moved. Everything that exists is one of the
          places below.
        </p>

        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
          <Button variant="brand-link" asChild>
            <Link href="/">
              <ArrowIcon direction="left" />
              Back to home
            </Link>
          </Button>
          <Button variant="heading-link" asChild>
            <Link href="/archive">
              Browse the archive
              <ArrowIcon direction="right" />
            </Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
