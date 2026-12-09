import { createHash } from 'node:crypto';

/** User agents of crawlers, previews and audits: they get no vitals rows and no agent replies. */
export const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview/i;

/** Same-origin only: the browser's `Origin` must match the host the request came in on. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientIp(request: Request): string {
  return (
    request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  );
}

/** A salted hash of the IP that changes every UTC day: counts requests without storing or linking visitors. */
export function rateLimitKey(ip: string, salt: string, now: Date): string {
  return createHash('sha256').update(`${salt}:${now.toISOString().slice(0, 10)}:${ip}`).digest('hex');
}

/**
 * Reads a request body of at most `maxBytes` and parses it as JSON. Returns a status code instead when the body is
 * too large (413) or not JSON (400).
 */
export async function readJson(request: Request, maxBytes: number): Promise<{ json: unknown } | { status: 400 | 413 }> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) return { status: 413 };
  const body = await request.text();
  if (new TextEncoder().encode(body).length > maxBytes) return { status: 413 };
  try {
    return { json: JSON.parse(body) };
  } catch {
    return { status: 400 };
  }
}
