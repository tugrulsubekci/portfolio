import type { MDXComponents } from 'mdx/types';
import type { ComponentProps } from 'react';
import { InlineLink } from '@/components/atoms';
import { Callout, CodeBlock, FigureGallery, LogoConstruction, TableOfContents } from '@/components/molecules';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { TocItem } from '@/lib/blog';
import { SITE_URL } from '@/lib/site';

const isExternal = (href: string) => /^https?:\/\//.test(href) && !href.startsWith(SITE_URL);

/**
 * How a post's markdown renders: the site's type and spacing for prose, shadcn tables, highlighted
 * code, and the components a post can use by name (`<Toc />`, figures).
 */
export const postComponents = (headings: TocItem[]): MDXComponents => ({
  h2: (props: ComponentProps<'h2'>) => (
    <h2
      {...props}
      className="mt-14 mb-4 scroll-mt-24 font-serif text-[28px] leading-[1.15] font-normal tracking-[-0.01em] text-balance text-heading lg:text-[32px]"
    />
  ),
  h3: (props: ComponentProps<'h3'>) => (
    <h3 {...props} className="mt-10 mb-3 scroll-mt-24 font-serif text-[21px] leading-[1.25] font-normal text-heading" />
  ),
  p: (props: ComponentProps<'p'>) => <p {...props} className="mt-5 first:mt-0" />,
  ul: (props: ComponentProps<'ul'>) => <ul {...props} className="mt-5 list-disc space-y-2 pl-6 marker:text-faint" />,
  ol: (props: ComponentProps<'ol'>) => <ol {...props} className="mt-5 list-decimal space-y-2 pl-6 marker:text-faint" />,
  strong: (props: ComponentProps<'strong'>) => <strong {...props} className="font-medium text-strong" />,
  a: ({ href = '', children }: ComponentProps<'a'>) => (
    <InlineLink href={href} external={isExternal(href)}>
      {children}
    </InlineLink>
  ),
  pre: CodeBlock,
  blockquote: ({ children }: ComponentProps<'blockquote'>) => <Callout>{children}</Callout>,
  table: (props: ComponentProps<'table'>) => (
    <div className="my-8">
      <Table {...props} />
    </div>
  ),
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: (props: ComponentProps<'th'>) => <TableHead {...props} className="font-mono text-xs font-normal text-faint uppercase" />,
  td: (props: ComponentProps<'td'>) => <TableCell {...props} className="align-top whitespace-normal text-body" />,
  hr: () => <hr className="my-12 border-line" />,
  Toc: () => <TableOfContents items={headings} variant="inline" className="lg:hidden" />,
  FigureGallery,
  LogoConstruction,
});
