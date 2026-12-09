import { getDb } from '@/lib/vitals/neon';
import { runDailyJob } from '@/lib/vitals/rollup';

/** Daily Vercel Cron job (vercel.json): vitals rollups and retention. Vercel sends `CRON_SECRET` as a bearer token. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }
  const db = getDb();
  if (!db) return Response.json({ skipped: 'No DATABASE_URL' });
  return Response.json(await runDailyJob(db));
}
