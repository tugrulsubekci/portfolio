import type { TrendPoint } from './queries';
import type { MetricSummary, SloMetric } from './slo';

/** Typed sample data for the /stats components' stories: nothing here reaches a page. */

/** The day the sample strips end before, so stories never change with the date. */
export const SAMPLE_NOW = new Date('2026-12-08T12:00:00Z');

/** 28 days ending 7 Dec 2026; `null` leaves a day with too few views. */
const days = (values: (number | null)[]): TrendPoint[] =>
  values.flatMap((p75, i) => {
    if (p75 === null) return [];
    const day = new Date(Date.UTC(2026, 10, 10 + i)).toISOString().slice(0, 10);
    return [{ day, p75, samples: 30 + ((i * 7) % 20) }];
  });

const repeat = <T,>(pattern: T[], length = 28) => Array.from({ length }, (_, i) => pattern[i % pattern.length]);

export const SAMPLE_TREND: Record<SloMetric, TrendPoint[]> = {
  LCP: days([null, null, ...repeat([1500, 1620, 1380, 1710, 1490, 2900, 1450], 26)]),
  INP: days([null, null, ...repeat([80, 92, 70, 104, 88], 26)]),
  CLS: days([null, null, ...repeat([0.01, 0.02, 0.01, 0, 0.14, 0.01, 0.02, 0.01, 0.02, 0.01, 0.3], 26)]),
};

export const SAMPLE_OVERALL: Record<SloMetric, MetricSummary> = {
  LCP: { samples: 1184, p75: 1600, good: 1160 },
  INP: { samples: 702, p75: 88, good: 702 },
  CLS: { samples: 1184, p75: 0.01, good: 1177 },
};

export const PENDING_OVERALL: Record<SloMetric, MetricSummary> = {
  LCP: { samples: 7, p75: 1200, good: 7 },
  INP: { samples: 3, p75: 60, good: 3 },
  CLS: { samples: 7, p75: 0, good: 7 },
};
