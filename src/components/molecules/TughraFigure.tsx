import type { TughraDrawing } from '@/lib/tughra';

interface TughraFigureProps {
  drawing: TughraDrawing;
  /** Accessible name and tooltip, e.g. "Tuğrul Sübekci as a tughra". */
  label: string;
  /** Hide it from assistive tech and drop the native tooltip, e.g. inside a link that carries the label. */
  decorative?: boolean;
  className?: string;
}

/** A drawn tughra, in the current text colour, scaled to fit its box. */
export const TughraFigure = ({ drawing, label, decorative = false, className = '' }: TughraFigureProps) => (
  <svg
    viewBox={drawing.viewBox.join(' ')}
    role={decorative ? undefined : 'img'}
    aria-label={decorative ? undefined : label}
    aria-hidden={decorative || undefined}
    preserveAspectRatio="xMidYMid meet"
    className={`block ${className}`.trim()}
    xmlns="http://www.w3.org/2000/svg"
  >
    {!decorative && <title>{label}</title>}
    <g fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="square">
      {drawing.paths.map((p) => (
        <path key={`${p.weight}-${p.fill}`} d={p.d} strokeWidth={p.weight} fill={p.fill ? 'currentColor' : undefined} />
      ))}
    </g>
  </svg>
);
