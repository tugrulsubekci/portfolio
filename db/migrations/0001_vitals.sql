-- Real-user Core Web Vitals (see docs/adr/0001-real-user-vitals.md).

-- One row per metric per page view. Kept for 30 days (pruned by the daily job).
CREATE TABLE vitals_raw (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  received_at timestamptz NOT NULL DEFAULT now(),
  route text NOT NULL,
  device text NOT NULL CHECK (device IN ('mobile', 'tablet', 'desktop')),
  connection text,
  nav_type text,
  metric text NOT NULL CHECK (metric IN ('LCP', 'INP', 'CLS', 'FCP', 'TTFB')),
  value double precision NOT NULL CHECK (value >= 0),
  rating text NOT NULL CHECK (rating IN ('good', 'needs-improvement', 'poor'))
);

CREATE INDEX vitals_raw_received_at_idx ON vitals_raw (received_at);
CREATE INDEX vitals_raw_metric_received_at_idx ON vitals_raw (metric, received_at);

-- Daily rollups, kept long-term. route / device = '*' holds the totals across all routes / devices.
CREATE TABLE vitals_daily (
  day date NOT NULL,
  route text NOT NULL,
  device text NOT NULL,
  metric text NOT NULL,
  samples integer NOT NULL,
  p50 double precision NOT NULL,
  p75 double precision NOT NULL,
  p95 double precision NOT NULL,
  good integer NOT NULL,
  needs_improvement integer NOT NULL,
  poor integer NOT NULL,
  PRIMARY KEY (day, route, device, metric)
);

-- Per-minute request counts for the ingestion endpoint, keyed by a salted daily hash of the IP.
CREATE TABLE rate_limits (
  key text NOT NULL,
  window_start timestamptz NOT NULL,
  count integer NOT NULL,
  PRIMARY KEY (key, window_start)
);
