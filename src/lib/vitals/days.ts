import { rate, type Rating } from './metrics';
import type { TrendPoint } from './queries';
import { SLO_WINDOW_DAYS, type SloMetric } from './slo';

/** Below this many page views a day's p75 is too noisy to rate: its cell shows "too few views". */
export const MIN_DAY_SAMPLES = 5;

export type DayStatus = Rating | 'too-few';

export interface DayCell {
  /** `YYYY-MM-DD`, UTC. */
  day: string;
  status: DayStatus;
  /** The day's p75, or `null` without a rated value. */
  p75: number | null;
  samples: number;
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * One cell per complete UTC day of the window, oldest first, ending yesterday: each day's p75 rated against Google's
 * thresholds, or `too-few` when it has fewer than `MIN_DAY_SAMPLES` views (no data at all included).
 */
export function dayCells(metric: SloMetric, trend: TrendPoint[], now = new Date(), days = SLO_WINDOW_DAYS): DayCell[] {
  const byDay = new Map(trend.map((point) => [point.day, point]));
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Array.from({ length: days }, (_, i) => {
    const day = isoDay(new Date(today - (days - i) * 86_400_000));
    const point = byDay.get(day);
    if (!point || point.samples < MIN_DAY_SAMPLES) return { day, status: 'too-few', p75: null, samples: point?.samples ?? 0 };
    return { day, status: rate(metric, point.p75), p75: point.p75, samples: point.samples };
  });
}

/** How many cells have each status. */
export function countStatuses(cells: DayCell[]): Record<DayStatus, number> {
  const counts: Record<DayStatus, number> = { good: 0, 'needs-improvement': 0, poor: 0, 'too-few': 0 };
  for (const cell of cells) counts[cell.status] += 1;
  return counts;
}
