import { ingestVitals } from '@/lib/vitals/ingest';
import { getDb } from '@/lib/vitals/neon';

/**
 * Receives Core Web Vitals beacons from `VitalsReporter` (see docs/adr/0001-real-user-vitals.md).
 * Only production writes: previews and local runs share the production `DATABASE_URL`, so they drop beacons.
 */
export function POST(request: Request) {
  const db = process.env.VERCEL_ENV === 'production' ? getDb() : null;
  return ingestVitals(request, { db, salt: process.env.VITALS_SALT ?? '' });
}
