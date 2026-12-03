import { sparkline } from '@/lib/vitals/sparkline';

interface SparklineProps {
  values: number[];
  /** Drawn as a dashed line; kept in range so the series reads against it. */
  threshold: number;
  /** Describes the chart for screen readers, e.g. "Daily p75 LCP, last 30 days". */
  label: string;
  className?: string;
}

const WIDTH = 240;
const HEIGHT = 40;

/** Server-rendered trend line with a threshold. No chart library and no client JS. */
export const Sparkline = ({ values, threshold, label, className = '' }: SparklineProps) => {
  const { line, thresholdY } = sparkline(values, threshold, WIDTH, HEIGHT);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={`block h-10 w-full ${className}`.trim()}
    >
      <line
        x1={0}
        x2={WIDTH}
        y1={thresholdY}
        y2={thresholdY}
        className="stroke-line-strong"
        strokeDasharray="3 3"
        vectorEffect="non-scaling-stroke"
      />
      {line && (
        <path
          d={line}
          fill="none"
          className="stroke-brand"
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
};
