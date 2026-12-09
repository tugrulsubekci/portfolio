import { RUNE_HEIGHT, type RuneSkeleton as Skeleton } from '@/lib/tughra';

interface RuneSkeletonProps {
  rune: Skeleton;
  /** Stroke weight in rune units. */
  weight?: number;
  className?: string;
}

/** One rune drawn from its skeleton, in the current text colour. Decorative: label the surrounding text instead. */
export const RuneSkeleton = ({ rune, weight = 0.7, className = 'h-16' }: RuneSkeletonProps) => {
  const pad = weight;
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${rune.width + 2 * pad} ${RUNE_HEIGHT + 2 * pad}`}
      aria-hidden="true"
      className={`w-auto overflow-visible ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <g fill="none" stroke="currentColor" strokeWidth={weight} strokeLinejoin="round" strokeLinecap="square">
        {rune.strokes.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
};
