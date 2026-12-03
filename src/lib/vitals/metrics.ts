/** The Core Web Vitals (and supporting load metrics) the site records. */
export const METRIC_NAMES = ['LCP', 'INP', 'CLS', 'FCP', 'TTFB'] as const;
export type MetricName = (typeof METRIC_NAMES)[number];

export type Rating = 'good' | 'needs-improvement' | 'poor';

/**
 * Google's thresholds: at or below the first is "good", above the second is "poor".
 * Milliseconds, except CLS (unitless). `metrics.test.ts` keeps them in step with `web-vitals`.
 */
export const THRESHOLDS: Record<MetricName, readonly [good: number, poor: number]> = {
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
  FCP: [1800, 3000],
  TTFB: [800, 1800],
};

/** Values above these are measurement errors (a tab left open for minutes), not page speed. */
export const MAX_VALUE: Record<MetricName, number> = {
  LCP: 60_000,
  INP: 60_000,
  CLS: 10,
  FCP: 60_000,
  TTFB: 60_000,
};

/** Rates a value the same way `web-vitals` does. The server rates; it never trusts the client's rating. */
export function rate(name: MetricName, value: number): Rating {
  const [good, poor] = THRESHOLDS[name];
  if (value <= good) return 'good';
  return value <= poor ? 'needs-improvement' : 'poor';
}

export const DEVICES = ['mobile', 'tablet', 'desktop'] as const;
export type Device = (typeof DEVICES)[number];

/** Device class from the viewport width. `mobile` ends at Tailwind's `md` breakpoint, where the layout changes. */
export function deviceFor(width: number): Device {
  if (width < 768) return 'mobile';
  return width < 1024 ? 'tablet' : 'desktop';
}

/** `navigator.connection.effectiveType` values (Chromium only). */
export const CONNECTIONS = ['slow-2g', '2g', '3g', '4g'] as const;
export type Connection = (typeof CONNECTIONS)[number];

/** `web-vitals` navigation types. */
export const NAV_TYPES = [
  'navigate',
  'reload',
  'back-forward',
  'back-forward-cache',
  'prerender',
  'restore',
  'soft-navigation',
] as const;
export type NavType = (typeof NAV_TYPES)[number];
