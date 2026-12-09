import type { Metadata } from 'next';
import { PageTitle } from '@/components/atoms/PageTitle';
import { AdminSecurity } from '@/components/organisms/AdminSecurity';
import { adminDate } from '@/components/organisms/ChatTable';
import { AdminShell } from '@/components/templates/AdminShell';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { listAudit } from '@/lib/admin/queries';
import { verifyAdmin } from '@/lib/admin/session';
import { getDb } from '@/lib/vitals/neon';

export const metadata: Metadata = { title: 'Security' };

const EVENT_TEXT: Record<string, string> = { 'signed-in': 'Signed in', 'signed-out': 'Signed out', refused: 'Refused' };

/** Passkeys, sessions, and every sign-in event of the last year. */
export default async function SecurityPage() {
  const admin = await verifyAdmin();
  const audit = await listAudit(getDb()!);
  return (
    <AdminShell active="/admin/security" signedInAs={admin.name}>
      <div className="flex flex-col gap-14">
        <PageTitle>Security</PageTitle>
        <AdminSecurity />
        <section aria-labelledby="audit-heading" className="flex flex-col gap-4">
          <h2 id="audit-heading" className="font-serif text-2xl text-heading">
            Sign-ins
          </h2>
          <Table scrollLabel="Sign-in events">
            <TableHeader>
              <TableRow>
                <TableHead className="w-36">When (UTC)</TableHead>
                <TableHead className="w-28">Event</TableHead>
                <TableHead>Detail</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {audit.map((entry, i) => (
                <TableRow key={i}>
                  <TableCell className="font-mono text-xs whitespace-nowrap">{adminDate(entry.at)}</TableCell>
                  <TableCell className={entry.event === 'refused' ? 'text-danger' : ''}>{EVENT_TEXT[entry.event] ?? entry.event}</TableCell>
                  <TableCell className="max-w-0 truncate font-mono text-xs text-subtle">{entry.detail ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </AdminShell>
  );
}
