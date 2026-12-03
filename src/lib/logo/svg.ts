import {
  EYE,
  GRID,
  LOGO_COLORS,
  RUNE,
  SMALL,
  TILE,
  headPath,
  runeTransform,
  tearPoints,
  tileTransform,
} from './geometry';

export type LogoVariant = 'mark' | 'tile';
export type LogoDetail = 'full' | 'small';

export interface LogoSvgOptions {
  variant?: LogoVariant;
  /** `small` for icons drawn under 24 px. */
  detail?: LogoDetail;
  /** Square corners, for platforms that apply their own mask (apple-touch, maskable). */
  square?: boolean;
  /** Recolour for `prefers-color-scheme: dark` (favicons follow the OS theme). */
  adaptive?: boolean;
  colors?: { mark: string; eye: string; paper: string };
  title?: string;
}

/** The face marking (rune or small tear), cut out of the head with a mask. */
const cutouts = (detail: LogoDetail) =>
  detail === 'small'
    ? `<polygon points="${tearPoints()}"/><circle cx="${EYE.centre.x}" cy="${EYE.centre.y}" r="${SMALL.eyeRadius}"/>`
    : `<g transform="${runeTransform()}" fill="none" stroke="#000" stroke-width="${RUNE.weight}" stroke-linecap="round" stroke-linejoin="round">` +
      RUNE.skeleton.strokes.map((d, i, all) => `<path d="${d}"${i === all.length - 1 ? ' fill="#000"' : ''}/>`).join('') +
      `</g><circle cx="${EYE.centre.x}" cy="${EYE.centre.y}" r="${EYE.radius}"/>`;

const eye = (detail: LogoDetail) =>
  `<circle class="e" cx="${EYE.centre.x}" cy="${EYE.centre.y}" r="${detail === 'small' ? SMALL.eyeRadius : EYE.radius}"/>`;

/** A standalone SVG file of the logo. */
export function toLogoSvg({
  variant = 'mark',
  detail = 'full',
  square = false,
  adaptive = false,
  colors = LOGO_COLORS.light,
  title,
}: LogoSvgOptions = {}): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const dark = LOGO_COLORS.dark;
  // Mark: the head is the mark colour on a transparent ground. Tile: the head is paper on a mark-coloured square.
  const style =
    variant === 'mark'
      ? `.h{fill:${colors.mark}}.e{fill:${colors.eye}}` +
        (adaptive ? `@media (prefers-color-scheme:dark){.h{fill:${dark.mark}}.e{fill:${dark.eye}}}` : '')
      : `.t{fill:${colors.mark}}.h{fill:${colors.paper}}.e{fill:${colors.eye}}` +
        (adaptive ? `@media (prefers-color-scheme:dark){.t{fill:${dark.mark}}.h{fill:${dark.paper}}.e{fill:${dark.eye}}}` : '');

  const mask =
    `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${GRID}" height="${GRID * 2}">` +
    `<path d="${headPath(variant === 'tile' ? TILE.baseY : undefined)}" fill="#fff"/>` +
    `<g fill="#000">${cutouts(detail)}</g></mask>`;

  const head = `<rect class="h" width="${GRID}" height="${GRID * 2}" mask="url(#m)"/>${eye(detail)}`;

  const body =
    variant === 'mark'
      ? head
      : (square ? '' : `<clipPath id="c"><rect width="${GRID}" height="${GRID}" rx="${TILE.radius}"/></clipPath>`) +
        `<g${square ? '' : ' clip-path="url(#c)"'}><rect class="t" width="${GRID}" height="${GRID}"/>` +
        `<g transform="${tileTransform()}">${head}</g></g>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRID} ${GRID}"${title ? ' role="img"' : ''}>` +
    (title ? `<title>${esc(title)}</title>` : '') +
    `<style>${style}</style><defs>${mask}</defs>${body}</svg>`
  );
}

/** The SVG as a data URI, for <img> in generated images. */
export const toLogoDataUri = (options?: LogoSvgOptions) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(toLogoSvg(options))}`;
