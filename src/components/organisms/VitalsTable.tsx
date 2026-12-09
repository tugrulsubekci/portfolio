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

/** A cell's fill per rating. Text keeps at least 4.5:1 on each fill, in both themes. */
const RATING_FILL = {
  good: 'bg-brand text-page',
  'needs-improvement': 'bg-caution text-strong dark:text-page',
  poor: 'bg-danger text-page',
} as const;

/**
 * A p75 value in a cell filled by its rating; anything not rated good also says so in words (`stacked`: on its own
 * line), so colour is never the only signal.
 */
export const VitalValue = ({ metric, summary, stacked = false }: { metric: SloMetric; summary: MetricSummary; stacked?: boolean }) => {
  if (summary.samples < MIN_SAMPLES || summary.p75 === null) {
    return (
      <span className="block bg-surface px-2.5 py-1.5 text-center text-faint">
        <span aria-hidden="true">—</span>
        <span className="sr-only">Not enough data</span>
      </span>
    );
  }
  const rating = rate(metric, summary.p75);
  return (
    <span className={`block px-2.5 py-1.5 text-center font-mono text-[13px] ${RATING_FILL[rating]}`}>
      {formatMetric(metric, summary.p75)}
      {rating !== 'good' && (
        <span className={`text-[11px] whitespace-nowrap ${stacked ? 'block' : 'ml-1.5'}`}>{RATING_TEXT[rating]}</span>
      )}
    </span>
  );
};

const views = (n: number) => n.toLocaleString('en-GB');
const head = 'h-auto px-1 py-3 font-mono text-xs font-normal tracking-[0.1em] text-faint uppercase first:pl-0';
const cell = 'px-1 py-1 first:pl-0';

/** p75 LCP / INP / CLS per group (page or device), each value in a cell filled by its rating: a table from md up, a ruled list below. */
export const VitalsTable = ({ caption, rowHeading, rows }: VitalsTableProps) => (
  <>
    <div className="hidden md:block">
      <Table className="text-[15px]">
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow className="border-line-strong hover:bg-transparent">
            <TableHead className={head}>{rowHeading}</TableHead>
            {SLO_METRICS.map((metric) => (
              <TableHead key={metric} className={`${head} text-center`}>
                {metric}
              </TableHead>
            ))}
            <TableHead className={`${head} pl-4 text-right`}>Views</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="[&_tr:last-child]:border-b">
          {rows.map((row) => (
            <TableRow key={row.label} className="border-line hover:bg-transparent">
              <TableHead scope="row" className={`${cell} h-auto pr-4 font-normal text-strong`}>
                {row.label}
              </TableHead>
              {SLO_METRICS.map((metric) => (
                <TableCell key={metric} className={cell}>
                  <VitalValue metric={metric} summary={row.metrics[metric]} />
                </TableCell>
              ))}
              <TableCell className={`${cell} pl-4 text-right font-mono text-[13px] text-body`}>{views(row.views)}</TableCell>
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
