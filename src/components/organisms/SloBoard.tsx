import { DayStrip, STATUS_TEXT } from '@/components/molecules/DayStrip';
import { Badge } from '@/components/ui/badge';
import { dayCells, type DayStatus } from '@/lib/vitals/days';
import { THRESHOLDS } from '@/lib/vitals/metrics';
import type { TrendPoint } from '@/lib/vitals/queries';
import { METRIC_LABELS, SLO_METRICS, evaluateSlo, formatMetric, type MetricSummary, type SloMetric } from '@/lib/vitals/slo';

interface SloBoardProps {
  overall: Record<SloMetric, MetricSummary>;
  trend: Record<SloMetric, TrendPoint[]>;
  /** The day the strips end before (tests and stories pin it). */
  now?: Date;
}

const SLO_TEXT = { met: 'Met', missed: 'Missed', pending: 'Collecting' } as const;
const percent = (n: number) => `${Math.round(n * 100)}%`;
const shortDay = (day: string | undefined) =>
  day ? new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';

const KEY: { status: DayStatus; swatch: string }[] = [
  { status: 'good', swatch: 'bg-brand' },
  { status: 'needs-improvement', swatch: 'bg-caution' },
  { status: 'poor', swatch: 'bg-danger' },
  { status: 'too-few', swatch: 'h-1 self-end bg-line-strong' },
];

/**
 * /stats' objectives as a status board: one row per Core Web Vital, with a strip of the window's days (each rated by
 * its p75), then the window's p75 against its target, the SLO verdict and the error budget left.
 */
export const SloBoard = ({ overall, trend, now = new Date() }: SloBoardProps) => {
  const rows = SLO_METRICS.map((metric) => ({ metric, cells: dayCells(metric, trend[metric], now), slo: evaluateSlo(metric, overall[metric]) }));
  const days = rows[0].cells;
  return (
    <div className="flex flex-col">
      <ul aria-label="Key" className="flex flex-wrap gap-x-5 gap-y-2 border-b border-strong pb-3.5 font-mono text-xs text-body">
        {KEY.map(({ status, swatch }) => (
          <li key={status} className="flex items-center gap-2">
            <span aria-hidden="true" className="flex size-3">
              <span className={`w-full ${swatch} ${status === 'too-few' ? '' : 'h-full'}`} />
            </span>
            {STATUS_TEXT[status]}
          </li>
        ))}
      </ul>
      {rows.map(({ metric, cells, slo }) => {
        const summary = overall[metric];
        return (
          <section
            key={metric}
            aria-labelledby={`slo-${metric.toLowerCase()}`}
            className="grid gap-4 border-b border-line py-5 md:grid-cols-[12rem_minmax(0,1fr)_12rem] md:items-center md:gap-6"
          >
            <div className="flex items-start justify-between gap-3 md:flex-col md:justify-start md:gap-1">
              <h3 id={`slo-${metric.toLowerCase()}`} className="flex flex-col gap-1">
                <span className="font-mono text-sm tracking-[0.06em] text-strong">{metric}</span>
                <span className="text-sm text-body">{METRIC_LABELS[metric]}</span>
              </h3>
              <Badge variant={slo.status} className="md:hidden">
                {SLO_TEXT[slo.status]}
              </Badge>
            </div>
            <DayStrip metric={metric} cells={cells} />
            <div className="flex items-baseline justify-between gap-3 md:flex-col md:items-end md:gap-1.5">
              <p className="flex items-baseline gap-2">
                <span className="font-serif text-[32px] leading-none tracking-[-0.02em] text-heading">
                  {slo.status === 'pending' || summary.p75 === null ? '—' : formatMetric(metric, summary.p75)}
                </span>
                <span className="font-mono text-xs text-faint">p75</span>
                <Badge variant={slo.status} className="hidden md:inline-flex">
                  {SLO_TEXT[slo.status]}
                </Badge>
              </p>
              <p className="font-mono text-xs text-body">
                target {formatMetric(metric, THRESHOLDS[metric][0])}
                {slo.budgetLeft !== null && ` · budget ${percent(slo.budgetLeft)}`}
              </p>
            </div>
          </section>
        );
      })}
      <div className="flex justify-between pt-2 font-mono text-xs text-faint md:mr-[13.5rem] md:ml-[13.5rem]">
        <span>{shortDay(days[0]?.day)}</span>
        <span>{shortDay(days.at(-1)?.day)}</span>
      </div>
    </div>
  );
};
