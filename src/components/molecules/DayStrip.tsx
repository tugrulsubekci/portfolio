import { countStatuses, type DayCell, type DayStatus } from '@/lib/vitals/days';
import { formatMetric, type SloMetric } from '@/lib/vitals/slo';

interface DayStripProps {
  metric: SloMetric;
  /** One cell per day, oldest first (`dayCells`). */
  cells: DayCell[];
  className?: string;
}

const WIDTH = 280;
const HEIGHT = 36;
const GAP = 3;

/** Fill per status; days with too few views are also drawn shorter, so they read apart without colour. */
const FILL: Record<DayStatus, string> = {
  good: 'fill-brand',
  'needs-improvement': 'fill-caution',
  poor: 'fill-danger',
  'too-few': 'fill-line-strong',
};

export const STATUS_TEXT: Record<DayStatus, string> = {
  good: 'Good',
  'needs-improvement': 'Needs work',
  poor: 'Poor',
  'too-few': 'Too few views',
};

/** "7 Dec" from "2026-12-07". */
const shortDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** The strip's summary for screen readers: "LCP over 28 days: 20 good, 2 needed work, 0 poor, 6 with too few views". */
export const stripLabel = (metric: SloMetric, cells: DayCell[]) => {
  const counts = countStatuses(cells);
  return `${metric} over ${cells.length} days: ${counts.good} good, ${counts['needs-improvement']} needed work, ${counts.poor} poor, ${counts['too-few']} with too few views`;
};

/** A day-by-day strip for one Core Web Vital: each day's p75, rated. Drawn on the server; each cell has a tooltip. */
export const DayStrip = ({ metric, cells, className = '' }: DayStripProps) => {
  const width = cells.length ? (WIDTH - GAP * (cells.length - 1)) / cells.length : 0;
  return (
    <svg
      role="img"
      aria-label={stripLabel(metric, cells)}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={`block h-9 w-full ${className}`.trim()}
    >
      {cells.map((cell, i) => {
        const height = cell.status === 'too-few' ? HEIGHT / 3 : HEIGHT;
        return (
          <rect key={cell.day} x={i * (width + GAP)} y={HEIGHT - height} width={width} height={height} className={FILL[cell.status]}>
            <title>
              {`${shortDay(cell.day)}: ${STATUS_TEXT[cell.status]}${cell.p75 === null ? '' : `, p75 ${formatMetric(metric, cell.p75)}`} (${cell.samples} views)`}
            </title>
          </rect>
        );
      })}
    </svg>
  );
};
