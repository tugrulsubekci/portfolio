import type { Db } from './db';
import { DEVICES, METRIC_NAMES, type Device, type MetricName } from './metrics';
import { ROUTES, type Route } from './routes';
import { SLO_METRICS, SLO_WINDOW_DAYS, type MetricSummary, type SloMetric } from './slo';
import { DAILY_TREND, WINDOW_SUMMARY } from './sql';

/** How many days of daily p75 the day strips show: the SLO window. */
export const TREND_DAYS = SLO_WINDOW_DAYS;

export interface StatsRow<K extends string> {
  key: K;
  /** Page views measured in the window (the largest sample count among the metrics). */
  views: number;
  metrics: Record<SloMetric, MetricSummary>;
}

export interface TrendPoint {
  day: string;
  p75: number;
  /** Page views measured that day. */
  samples: number;
}

export interface StatsData {
  windowDays: number;
  /** Page views measured in the window, across the site. */
  views: number;
  overall: Record<MetricName, MetricSummary>;
  byRoute: StatsRow<Route>[];
  byDevice: StatsRow<Device>[];
  trend: Record<SloMetric, TrendPoint[]>;
}

interface WindowRow {
  metric: MetricName;
  route: string | null;
  device: string | null;
  all_routes: number;
  all_devices: number;
  samples: number;
  p75: number | null;
  good: number;
}

interface TrendRow {
  day: string;
  metric: SloMetric;
  p75: number;
  samples: number;
}

const emptySummary = (): MetricSummary => ({ samples: 0, p75: null, good: 0 });
const summaries = <M extends string>(names: readonly M[]) =>
  Object.fromEntries(names.map((name) => [name, emptySummary()])) as Record<M, MetricSummary>;

/** Rows for one grouping, in a fixed order, leaving out keys with no data. */
function groupRows<K extends string>(rows: WindowRow[], order: readonly K[], keyOf: (row: WindowRow) => string | null) {
  return order.flatMap((key) => {
    const matching = rows.filter((row) => keyOf(row) === key);
    if (!matching.length) return [];
    const metrics = summaries(SLO_METRICS);
    for (const row of matching) {
      if (row.metric in metrics) metrics[row.metric as SloMetric] = toSummary(row);
    }
    return [{ key, views: Math.max(...matching.map((row) => row.samples)), metrics }];
  });
}

const toSummary = ({ samples, p75, good }: WindowRow): MetricSummary => ({ samples, p75, good });

/** Shapes the query results for /stats. Pure, so it's tested without a database. */
export function toStatsData(windowRows: WindowRow[], trendRows: TrendRow[]): StatsData {
  const totals = windowRows.filter((row) => row.all_routes && row.all_devices);
  const overall = summaries(METRIC_NAMES);
  for (const row of totals) overall[row.metric] = toSummary(row);

  const trend = Object.fromEntries(SLO_METRICS.map((m) => [m, [] as TrendPoint[]])) as Record<SloMetric, TrendPoint[]>;
  for (const { day, metric, p75, samples } of trendRows) trend[metric]?.push({ day, p75, samples });

  return {
    windowDays: SLO_WINDOW_DAYS,
    views: Math.max(0, ...totals.map((row) => row.samples)),
    overall,
    byRoute: groupRows(
      windowRows.filter((row) => !row.all_routes && row.all_devices),
      ROUTES,
      (row) => row.route,
    ),
    byDevice: groupRows(
      windowRows.filter((row) => row.all_routes && !row.all_devices),
      DEVICES,
      (row) => row.device,
    ),
    trend,
  };
}

/** Everything /stats shows, in two queries. */
export async function loadStats(db: Db): Promise<StatsData> {
  const [windowRows, trendRows] = await Promise.all([
    db.query<WindowRow>(WINDOW_SUMMARY, [SLO_WINDOW_DAYS]),
    db.query<TrendRow>(DAILY_TREND, [SLO_METRICS, TREND_DAYS]),
  ]);
  return toStatsData(windowRows, trendRows);
}

/** What /stats shows before any data exists (or without a database). */
export const EMPTY_STATS: StatsData = toStatsData([], []);
