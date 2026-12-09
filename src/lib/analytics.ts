import { redactShareUrl } from '@/lib/tughra/share';

/**
 * Visitor opt-out for the site's cookieless analytics (Vercel Web Analytics and Speed Insights).
 * The flag lives in localStorage; remembering an objection is a preference record, so it needs no consent.
 */
export const ANALYTICS_OPT_OUT_KEY = 'analytics-opt-out';

/** Fired on `window` when this tab changes the flag (`storage` only fires in other tabs). */
export const ANALYTICS_OPT_OUT_EVENT = 'analytics-opt-out-change';

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem' | 'removeItem'>;

const browserStorage = () => (typeof window === 'undefined' ? null : window.localStorage);

/** True if this browser has opted out. Unreadable storage (server, blocked site data) counts as not opted out. */
export function isAnalyticsOptedOut(storage: ReadableStorage | null = browserStorage()): boolean {
  try {
    return storage?.getItem(ANALYTICS_OPT_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

/** Saves the visitor's choice and tells this tab's listeners. */
export function setAnalyticsOptOut(optOut: boolean, storage: WritableStorage | null = browserStorage()): void {
  try {
    if (optOut) storage?.setItem(ANALYTICS_OPT_OUT_KEY, '1');
    else storage?.removeItem(ANALYTICS_OPT_OUT_KEY);
  } catch {}
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ANALYTICS_OPT_OUT_EVENT));
}

/**
 * `beforeSend` for Vercel's components: drop every event once the visitor has opted out, and
 * replace the name in a shared-tughra URL (`/tughra/<name>`) so no visitor's name is recorded.
 */
export const beforeSend = <T extends { url: string }>(event: T): T | null =>
  isAnalyticsOptedOut() ? null : { ...event, url: redactShareUrl(event.url) };

/** Subscribe to opt-out changes from this tab and others (for `useSyncExternalStore`). */
export function subscribeToAnalyticsOptOut(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener(ANALYTICS_OPT_OUT_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(ANALYTICS_OPT_OUT_EVENT, onChange);
  };
}
