import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTitle } from '@/components/atoms/PageTitle';
import { ChatFilters, chatsHref } from '@/components/organisms/ChatFilters';
import { ChatTable } from '@/components/organisms/ChatTable';
import { AdminShell } from '@/components/templates/AdminShell';
import { Button } from '@/components/ui/button';
import { CHAT_FILTERS, listChats, type ChatCursor, type ChatFilter } from '@/lib/admin/queries';
import { verifyAdmin } from '@/lib/admin/session';
import { getDb } from '@/lib/vitals/neon';

export const metadata: Metadata = { title: 'Chats' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** The list's state from the URL; anything malformed is ignored rather than trusted. */
function readParams(params: Awaited<SearchParams>) {
  const search = one(params.q)?.slice(0, 200);
  const filterParam = one(params.filter);
  const filter: ChatFilter = CHAT_FILTERS.includes(filterParam as ChatFilter) ? (filterParam as ChatFilter) : 'all';
  const before = one(params.before);
  const beforeId = one(params.beforeId);
  const cursor: ChatCursor | undefined =
    before && beforeId && !Number.isNaN(Date.parse(before)) ? { lastMessageAt: before, id: beforeId.slice(0, 100) } : undefined;
  return { search, filter, cursor };
}

/** Every Ask chat, newest first: searchable, filterable, a page at a time. */
export default async function ChatsPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await verifyAdmin();
  const db = getDb()!;
  const { search, filter, cursor } = readParams(await searchParams);
  const page = await listChats(db, { search, filter, cursor });
  const nextHref = page.next
    ? `${chatsHref({ search, filter })}${search || filter !== 'all' ? '&' : '?'}${new URLSearchParams({
        before: page.next.lastMessageAt,
        beforeId: page.next.id,
      })}`
    : null;

  return (
    <AdminShell active="/admin/chats" signedInAs={admin.name}>
      <div className="flex flex-col gap-10">
        <PageTitle>{cursor ? 'Older chats' : 'Chats'}</PageTitle>
        <section aria-label="Chats" className="flex flex-col gap-6">
          <ChatFilters search={search} filter={filter} />
          <ChatTable chats={page.chats} />
          <nav aria-label="Pages" className="flex gap-6">
            {cursor && (
              <Button variant="disclosure" size="none" asChild>
                <Link href={chatsHref({ search, filter })}>Newest</Link>
              </Button>
            )}
            {nextHref && (
              <Button variant="disclosure" size="none" asChild>
                <Link href={nextHref}>Older</Link>
              </Button>
            )}
          </nav>
        </section>
      </div>
    </AdminShell>
  );
}
