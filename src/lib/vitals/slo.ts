import { THRESHOLDS, rate, type MetricName, type Rating } from './metrics';

/** The metrics with an SLO on /stats. FCP and TTFB are collected but only inform them. */
export const SLO_METRICS = ['LCP', 'INP', 'CLS'] as const satisfies readonly MetricName[];
export type SloMetric = (typeof SLO_METRICS)[number];

/** Rolling window the SLOs are judged over. Raw rows are kept 30 days, so this must stay below that. */
export const SLO_WINDOW_DAYS = 28;

/** Below this many measurements a percentile is noise: show "Not enough data" instead. */
export const MIN_SAMPLES = 20;

/** Error-budget objective: this share of page views must be rated good. The budget is the other 5%. */
export const GOOD_TARGET = 0.95;

export type SloStatus = 'met' | 'missed' | 'pending';

export interface MetricSummary {
  samples: number;
  /** null when there are no samples. */
  p75: number | null;
  good: number;
}

export interface SloResult {
  status: SloStatus;
  /** p75's rating against Google's thresholds, null without enough data. */
  rating: Rating | null;
  goodShare: number | null;
  /** 0–1: how much of the allowed share of not-good page views is left. null without enough data. */
  budgetLeft: number | null;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Judges one metric over the window. SLO: p75 within the "good" threshold.
 * Error budget: 5% of page views may be rated worse than good; `budgetLeft` is what remains.
 */
export function evaluateSlo(metric: MetricName, { samples, p75, good }: MetricSummary): SloResult {
  if (samples < MIN_SAMPLES || p75 === null) {
    return { status: 'pending', rating: null, goodShare: null, budgetLeft: null };
  }
  const goodShare = good / samples;
  return {
    status: p75 <= THRESHOLDS[metric][0] ? 'met' : 'missed',
    rating: rate(metric, p75),
    goodShare,
    budgetLeft: clamp01(1 - (1 - goodShare) / (1 - GOOD_TARGET)),
  };
}

/** "1.8 s" / "180 ms" / "0.02": seconds from a second up, CLS unitless. */
export function formatMetric(metric: MetricName, value: number): string {
  if (metric === 'CLS') return value < 0.01 && value > 0 ? '<0.01' : value.toFixed(2);
  if (value >= 1000) return `${(value / 1000).toFixed(1)} s`;
  return `${Math.round(value)} ms`;
}

/** Human names for the metrics. */
export const METRIC_LABELS: Record<MetricName, string> = {
  LCP: 'Largest Contentful Paint',
  INP: 'Interaction to Next Paint',
  CLS: 'Cumulative Layout Shift',
  FCP: 'First Contentful Paint',
  TTFB: 'Time to First Byte',
};
