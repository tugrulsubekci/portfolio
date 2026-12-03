/**
 * Tiny helpers for the SVG path data the rune skeletons are written in.
 * Only absolute `M`, `L` and `Q` commands are used, with plain numbers.
 */

export type Point = readonly [x: number, y: number];

export type PathCommand =
  | { type: 'M' | 'L'; to: Point }
  | { type: 'Q'; control: Point; to: Point };

const COMMAND = /([MLQ])([^MLQ]*)/g;

/** Parse M/L/Q path data. Throws on anything else, so a typo in the rune data fails loudly. */
export function parsePath(d: string): PathCommand[] {
  if (/[^MLQ0-9.\s-]/.test(d)) throw new Error(`Unsupported path data: ${d}`);
  const commands: PathCommand[] = [];
  for (const [, type, args] of d.matchAll(COMMAND)) {
    const n = args.trim().split(/\s+/).map(Number);
    const expected = type === 'Q' ? 4 : 2;
    if (n.length !== expected || n.some(Number.isNaN)) throw new Error(`Bad ${type} arguments in: ${d}`);
    commands.push(type === 'Q' ? { type, control: [n[0], n[1]], to: [n[2], n[3]] } : { type: type as 'M' | 'L', to: [n[0], n[1]] });
  }
  if (commands[0]?.type !== 'M') throw new Error(`Path must start with M: ${d}`);
  return commands;
}

const round = (n: number, digits: number) => {
  const f = 10 ** digits;
  return String(Math.round(n * f) / f);
};

/** Write commands back as compact path data. */
export function formatPath(commands: readonly PathCommand[], digits = 2): string {
  const p = ([x, y]: Point) => `${round(x, digits)} ${round(y, digits)}`;
  return commands.map((c) => (c.type === 'Q' ? `Q${p(c.control)} ${p(c.to)}` : `${c.type}${p(c.to)}`)).join('');
}

/** Move every point of the path (control points too) through `fn`. */
export function mapPath(d: string, fn: (p: Point) => Point, digits = 2): string {
  return formatPath(
    parsePath(d).map((c) => (c.type === 'Q' ? { ...c, control: fn(c.control), to: fn(c.to) } : { ...c, to: fn(c.to) })),
    digits,
  );
}
