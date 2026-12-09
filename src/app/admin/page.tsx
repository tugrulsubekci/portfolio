import type { Metadata } from 'next';
import { AskOverview } from '@/components/organisms/AskOverview';
import { AdminShell } from '@/components/templates/AdminShell';
import { listChats, loadOverview, readPeriod } from '@/lib/admin/queries';
import { verifyAdmin } from '@/lib/admin/session';
import { getDb } from '@/lib/vitals/neon';

export const metadata: Metadata = { title: 'Overview' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** The owner's front page: how Ask is doing over 7, 30 or 90 days (`?days=`), what needs a look, the latest chats. */
export default async function OverviewPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await verifyAdmin();
  const db = getDb()!;
  const { days } = await searchParams;
  const [overview, attention, latest] = await Promise.all([
    loadOverview(db, readPeriod(Array.isArray(days) ? days[0] : days)),
    listChats(db, { filter: 'attention', limit: 5 }),
    listChats(db, { limit: 6 }),
  ]);
  return (
    <AdminShell active="/admin" signedInAs={admin.name}>
      <AskOverview overview={overview} attention={attention.chats} latest={latest.chats} />
    </AdminShell>
  );
}
