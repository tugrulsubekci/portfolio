import type { TughraDrawing } from './draw';

/** A standalone SVG file for a drawing, in one colour (the current text colour by default). */
export function toSvg(drawing: TughraDrawing, { color = 'currentColor', title }: { color?: string; title?: string } = {}): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const paths = drawing.paths
    .map((p) => `<path d="${p.d}" stroke-width="${p.weight}"${p.fill ? ` fill="${esc(color)}"` : ''}/>`)
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${drawing.viewBox.join(' ')}"${title ? ' role="img"' : ''}>` +
    (title ? `<title>${esc(title)}</title>` : '') +
    `<g fill="none" stroke="${esc(color)}" stroke-linejoin="round" stroke-linecap="square">${paths}</g></svg>`
  );
}
