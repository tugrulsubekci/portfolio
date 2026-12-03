import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from 'web-vitals';
import { isAnalyticsOptedOut } from '@/lib/analytics';
import { buildBeacon } from './beacon';
import type { Route } from './routes';

export const VITALS_ENDPOINT = '/api/vitals';

type NetworkInformation = { effectiveType?: string };

/**
 * Starts measuring this page load and sends what's been measured each time the page is hidden
 * (tab switch, close, navigation away), batched into one beacon. Each metric instance is sent
 * once: a CLS or INP value that grows after the first send is not sent again.
 * Loaded lazily by `VitalsReporter`, so `web-vitals` stays off the critical path.
 */
export function startReporting(route: Route): void {
  const queue = new Map<Metric['name'], Metric>();
  const sent = new Set<string>();
  const enqueue = (metric: Metric) => {
    if (!sent.has(metric.id)) queue.set(metric.name, metric);
  };

  onLCP(enqueue);
  onINP(enqueue);
  onCLS(enqueue);
  onFCP(enqueue);
  onTTFB(enqueue);

  // `web-vitals` reports its final values from a capturing listener on `window`, which runs before this one.
  addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || queue.size === 0) return;
    const metrics = [...queue.values()];
    queue.clear();
    metrics.forEach((metric) => sent.add(metric.id));
    if (isAnalyticsOptedOut()) return;

    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    const beacon = buildBeacon(route, metrics, {
      viewportWidth: window.innerWidth,
      effectiveType: connection?.effectiveType,
    });
    // A string body is sent as text/plain, a "simple" request: no CORS preflight.
    navigator.sendBeacon(VITALS_ENDPOINT, JSON.stringify(beacon));
  });
}
