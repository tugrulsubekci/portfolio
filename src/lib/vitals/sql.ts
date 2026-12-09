/** SQL for the vitals tables (`db/migrations/0001_vitals.sql`). Each constant is one statement. */

/** One row per metric: $1 route, $2 device, $3 connection, $4 nav type, $5–$7 parallel metric / value / rating arrays. */
export const INSERT_VITALS = `
INSERT INTO vitals_raw (route, device, connection, nav_type, metric, value, rating)
SELECT $1, $2, $3, $4, m.metric, m.value, m.rating
FROM unnest($5::text[], $6::float8[], $7::text[]) AS m(metric, value, rating)`;

/** Counts a request in the current one-minute window for key $1 and returns the window's total. */
export const HIT_RATE_LIMIT = `
INSERT INTO rate_limits (key, window_start, count)
VALUES ($1, date_trunc('minute', now()), 1)
ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1
RETURNING count`;

/** Counts a request in the current UTC day's window for key $1 and returns the day's total (the Ask agent's messages). */
export const HIT_DAILY_LIMIT = `
INSERT INTO rate_limits (key, window_start, count)
VALUES ($1, date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC', 1)
ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1
RETURNING count`;

/**
 * Recomputes the daily rollups for every UTC day from $1 (a timestamp at UTC midnight) onwards.
 * GROUPING SETS adds the all-route and all-device totals ('*') in the same pass. Idempotent.
 */
export const ROLLUP_DAILY = `
INSERT INTO vitals_daily (day, route, device, metric, samples, p50, p75, p95, good, needs_improvement, poor)
SELECT
  day,
  COALESCE(route, '*'),
  COALESCE(device, '*'),
  metric,
  count(*),
  percentile_cont(0.5) WITHIN GROUP (ORDER BY value),
  percentile_cont(0.75) WITHIN GROUP (ORDER BY value),
  percentile_cont(0.95) WITHIN GROUP (ORDER BY value),
  count(*) FILTER (WHERE rating = 'good'),
  count(*) FILTER (WHERE rating = 'needs-improvement'),
  count(*) FILTER (WHERE rating = 'poor')
FROM (
  SELECT (received_at AT TIME ZONE 'UTC')::date AS day, route, device, metric, value, rating
  FROM vitals_raw
  WHERE received_at >= $1::timestamptz
) AS recent
GROUP BY GROUPING SETS ((day, metric, route, device), (day, metric, route), (day, metric, device), (day, metric))
ON CONFLICT (day, route, device, metric) DO UPDATE SET
  samples = EXCLUDED.samples,
  p50 = EXCLUDED.p50,
  p75 = EXCLUDED.p75,
  p95 = EXCLUDED.p95,
  good = EXCLUDED.good,
  needs_improvement = EXCLUDED.needs_improvement,
  poor = EXCLUDED.poor`;

/**
 * The SLO window: p75, sample and good counts per metric over the last $1 days, overall and per
 * route and per device. `all_routes` / `all_devices` are 1 on the rows that total across them.
 * Read from raw rows because percentiles can't be combined from daily rollups.
 */
export const WINDOW_SUMMARY = `
SELECT
  metric,
  route,
  device,
  GROUPING(route) AS all_routes,
  GROUPING(device) AS all_devices,
  count(*)::int AS samples,
  percentile_cont(0.75) WITHIN GROUP (ORDER BY value) AS p75,
  (count(*) FILTER (WHERE rating = 'good'))::int AS good
FROM vitals_raw
WHERE received_at >= now() - make_interval(days => $1::int)
GROUP BY GROUPING SETS ((metric), (metric, route), (metric, device))`;

/** Daily p75 across all routes and devices for metrics $1, for the last $2 complete UTC days. */
export const DAILY_TREND = `
SELECT to_char(day, 'YYYY-MM-DD') AS day, metric, p75, samples
FROM vitals_daily
WHERE route = '*' AND device = '*' AND metric = ANY($1::text[])
  AND day >= (now() AT TIME ZONE 'UTC')::date - $2::int
  AND day < (now() AT TIME ZONE 'UTC')::date
ORDER BY day`;

/** Deletes raw measurements older than 30 days; returns how many. */
export const PRUNE_RAW = `
WITH deleted AS (DELETE FROM vitals_raw WHERE received_at < now() - interval '30 days' RETURNING 1)
SELECT count(*)::int AS count FROM deleted`;

/** Deletes rate-limit windows older than a day (the daily ones last that long); returns how many. */
export const PRUNE_RATE_LIMITS = `
WITH deleted AS (DELETE FROM rate_limits WHERE window_start < now() - interval '1 day' RETURNING 1)
SELECT count(*)::int AS count FROM deleted`;
