import { cn } from '@/lib/utils';

interface DailyBarsProps {
  /** One bar per day, oldest first. */
  days: { day: string; value: number }[];
  /** Describes the chart for screen readers, e.g. "Chats started per day, last 30 days". */
  label: string;
  /** Extra classes; a height (`h-48`) replaces the default `h-20`. */
  className?: string;
}

const WIDTH = 300;
const HEIGHT = 80;
const GAP = 2;

/** A short date for a day's tooltip: "7 Dec". */
const shortDate = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/**
 * A count per day as bars, drawn on the server: no chart library, no client JS. Each bar has a tooltip
 * (`<title>`); the numbers themselves are also given as text next to the chart by its caller.
 */
export const DailyBars = ({ days, label, className = '' }: DailyBarsProps) => {
  const max = Math.max(1, ...days.map((d) => d.value));
  const width = days.length ? (WIDTH - GAP * (days.length - 1)) / days.length : 0;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={cn('block h-20 w-full', className)}
    >
      <line x1={0} x2={WIDTH} y1={HEIGHT - 0.5} y2={HEIGHT - 0.5} className="stroke-line" vectorEffect="non-scaling-stroke" />
      {days.map((d, i) => {
        const height = d.value ? Math.max(2, (d.value / max) * (HEIGHT - 4)) : 0;
        return (
          <rect key={d.day} x={i * (width + GAP)} y={HEIGHT - height} width={width} height={height} className="fill-brand">
            <title>{`${shortDate(d.day)}: ${d.value}`}</title>
          </rect>
        );
      })}
    </svg>
  );
};
