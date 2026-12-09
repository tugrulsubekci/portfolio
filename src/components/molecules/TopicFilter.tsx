import Link from 'next/link';
import { Kicker } from '@/components/atoms';
import { Button } from '@/components/ui/button';
import { FILTER_TOPICS, listingHref, type Topic } from '@/lib/blog/listing';

interface TopicFilterProps {
  /** Every topic, most-used first (`topicsOf`). The filter shows the first few. */
  topics: Topic[];
  /** Number of posts in total, shown on "All". */
  total: number;
  /** The topic being shown, if any. */
  active?: string;
}

/** Row of topic chips above the blog index. Each is a link to that topic's list; the current one is filled. */
export const TopicFilter = ({ topics, total, active }: TopicFilterProps) => {
  const shown = topics.slice(0, FILTER_TOPICS);
  const current = active ? topics.find((t) => t.slug === active) : undefined;
  if (current && !shown.includes(current)) shown.push(current);
  const chips = [{ slug: undefined, label: 'All', count: total }, ...shown.map((t) => ({ ...t, label: t.slug }))];

  return (
    <nav aria-labelledby="topics-label" className="flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-t-line-strong border-b-line py-4">
      <Kicker as="span">
        <span id="topics-label">Topics</span>
      </Kicker>
      <ul className="flex flex-wrap gap-2">
        {chips.map(({ slug, label, count }) => {
          const on = slug === active;
          return (
            <li key={label}>
              <Button variant="chip" data-active={on} asChild>
                <Link href={listingHref(1, slug)} aria-current={on ? 'page' : undefined}>
                  {label}{' '}
                  {count}
                </Link>
              </Button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
