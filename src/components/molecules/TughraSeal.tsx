import { drawTughraForName } from '@/lib/tughra';
import { TughraFigure } from './TughraFigure';

/*
 * The site's seal: "Tuğrul Sübekci" drawn by the tughra maker on /tughra with its default settings
 * (modern spelling, full name in one row, heptagon-finial tuğs, eagle-wing arms, the motto bengü).
 * Drawn once when the module loads; pages are static, so it ships as plain SVG.
 */
const SEAL = drawTughraForName('Tuğrul Sübekci');

interface TughraSealProps {
  /** Accessible name, also shown as the native tooltip. */
  label?: string;
  /** Hidden from assistive tech, without the native tooltip: for use inside a labelled link. */
  decorative?: boolean;
  className?: string;
}

/** Tughra seal: "Tuğrul Sübekci" in Orkhon runes, drawn in the current text colour. Size it with a height class (default `h-12`). */
export const TughraSeal = ({ label = 'Tuğrul Sübekci', decorative = false, className = 'h-12' }: TughraSealProps) => (
  <TughraFigure drawing={SEAL} label={label} decorative={decorative} className={`w-auto ${className}`} />
);
