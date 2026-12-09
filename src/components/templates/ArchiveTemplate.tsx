import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowIcon, Kicker, PageTitle } from '@/components/atoms';
import { Breadcrumbs } from '@/components/molecules';
import { Button } from '@/components/ui/button';
import { SiteShell } from './SiteShell';

interface ArchiveTemplateProps {
  title: string;
  /** Mono line above the title, e.g. "Archive · 16 projects · 2020–2024". */
  kicker?: string;
  /** Serif intro line under the title. */
  lede?: string;
  breadcrumbs: { label: string; href?: string }[];
  backLink: { href: string; label: string };
  /** Links beside the title block (the blog's RSS feed); they drop below it on phones. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Sub-page layout: back link and breadcrumbs, then kicker, title and lede above the content. */
export const ArchiveTemplate = ({ title, kicker, lede, breadcrumbs, backLink, actions, children }: ArchiveTemplateProps) => (
  <SiteShell>
    <div className="flex items-center justify-between gap-4 pt-7 lg:pt-10">
      <Button variant="brand-link" className="text-sm" asChild>
        <Link href={backLink.href}>
          <ArrowIcon direction="left" />
          {backLink.label}
        </Link>
      </Button>
      <Breadcrumbs items={breadcrumbs} />
    </div>

    <div className="flex flex-col gap-6 pt-12 pb-10 md:flex-row md:items-end md:justify-between lg:pt-16 lg:pb-12">
      <div>
        {kicker && <Kicker className="mb-4">{kicker}</Kicker>}
        <PageTitle>{title}</PageTitle>
        {lede && (
          <p className="mt-5 max-w-[44ch] font-serif text-[19px] leading-[1.45] text-subtle lg:text-[22px]">
            {lede}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 gap-6">{actions}</div>}
    </div>

    <div className="pb-20 lg:pb-28">{children}</div>
  </SiteShell>
);
