import { BOT_UA, clientIp, isSameOrigin, rateLimitKey, readJson } from '@/lib/http';
import type { Db } from './db';
import { rate } from './metrics';
import { MAX_BODY_BYTES, beaconSchema } from './schema';
import { HIT_RATE_LIMIT, INSERT_VITALS } from './sql';

/** Beacons allowed per visitor (hashed IP) per minute. A real visitor sends about one per page. */
export const RATE_LIMIT_PER_MINUTE = 30;

export interface IngestDeps {
  /** `null` when no database is configured: beacons are accepted and dropped. */
  db: Db | null;
  /** Secret mixed into the rate-limit key, so the stored hash can't be reversed to an IP. */
  salt: string;
  now?: Date;
}

const empty = (status: number) => new Response(null, { status });

/**
 * Handles a beacon from `VitalsReporter`: origin check, bot filter, size limit, validation,
 * per-visitor rate limit, then one multi-row insert. Returns 204 on success.
 */
export async function ingestVitals(request: Request, { db, salt, now = new Date() }: IngestDeps): Promise<Response> {
  if (!db) return empty(204);
  if (!isSameOrigin(request)) return empty(403);
  if (BOT_UA.test(request.headers.get('user-agent') ?? '')) return empty(204);

  const body = await readJson(request, MAX_BODY_BYTES);
  if ('status' in body) return empty(body.status);
  const parsed = beaconSchema.safeParse(body.json);
  if (!parsed.success) return empty(400);

  const [{ count }] = await db.query<{ count: number }>(HIT_RATE_LIMIT, [rateLimitKey(clientIp(request), salt, now)]);
  if (count > RATE_LIMIT_PER_MINUTE) return empty(429);

  const { route, device, connection, navType, metrics } = parsed.data;
  await db.query(INSERT_VITALS, [
    route,
    device,
    connection ?? null,
    navType ?? null,
    metrics.map((m) => m.name),
    metrics.map((m) => m.value),
    metrics.map((m) => rate(m.name, m.value)),
  ]);
  return empty(204);
}
