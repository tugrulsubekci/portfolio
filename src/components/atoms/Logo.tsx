import { useId } from 'react';
import {
  EYE,
  GRID,
  RUNE,
  SMALL,
  TILE,
  headPath,
  runeTransform,
  tearPoints,
  tileTransform,
  type LogoDetail,
  type LogoVariant,
} from '@/lib/logo';
import { cn } from '@/lib/utils';

interface LogoProps {
  /** `mark`: the falcon on the page colour (header). `tile`: the falcon reversed out of a turquoise square (icons). */
  variant?: LogoVariant;
  /** `small` keeps only the eye and tear, for sizes under 24 px. */
  detail?: LogoDetail;
  /** Accessible name. Leave out when the logo sits next to the name it stands for. */
  title?: string;
  className?: string;
}

/**
 * The site logo: a falcon's head whose face marking is the Orkhon rune 𐱃 (the T of Tuğrul).
 * Drawn from `src/lib/logo`, the same geometry as the favicon and app icons.
 */
export const Logo = ({ variant = 'mark', detail = 'full', title, className = 'size-8' }: LogoProps) => {
  const id = useId();
  const mask = `${id}-mask`;
  const clip = `${id}-clip`;
  const eyeRadius = detail === 'small' ? SMALL.eyeRadius : EYE.radius;

  const head = (
    <>
      <rect width={GRID} height={GRID * 2} mask={`url(#${mask})`} className={variant === 'tile' ? 'fill-page' : 'fill-logo'} />
      <circle cx={EYE.centre.x} cy={EYE.centre.y} r={eyeRadius} className="fill-logo-eye" />
    </>
  );

  return (
    <svg
      viewBox={`0 0 ${GRID} ${GRID}`}
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
    >
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={GRID} height={GRID * 2}>
          <path d={headPath(variant === 'tile' ? TILE.baseY : undefined)} fill="#fff" />
          {detail === 'small' ? (
            <g fill="#000">
              <polygon points={tearPoints()} />
              <circle cx={EYE.centre.x} cy={EYE.centre.y} r={SMALL.eyeRadius} />
            </g>
          ) : (
            <>
              <g transform={runeTransform()} fill="none" stroke="#000" strokeWidth={RUNE.weight} strokeLinecap="round" strokeLinejoin="round">
                {RUNE.skeleton.strokes.map((d, i, all) => (
                  <path key={d} d={d} fill={i === all.length - 1 ? '#000' : 'none'} />
                ))}
              </g>
              <circle cx={EYE.centre.x} cy={EYE.centre.y} r={EYE.radius} fill="#000" />
            </>
          )}
        </mask>
        {variant === 'tile' && (
          <clipPath id={clip}>
            <rect width={GRID} height={GRID} rx={TILE.radius} />
          </clipPath>
        )}
      </defs>

      {variant === 'mark' ? (
        head
      ) : (
        <g clipPath={`url(#${clip})`}>
          <rect width={GRID} height={GRID} className="fill-logo" />
          <g transform={tileTransform()}>{head}</g>
        </g>
      )}
    </svg>
  );
};
