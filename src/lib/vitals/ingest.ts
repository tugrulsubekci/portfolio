import { createHash } from 'node:crypto';
import type { Db } from './db';
import { rate } from './metrics';
import { MAX_BODY_BYTES, beaconSchema } from './schema';
import { HIT_RATE_LIMIT, INSERT_VITALS } from './sql';

/** Beacons allowed per visitor (hashed IP) per minute. A real visitor sends about one per page. */
export const RATE_LIMIT_PER_MINUTE = 30;

const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview/i;

export interface IngestDeps {
  /** `null` when no database is configured: beacons are accepted and dropped. */
  db: Db | null;
  /** Secret mixed into the rate-limit key, so the stored hash can't be reversed to an IP. */
  salt: string;
  now?: Date;
}

const empty = (status: number) => new Response(null, { status });

/** Same-origin only: the browser's `Origin` must match the host the request came in on. */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function clientIp(request: Request): string {
  return (
    request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  );
}

/** A salted hash of the IP that changes every UTC day: counts requests without storing or linking visitors. */
export function rateLimitKey(ip: string, salt: string, now: Date): string {
  return createHash('sha256').update(`${salt}:${now.toISOString().slice(0, 10)}:${ip}`).digest('hex');
}

/**
 * Handles a beacon from `VitalsReporter`: origin check, bot filter, size limit, validation,
 * per-visitor rate limit, then one multi-row insert. Returns 204 on success.
 */
export async function ingestVitals(request: Request, { db, salt, now = new Date() }: IngestDeps): Promise<Response> {
  if (!db) return empty(204);
  if (!isSameOrigin(request)) return empty(403);
  if (BOT_UA.test(request.headers.get('user-agent') ?? '')) return empty(204);

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return empty(413);
  const body = await request.text();
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return empty(413);

  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return empty(400);
  }
  const parsed = beaconSchema.safeParse(json);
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
