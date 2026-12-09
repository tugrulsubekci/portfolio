import { SLO_METRICS, SLO_WINDOW_DAYS, evaluateSlo, type MetricSummary, type SloMetric } from '@/lib/vitals/slo';

interface StatsSummaryProps {
  overall: Record<SloMetric, MetricSummary>;
  views: number;
}

/** /stats at a glance, beside the title: how many speed targets are met, and how many page views that rests on. */
export const StatsSummary = ({ overall, views }: StatsSummaryProps) => {
  const verdicts = SLO_METRICS.map((metric) => evaluateSlo(metric, overall[metric]).status);
  const judged = verdicts.filter((status) => status !== 'pending').length;
  const met = verdicts.filter((status) => status === 'met').length;
  return (
    <dl className="grid w-full grid-cols-2 border border-strong md:w-auto">
      <div className="flex flex-col gap-1.5 border-r border-line-strong px-5 py-4">
        <dt className="font-mono text-xs text-faint">Targets met</dt>
        <dd className="font-serif text-4xl leading-none text-heading">{judged ? `${met} / ${SLO_METRICS.length}` : '—'}</dd>
      </div>
      <div className="flex flex-col gap-1.5 px-5 py-4">
        <dt className="font-mono text-xs text-faint">Page views, {SLO_WINDOW_DAYS} days</dt>
        <dd className="font-serif text-4xl leading-none text-heading">{views.toLocaleString('en-GB')}</dd>
      </div>
    </dl>
  );
};
