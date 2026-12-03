'use client';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { beforeSend } from '@/lib/analytics';

/**
 * Cookieless visit statistics and Core Web Vitals (Vercel). Both stop sending once the visitor
 * opts out on /privacy; names in shared-tughra links are redacted. Client-only because `beforeSend` is a function.
 */
export function SiteAnalytics() {
  return (
    <>
      <Analytics beforeSend={beforeSend} />
      <SpeedInsights beforeSend={beforeSend} />
    </>
  );
}
