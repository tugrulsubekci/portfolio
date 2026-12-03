import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { rate } from '@/lib/vitals/metrics';
import { MIN_SAMPLES, SLO_METRICS, formatMetric, type MetricSummary, type SloMetric } from '@/lib/vitals/slo';

export interface VitalsTableRow {
  label: string;
  views: number;
  metrics: Record<SloMetric, MetricSummary>;
}

interface VitalsTableProps {
  /** What the rows are, for screen readers, e.g. "p75 by page, last 28 days". */
  caption: string;
  /** Header of the first column, e.g. "Page". */
  rowHeading: string;
  rows: VitalsTableRow[];
}

const RATING_TEXT = { 'needs-improvement': 'needs work', poor: 'poor' } as const;

/** A p75 value; anything not rated good is marked in words as well as colour (`stacked`: on its own line). */
const VitalValue = ({ metric, summary, stacked = false }: { metric: SloMetric; summary: MetricSummary; stacked?: boolean }) => {
  if (summary.samples < MIN_SAMPLES || summary.p75 === null) {
    return (
      <span className="text-faint">
        <span aria-hidden="true">—</span>
        <span className="sr-only">Not enough data</span>
      </span>
    );
  }
  const rating = rate(metric, summary.p75);
  return (
    <span className={rating === 'good' ? 'text-strong' : 'text-danger'}>
      {formatMetric(metric, summary.p75)}
      {rating !== 'good' && (
        <span className={`font-mono text-[11px] whitespace-nowrap ${stacked ? 'block' : 'ml-1.5'}`}>
          {RATING_TEXT[rating]}
        </span>
      )}
    </span>
  );
};

const views = (n: number) => n.toLocaleString('en-GB');
const head = 'h-auto px-4 py-3.5 font-mono text-xs font-normal tracking-[0.1em] text-faint uppercase first:pl-0';
const cell = 'px-4 py-3.5 first:pl-0';

/** p75 LCP / INP / CLS per group (page or device): a table from md up, a ruled list below. */
export const VitalsTable = ({ caption, rowHeading, rows }: VitalsTableProps) => (
  <>
    <div className="hidden md:block">
      <Table className="text-[15px]">
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow className="border-line-strong hover:bg-transparent">
            <TableHead className={head}>{rowHeading}</TableHead>
            {SLO_METRICS.map((metric) => (
              <TableHead key={metric} className={head}>
                {metric}
              </TableHead>
            ))}
            <TableHead className={`${head} text-right`}>Views</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="[&_tr:last-child]:border-b">
          {rows.map((row) => (
            <TableRow key={row.label} className="border-line hover:bg-transparent">
              <TableHead scope="row" className={`${cell} h-auto font-normal text-strong`}>
                {row.label}
              </TableHead>
              {SLO_METRICS.map((metric) => (
                <TableCell key={metric} className={cell}>
                  <VitalValue metric={metric} summary={row.metrics[metric]} />
                </TableCell>
              ))}
              <TableCell className={`${cell} text-right font-mono text-[13px] text-body`}>{views(row.views)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>

    <ul aria-label={caption} className="border-b border-line md:hidden">
      {rows.map((row) => (
        <Card key={row.label} variant="ruled" asChild>
          <li className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-strong">{row.label}</span>
              <span className="font-mono text-xs text-faint">{views(row.views)} views</span>
            </div>
            <dl className="grid grid-cols-3 gap-3 text-[15px]">
              {SLO_METRICS.map((metric) => (
                <div key={metric} className="flex flex-col gap-1">
                  <dt className="font-mono text-xs tracking-[0.1em] text-faint">{metric}</dt>
                  <dd>
                    <VitalValue metric={metric} summary={row.metrics[metric]} stacked />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        </Card>
      ))}
    </ul>
  </>
);
