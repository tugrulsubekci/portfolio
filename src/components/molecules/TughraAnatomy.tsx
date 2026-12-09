import { MAHMUD_TUGHRA } from '@/data/mahmudTughra';
import type { TughraPart } from '@/data/tughra';

interface TughraAnatomyProps {
  parts: TughraPart[];
  className?: string;
}

const [x, y, width, height] = MAHMUD_TUGHRA.viewBox;
const R = width * 0.028;

/** Mahmud II's tughra in the current text colour, with its parts numbered to match the parts table. */
export const TughraAnatomy = ({ parts, className = '' }: TughraAnatomyProps) => (
  <svg
    viewBox={`${x} ${y} ${width} ${height}`}
    role="img"
    aria-label="Tughra of Mahmud II with its parts numbered: see the table of parts."
    className={`block h-auto w-full ${className}`.trim()}
    xmlns="http://www.w3.org/2000/svg"
  >
    <g fill="currentColor" transform={MAHMUD_TUGHRA.transform}>
      {MAHMUD_TUGHRA.paths.map((d) => (
        <path key={d.slice(0, 24)} d={d} />
      ))}
    </g>
    <g aria-hidden="true">
      {parts.map(({ n, marker }) =>
        marker ? (
          <g key={n} transform={`translate(${marker.x} ${marker.y})`}>
            {marker.to && (
              <line
                x1={0}
                y1={0}
                x2={marker.to.x - marker.x}
                y2={marker.to.y - marker.y}
                className="stroke-brand"
                strokeWidth={R * 0.16}
                strokeLinecap="round"
              />
            )}
            <circle r={R} className="fill-page stroke-brand" strokeWidth={R * 0.16} />
            <text
              y={R * 0.06}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={R * 1.15}
              className="fill-brand font-mono font-medium"
            >
              {n}
            </text>
          </g>
        ) : null,
      )}
    </g>
  </svg>
);
