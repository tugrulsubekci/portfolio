/**
 * Cloudflare Turnstile, the Ask chat's bot check: the panel gets a single-use token from the widget for each message
 * and sends it in TURNSTILE_HEADER; `/api/agent` checks it with Cloudflare before it runs a model. Without keys (local
 * runs, CI, Lighthouse) the check is off. Previews use Cloudflare's always-pass test keys.
 */

/** The request header that carries the token. */
export const TURNSTILE_HEADER = 'x-turnstile-token';
/** The widget's action, checked on the server so a token made for something else doesn't count. */
export const TURNSTILE_ACTION = 'ask';

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Whether a request comes from a person: its token and the visitor's IP. */
export type HumanCheck = (token: string | null, ip: string) => Promise<boolean>;

interface SiteverifyResult {
  success?: boolean;
  action?: string;
}

/**
 * Checks tokens with Turnstile's siteverify. Fails closed: no token, an error or a slow answer (over `timeoutMs`)
 * counts as a bot, since the check is what keeps the free model credits from being spent by scripts.
 */
export function createTurnstileCheck(secret: string, { fetch: fetchImpl = fetch, timeoutMs = 3000 } = {}): HumanCheck {
  return async (token, ip) => {
    // Cloudflare's tokens are at most 2048 characters.
    if (!token || token.length > 2048) return false;
    const body = new URLSearchParams({ secret, response: token });
    if (ip !== 'unknown') body.set('remoteip', ip);
    try {
      const response = await fetchImpl(SITEVERIFY, { method: 'POST', body, signal: AbortSignal.timeout(timeoutMs) });
      const result = (await response.json()) as SiteverifyResult;
      // The test keys answer without an action; a real token always has the widget's.
      return result.success === true && (!result.action || result.action === TURNSTILE_ACTION);
    } catch {
      return false;
    }
  };
}
