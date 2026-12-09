import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CHAT_FILTERS, type ChatFilter } from '@/lib/admin/queries';

export const FILTER_LABELS: Record<ChatFilter, string> = {
  all: 'All',
  attention: 'Needs a look',
  sent: 'Sent a message',
  fallback: 'Needed a fallback',
  errors: 'Errors',
};

/** The /admin/chats URL for a search and filter (the list's state lives in the URL, so it can be shared and reloaded). */
export const chatsHref = ({ search, filter }: { search?: string; filter?: ChatFilter }) => {
  const params = new URLSearchParams();
  if (search) params.set('q', search);
  if (filter && filter !== 'all') params.set('filter', filter);
  const query = params.toString();
  return query ? `/admin/chats?${query}` : '/admin/chats';
};

interface ChatFiltersProps {
  search?: string;
  filter: ChatFilter;
}

/**
 * Search and filter for the chat list: a plain GET form and links, so they work without JavaScript and every state
 * has its own URL.
 */
export const ChatFilters = ({ search, filter }: ChatFiltersProps) => (
  <div className="flex flex-col gap-4">
    <form action="/admin/chats" method="get" role="search" className="flex max-w-xl gap-2">
      <label htmlFor="chat-search" className="sr-only">
        Search chats
      </label>
      <Input id="chat-search" name="q" type="search" variant="site" defaultValue={search} placeholder="Search every message" />
      {filter !== 'all' && <input type="hidden" name="filter" value={filter} />}
      <Button type="submit" variant="choice" size="none">
        Search
      </Button>
    </form>
    <nav aria-label="Filter chats" className="flex flex-wrap gap-2">
      {CHAT_FILTERS.map((option) => (
        <Button key={option} variant="chip" size="none" asChild data-active={option === filter}>
          <Link href={chatsHref({ search, filter: option })} aria-current={option === filter ? 'page' : undefined}>
            {FILTER_LABELS[option]}
          </Link>
        </Button>
      ))}
    </nav>
  </div>
);
