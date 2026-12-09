'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/admin/authClient';

/** Signs the owner out (the session is deleted in the database, so it ends at once) and returns to the site. */
export function AdminSignOut() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="disclosure"
      size="none"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await authClient.signOut();
        router.replace('/');
      }}
    >
      Sign out
    </Button>
  );
}
