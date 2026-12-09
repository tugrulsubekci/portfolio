/**
 * The visitor's cookie choice. Google Analytics, the only tool that needs consent, loads only after
 * "Accept"; nothing it sets exists before that. The choice itself lives in a first-party cookie,
 * which is strictly necessary (it only records the choice), so it needs no consent of its own.
 */
export const CONSENT_COOKIE = 'consent';

/** Bump when the categories or the tools behind them change: everyone is asked again. */
export const CONSENT_VERSION = 1;

/** Ask again after about six months, as France's CNIL recommends. */
export const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

/** Fired on `window` when this tab changes the choice or opens the settings. */
export const CONSENT_EVENT = 'consent-change';

export interface Consent {
  /** Policy version the visitor answered. */
  v: number;
  /** Google Analytics. */
  analytics: boolean;
  /** When they chose (ms since epoch). */
  ts: number;
}

/** The stored choice from a raw cookie value, or null if there is none, it's unreadable or from an older version. */
export function parseConsent(raw: string | undefined | null): Consent | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(decodeURIComponent(raw));
    if (typeof value !== 'object' || value === null) return null;
    const { v, analytics, ts } = value as Record<string, unknown>;
    if (v !== CONSENT_VERSION || typeof analytics !== 'boolean' || typeof ts !== 'number') return null;
    return { v, analytics, ts };
  } catch {
    return null;
  }
}

/** Set on `<html>` before first paint when the visitor has already chosen; hides the banner. */
export const CONSENT_ANSWERED_ATTRIBUTE = 'data-consent';

/**
 * Runs in <head> before first paint. The banner is in the static HTML (so it paints with the page
 * rather than after hydration); this marks `<html data-consent="answered">` for visitors who have
 * already chosen under the current version, which hides it. Mirrors `parseConsent`.
 */
export const consentInitScript = `(function () {
  try {
    var parts = document.cookie.split(';');
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (part.indexOf('${CONSENT_COOKIE}=') !== 0) continue;
      var c = JSON.parse(decodeURIComponent(part.slice(${CONSENT_COOKIE.length + 1})));
      if (c && c.v === ${CONSENT_VERSION} && typeof c.analytics === 'boolean' && typeof c.ts === 'number') {
        document.documentElement.setAttribute('${CONSENT_ANSWERED_ATTRIBUTE}', 'answered');
      }
    }
  } catch (e) {}
})();`;

/** One cookie's raw value from a `document.cookie` string. */
export function readCookie(cookieString: string, name: string): string | null {
  for (const part of cookieString.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return null;
}

/** The `document.cookie` assignment that stores a choice. */
export function consentCookie(consent: Consent, secure: boolean): string {
  const value = encodeURIComponent(JSON.stringify(consent));
  return `${CONSENT_COOKIE}=${value}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure ? '; Secure' : ''}`;
}

/** Names of the Google Analytics cookies in a `document.cookie` string (`_ga`, `_ga_<ID>`). */
export function googleAnalyticsCookies(cookieString: string): string[] {
  return cookieString
    .split(';')
    .map((part) => part.trim().split('=')[0])
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
}

/**
 * Expiring assignments that delete a cookie wherever Google may have set it: no domain (this host),
 * this host, and each parent domain (`.tugrulsubekci.com`).
 */
export function expireCookie(name: string, hostname: string): string[] {
  const labels = hostname.split('.');
  const domains = labels.map((_, i) => labels.slice(i).join('.')).filter((d) => d.includes('.'));
  const expired = `${name}=; Max-Age=0; Path=/`;
  return [expired, ...domains.flatMap((d) => [`${expired}; Domain=${d}`, `${expired}; Domain=.${d}`])];
}
