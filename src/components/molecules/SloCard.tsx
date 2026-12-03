import { Sparkline } from '@/components/atoms';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { THRESHOLDS } from '@/lib/vitals/metrics';
import type { TrendPoint } from '@/lib/vitals/queries';
import { METRIC_LABELS, MIN_SAMPLES, SLO_WINDOW_DAYS, evaluateSlo, formatMetric, type MetricSummary, type SloMetric } from '@/lib/vitals/slo';

interface SloCardProps {
  metric: SloMetric;
  summary: MetricSummary;
  trend: TrendPoint[];
}

const STATUS_TEXT = { met: 'Met', missed: 'Missed', pending: 'Collecting' } as const;
const percent = (n: number) => `${Math.round(n * 100)}%`;
const count = (n: number) => n.toLocaleString('en-GB');

/** One Core Web Vital on /stats: p75 against its target, SLO status, daily trend and error budget. */
export const SloCard = ({ metric, summary, trend }: SloCardProps) => {
  const slo = evaluateSlo(metric, summary);
  const target = THRESHOLDS[metric][0];
  const headingId = `slo-${metric.toLowerCase()}`;

  return (
    <Card variant="stat" asChild>
      <article aria-labelledby={headingId}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h3 id={headingId} className="font-mono text-sm tracking-[0.06em] text-strong">
              {metric}
            </h3>
            <span className="text-sm text-subtle">{METRIC_LABELS[metric]}</span>
          </div>
          <Badge variant={slo.status}>{STATUS_TEXT[slo.status]}</Badge>
        </div>

        <p className="flex items-baseline gap-2">
          <span className="font-serif text-[44px] leading-none tracking-[-0.02em] text-heading">
            {slo.status === 'pending' || summary.p75 === null ? '—' : formatMetric(metric, summary.p75)}
          </span>
          <span className="font-mono text-xs text-faint">p75</span>
        </p>

        <p className="text-sm text-body">
          Target ≤ {formatMetric(metric, target)} · {count(summary.samples)} views in {SLO_WINDOW_DAYS} days
        </p>

        <Sparkline
          values={trend.map((point) => point.p75)}
          threshold={target}
          label={
            trend.length > 1
              ? `Daily p75 ${metric} over the last ${trend.length} days, against the ${formatMetric(metric, target)} target`
              : `Not enough days of ${metric} data for a trend yet`
          }
        />

        {slo.budgetLeft === null ? (
          <p className="font-mono text-xs text-faint">
            Needs {MIN_SAMPLES} views for a verdict ({count(summary.samples)} so far)
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex justify-between font-mono text-xs text-faint">
              <span>Error budget left</span>
              <span className="text-strong">{percent(slo.budgetLeft)}</span>
            </div>
            <Progress
              variant="budget"
              tone={slo.budgetLeft === 0 ? 'danger' : 'default'}
              value={slo.budgetLeft * 100}
              aria-label={`${metric} error budget left`}
            />
            <p className="font-mono text-xs text-faint">{percent(slo.goodShare ?? 0)} of views rated good</p>
          </div>
        )}
      </article>
    </Card>
  );
};
