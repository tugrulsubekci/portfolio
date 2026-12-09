'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { authClient } from '@/lib/admin/authClient';

interface Passkey {
  id: string;
  name?: string | null;
  createdAt?: Date | string | null;
  deviceType: string;
  backedUp: boolean;
}

const added = (date: Passkey['createdAt']) =>
  date ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/** What went wrong, in words: Better Auth asks for a recent sign-in before passkeys change. */
const explain = (error: { status?: number; message?: string } | null | undefined) =>
  error?.status === 403 ? 'Sign in again first: passkeys change only within 10 minutes of signing in.' : 'That didn’t work. Try again.';

/**
 * The owner's passkeys (add one after the first GitHub sign-in, then sign in with it), and a way to end every
 * session at once if a sign-in alert ever shows one that wasn't theirs.
 */
export function AdminSecurity() {
  const router = useRouter();
  const [passkeys, setPasskeys] = useState<Passkey[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await authClient.passkey.listUserPasskeys();
    setPasskeys((data as Passkey[] | null) ?? []);
  }, []);

  // Fetch the passkeys once on mount (setState happens after the request, not during the effect).
  useEffect(() => {
    let live = true;
    authClient.passkey.listUserPasskeys().then(({ data }) => {
      if (live) setPasskeys((data as Passkey[] | null) ?? []);
    });
    return () => {
      live = false;
    };
  }, []);

  const run = async (action: () => Promise<{ error?: { status?: number; message?: string } | null } | undefined>, done: string) => {
    setBusy(true);
    setMessage(null);
    const result = await action();
    setMessage(result?.error ? explain(result.error) : done);
    setBusy(false);
    await load();
  };

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="passkeys-heading" className="flex flex-col gap-4">
        <h2 id="passkeys-heading" className="font-serif text-2xl text-heading">
          Passkeys
        </h2>
        <p className="max-w-xl text-body">
          A passkey signs you in with your device&rsquo;s lock, and only on this site, so it can&rsquo;t be phished.
        </p>
        {passkeys === null ? (
          <p className="font-mono text-xs text-faint">Loading…</p>
        ) : passkeys.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Added</TableHead>
                <TableHead>Synced</TableHead>
                <TableHead>
                  <span className="sr-only">Remove</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {passkeys.map((passkey) => (
                <TableRow key={passkey.id}>
                  <TableCell>{passkey.name || 'Passkey'}</TableCell>
                  <TableCell className="font-mono text-xs">{added(passkey.createdAt)}</TableCell>
                  <TableCell className="font-mono text-xs">{passkey.backedUp ? 'Yes' : 'This device only'}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="disclosure"
                      size="none"
                      disabled={busy}
                      aria-label={`Remove ${passkey.name || 'passkey'}`}
                      onClick={() => run(() => authClient.passkey.deletePasskey({ id: passkey.id }), 'Passkey removed.')}
                    >
                      Remove
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="font-mono text-xs text-faint">No passkeys yet.</p>
        )}
        <div>
          <Button
            variant="choice"
            size="none"
            disabled={busy}
            onClick={() => run(() => authClient.passkey.addPasskey({ name: `Passkey added ${new Date().toLocaleDateString('en-GB')}` }), 'Passkey added.')}
          >
            Add a passkey
          </Button>
        </div>
      </section>

      <section aria-labelledby="sessions-heading" className="flex flex-col gap-4">
        <h2 id="sessions-heading" className="font-serif text-2xl text-heading">
          Sessions
        </h2>
        <p className="max-w-xl text-body">
          A session ends after an hour without use, or 12 hours after signing in. Signing out everywhere ends them all now,
          this one too.
        </p>
        <div>
          <Button
            variant="choice"
            size="none"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await authClient.revokeSessions();
              router.replace('/');
            }}
          >
            Sign out everywhere
          </Button>
        </div>
      </section>

      <p role="status" className="min-h-6 text-sm text-subtle">
        {message}
      </p>
    </div>
  );
}
