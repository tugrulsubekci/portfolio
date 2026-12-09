'use client';

import { useId, useSyncExternalStore } from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { isAnalyticsOptedOut, setAnalyticsOptOut, subscribeToAnalyticsOptOut } from '@/lib/analytics';

/** Switch on /privacy: lets a visitor stop this browser sending Vercel analytics and the site's own speed measurements (`VitalsReporter`). Off means opted out. */
export const AnalyticsOptOut = () => {
  const id = useId();
  // null on the server and in the first client render, so the markup matches before storage is read.
  const optedOut = useSyncExternalStore(subscribeToAnalyticsOptOut, () => isAnalyticsOptedOut(), () => null);
  const counted = optedOut === null ? true : !optedOut;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <Switch
          id={id}
          checked={counted}
          disabled={optedOut === null}
          onCheckedChange={(on) => setAnalyticsOptOut(!on)}
        />
        <Label htmlFor={id} className="text-base font-normal text-body">
          Count my visits in the site&apos;s statistics
        </Label>
      </div>
      <p className="font-mono text-xs text-faint" aria-live="polite">
        {optedOut === null ? ' ' : counted ? 'Counted in this browser.' : 'Not counted in this browser.'}
      </p>
    </div>
  );
};
