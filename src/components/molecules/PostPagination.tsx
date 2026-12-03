import Link from 'next/link';
import { ArrowIcon } from '@/components/atoms';
import { Button } from '@/components/ui/button';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from '@/components/ui/pagination';
import { listingHref, pageItems } from '@/lib/blog/listing';

interface PostPaginationProps {
  page: number;
  pages: number;
  /** Paginate within this topic's list. */
  topic?: string;
}

/** Previous / page numbers / Next under the blog index. Renders nothing for a single page. */
export const PostPagination = ({ page, pages, topic }: PostPaginationProps) => {
  if (pages <= 1) return null;
  const step = (to: number, label: string, direction: 'left' | 'right') =>
    to >= 1 && to <= pages ? (
      <Button variant="disclosure" className="gap-2" asChild>
        <Link href={listingHref(to, topic)} rel={direction === 'left' ? 'prev' : 'next'}>
          {direction === 'left' && <ArrowIcon direction="left" />}
          {label}
          {direction === 'right' && <ArrowIcon direction="right" />}
        </Link>
      </Button>
    ) : (
      <span aria-hidden="true" className="invisible font-mono text-xs uppercase">
        {label}
      </span>
    );

  return (
    <Pagination aria-label="Pages" className="mt-12 flex-wrap justify-between gap-4">
      {step(page - 1, 'Previous', 'left')}
      <PaginationContent className="gap-1.5">
        {pageItems(page, pages).map((item, i) => (
          <PaginationItem key={item === 'gap' ? `gap-${i}` : item}>
            {item === 'gap' ? (
              <PaginationEllipsis className="size-11 text-faint" />
            ) : (
              <Button variant="page" data-active={item === page} asChild>
                <Link
                  href={listingHref(item, topic)}
                  aria-current={item === page ? 'page' : undefined}
                  aria-label={`Page ${item}`}
                >
                  {item}
                </Link>
              </Button>
            )}
          </PaginationItem>
        ))}
      </PaginationContent>
      {step(page + 1, 'Next', 'right')}
    </Pagination>
  );
};
