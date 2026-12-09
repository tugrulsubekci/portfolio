import type { LetterId } from '@/lib/orkhon';
import { mapPath, parsePath, type Point } from './path';
import { RUNE_HEIGHT, RUNES, type RuneSkeleton, SEPARATOR } from './runes';

/** Drawing units per rune unit: a rune is 80 units tall. */
const U = 10;
const GAP = 0.9 * U; // between runes
const ROW_GAP = 2.6 * U; // between stacked rows
const SURNAME_SHAFT = 0.72; // later words' shafts, relative to the first word's
const ARM_LENGTH = 160;
const ARM_RISE = 10;
const BEYZE_RADIUS = 112;
const BEYZE_CENTRE_Y = -24;

export const TUG_STYLES = ['pennant', 'swallowtail', 'streamer', 'horsetail', 'stepped', 'finial'] as const;
export const ARM_STYLES = ['arrows', 'stars', 'sword', 'bow', 'kayi', 'sun', 'spear', 'wing', 'otuken', 'sky', 'bars'] as const;
export type TugStyle = (typeof TUG_STYLES)[number];
export type ArmStyle = (typeof ARM_STYLES)[number];

export interface TughraOptions {
  /** `row`: the whole name on one line, every word with its own shafts. `stacked`: later words on a second line. */
  layout: 'row' | 'stacked';
  tug: TugStyle;
  arms: ArmStyle;
  /** Height of the first word's shafts above the runes, in drawing units (a rune is 80). */
  shaftHeight: number;
  /** Stroke weight in drawing units. */
  weight: number;
  /** Lean of the shafts in degrees; positive leans right. */
  tilt: number;
  /** The motto in the loop, in reading order. Empty for none. */
  motto: readonly LetterId[];
  /** A mahlas (second name or epithet) in small runes at the upper right: words of letters in reading order. */
  mahlas: readonly (readonly LetterId[])[];
}

export const DEFAULT_OPTIONS: TughraOptions = {
  layout: 'row',
  tug: 'finial',
  arms: 'wing',
  shaftHeight: 277,
  weight: 7,
  tilt: 0,
  motto: ['B2', 'A', 'NG', 'G2', 'OE'],
  mahlas: [],
};

/** 𐰋𐰀𐰭𐰏𐰇 bengü, "eternal", as on the Orkhon bengü taş; the historical spelling drops the a. */
export const MOTTO_BENGU = { modern: ['B2', 'A', 'NG', 'G2', 'OE'], historical: ['B2', 'NG', 'G2', 'OE'] } as const satisfies Record<
  string,
  readonly LetterId[]
>;

/** One merged path per stroke weight; `fill` paths are solid shapes outlined at that weight. */
export interface TughraPath {
  d: string;
  weight: number;
  fill: boolean;
}

export interface TughraDrawing {
  viewBox: readonly [x: number, y: number, width: number, height: number];
  paths: TughraPath[];
  /** Where each shaft stands (x at its foot) and how high it reaches, in drawing units. */
  shafts: readonly { x: number; top: number }[];
}

/**
 * Where a shaft may grow from a rune: the top of a vertical stroke, in rune units.
 * `carry` lists strokes that ride up to the top of the shaft (𐱃's arrowhead).
 */
interface Stem {
  x: number;
  y: number;
  carry?: readonly number[];
}

const STEMS: Partial<Record<LetterId, Stem>> = {
  A: { x: 2.4, y: 0 },
  I: { x: 0.4, y: 0 },
  O: { x: 0.35, y: 0 },
  OE: { x: 0.4, y: 0 },
  B1: { x: 2.05, y: 0 },
  Y1: { x: 0.45, y: 0.1 },
  L1: { x: 2.55, y: 0 },
  N2: { x: 2.65, y: 0 },
  R1: { x: 3.25, y: 0 },
  S2: { x: 0.5, y: 0 },
  T1: { x: 2.25, y: 0.5, carry: [0] },
  T2: { x: 0.35, y: 0 },
  AQ: { x: 3.25, y: 0 },
  IQ: { x: 3.3, y: 0 },
  OQ: { x: 2.35, y: 0 },
  EK: { x: 2.8, y: 1.8 },
  C: { x: 1.9, y: 0 },
  P: { x: 2.5, y: 0.2 },
  Z: { x: 2.55, y: 0 },
  NG: { x: 2.5, y: 0 },
  NC: { x: 0.35, y: 0 },
  LT: { x: 0.35, y: 0.1 },
};

/** Collects strokes by weight and keeps a bounding box of every point drawn. */
class Pen {
  private groups = new Map<string, TughraPath>();
  private box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity, pad: 0 };

  private add(d: string, weight: number, fill: boolean, points: readonly Point[]) {
    const key = `${weight}|${fill}`;
    const g = this.groups.get(key) ?? { d: '', weight, fill };
    g.d += d;
    this.groups.set(key, g);
    for (const [x, y] of points) {
      this.box.x0 = Math.min(this.box.x0, x);
      this.box.y0 = Math.min(this.box.y0, y);
      this.box.x1 = Math.max(this.box.x1, x);
      this.box.y1 = Math.max(this.box.y1, y);
    }
    this.box.pad = Math.max(this.box.pad, weight);
  }

  line(points: readonly Point[], weight: number) {
    this.add(points.map((p, i) => `${i ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`).join(''), weight, false, points);
  }

  closed(points: readonly Point[], weight: number, fill = false) {
    this.add(points.map((p, i) => `${i ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`).join('') + 'Z', weight, fill, points);
  }

  /** Path data already in drawing units (M/L/Q), e.g. a placed rune stroke. */
  path(d: string, weight: number) {
    this.add(d, weight, false, parsePath(d).flatMap((c) => (c.type === 'Q' ? [c.control, c.to] : [c.to])));
  }

  drawing(shafts: TughraDrawing['shafts'] = []): TughraDrawing {
    const { x0, y0, x1, y1, pad } = this.box;
    if (!Number.isFinite(x0)) return { viewBox: [0, 0, 0, 0], paths: [], shafts };
    const p = pad + 2;
    return {
      viewBox: [Math.floor(x0 - p), Math.floor(y0 - p), Math.ceil(x1 - x0 + 2 * p), Math.ceil(y1 - y0 + 2 * p)],
      paths: [...this.groups.values()],
      shafts,
    };
  }
}

const r = (n: number) => String(Math.round(n * 10) / 10);

/** Points along a rune's strokes (curves sampled), in rune units. */
function samplePoints(rune: RuneSkeleton): Point[] {
  const out: Point[] = [];
  for (const d of rune.strokes) {
    let at: Point = [0, 0];
    for (const c of parsePath(d)) {
      if (c.type === 'Q') {
        for (let t = 0.1; t <= 1.0001; t += 0.1) {
          const u = 1 - t;
          out.push([u * u * at[0] + 2 * u * t * c.control[0] + t * t * c.to[0], u * u * at[1] + 2 * u * t * c.control[1] + t * t * c.to[1]]);
        }
      } else if (c.type === 'L') {
        for (let t = 0.1; t <= 1.0001; t += 0.1) out.push([at[0] + (c.to[0] - at[0]) * t, at[1] + (c.to[1] - at[1]) * t]);
      } else out.push(c.to);
      at = c.to;
    }
  }
  return out;
}

/** Where the arms attach to the first rune of the name: its rightmost stroke point low on the line, and its foot. */
function armAnchors(rune: RuneSkeleton): { side: Point; foot: Point } {
  const pts = samplePoints(rune);
  const pick = (ok: (p: Point) => boolean, score: (p: Point) => number) =>
    pts.filter(ok).reduce<Point | undefined>((best, p) => (!best || score(p) > score(best) ? p : best), undefined);
  const side = pick(([, y]) => y >= 3.5 && y <= 7.5, ([x, y]) => x - Math.abs(y - 5.5) * 0.01) ?? [rune.width, 5.5];
  const foot = pick(([, y]) => y >= 6.5, ([x, y]) => y * 10 + x) ?? [rune.width / 2, RUNE_HEIGHT];
  return { side, foot };
}

interface Placed {
  id: LetterId | 'SEP';
  x: number;
  y: number;
}

interface Shaft {
  x: number;
  topX: number;
  top: number;
  /** Horizontal shift per unit of height (the tilt). */
  tan: number;
  carries: boolean;
  /** Index among the shafts of its word group (first word, or later words). */
  index: number;
}

const runeOf = (id: Placed['id']) => (id === 'SEP' ? SEPARATOR : RUNES[id]);

/** Lay ids out left to right from x0 on line y0; returns the right edge. */
function placeRow(ids: readonly Placed['id'][], x0: number, y0: number, out: Placed[]): number {
  let x = x0;
  ids.forEach((id, i) => {
    out.push({ id, x, y: y0 });
    x += runeOf(id).width * U + (i < ids.length - 1 ? GAP : 0);
  });
  return x;
}

const rowWidth = (ids: readonly Placed['id'][]) => ids.reduce((w, id, i) => w + runeOf(id).width * U + (i ? GAP : 0), 0);

/** Drawn left to right: reading order reversed, words split by the separator. */
const drawnOrder = (words: readonly (readonly LetterId[])[]): Placed['id'][] =>
  [...words]
    .reverse()
    .flatMap((w, i) => (i ? ['SEP' as const, ...[...w].reverse()] : [...w].reverse()));

export const MIN_SHAFT_GAP = 6 * U; // closer shafts crowd each other and their tuğs collide

const stemX = (p: Placed) => p.x + STEMS[p.id as LetterId]!.x * U;

/**
 * Up to three runes that can carry shafts, spread out: the first, the last, and the one nearest the
 * middle, skipping any that would stand closer than MIN_SHAFT_GAP to another shaft, including the
 * shafts other words already have (`taken`, their x positions).
 */
function chooseShafts(runes: Placed[], taken: readonly number[] = []): Placed[] {
  const clear = (p: Placed) => taken.every((x) => Math.abs(stemX(p) - x) >= MIN_SHAFT_GAP);
  const able = runes.filter((p) => p.id !== 'SEP' && STEMS[p.id] && clear(p));
  if (able.length === 0) return [];
  const first = able[0];
  const last = able[able.length - 1];
  const chosen = [first];
  if (last !== first && stemX(last) - stemX(first) >= MIN_SHAFT_GAP) chosen.push(last);
  if (chosen.length === 2) {
    const mid = (stemX(first) + stemX(last)) / 2;
    const middle = able
      .slice(1, -1)
      .filter((p) => stemX(p) - stemX(first) >= MIN_SHAFT_GAP && stemX(last) - stemX(p) >= MIN_SHAFT_GAP)
      .sort((a, b) => Math.abs(stemX(a) - mid) - Math.abs(stemX(b) - mid))[0];
    if (middle) chosen.splice(1, 0, middle);
  }
  return chosen;
}

/** Regular heptagon whose rightmost vertex sits at (rx, cy). */
const heptagon = (rx: number, cy: number, R: number): Point[] =>
  Array.from({ length: 7 }, (_, k) => [rx - R + R * Math.cos((2 * Math.PI * k) / 7), cy + R * Math.sin((2 * Math.PI * k) / 7)]);

/** A line parallel to the heptagon's three left edges, d outside it: the doubled edges of the beyze. */
const heptagonEcho = (rx: number, cy: number, R: number, d: number): Point[] => {
  const R2 = R + d / Math.cos(Math.PI / 7);
  return [2, 3, 4, 5].map((k) => [rx - R + R2 * Math.cos((2 * Math.PI * k) / 7), cy + R2 * Math.sin((2 * Math.PI * k) / 7)]);
};

function drawTug(pen: Pen, style: TugStyle, s: Shaft, sw: number) {
  const at = (y: number) => s.topX - s.tan * (y - s.top);
  const t = s.top + 18 + s.index * 26;
  const x = at(t);
  const solid = sw * 0.6;
  if (style === 'pennant') pen.closed([[x, t], [x + 62, t + 24], [at(t + 52), t + 52]], solid, true);
  if (style === 'swallowtail') pen.closed([[x, t], [x + 66, t + 4], [x + 42, t + 24], [x + 66, t + 46], [at(t + 50), t + 50]], solid, true);
  if (style === 'streamer') pen.closed([[x, t], [x + 112, t + 16], [at(t + 24), t + 24]], solid, true);
  if (style === 'stepped') {
    for (let k = 0; k < 3; k++) {
      const y = t + k * 34, w = 52 - k * 12, h = 26 - k * 4;
      pen.closed([[at(y), y], [at(y) + w, y + h / 2], [at(y + h), y + h]], solid, true);
    }
  }
  if (style === 'horsetail') {
    // A collar with hair falling from it, under a spearhead finial.
    const c = s.top + 30 + s.index * 18, cx = at(c);
    pen.line([[cx - 10, c], [cx + 10, c]], sw);
    for (let k = 0; k < 6; k++) pen.line([[cx + (k - 2.5) * 3, c + 2], [cx - 34 + k * 14, c + 120 - Math.abs(k - 2.5) * 10]], sw * 0.55);
    if (!s.carries) pen.closed([[s.topX, s.top - 30], [s.topX + 9, s.top - 10], [s.topX, s.top], [s.topX - 9, s.top - 10]], 0, true);
  }
  if (style === 'finial') {
    // A small heptagon crowning the shaft, over a short pennant.
    pen.closed([[x, t + 8], [x + 44, t + 22], [at(t + 36), t + 36]], solid, true);
    if (!s.carries) pen.closed(heptagon(s.topX + 13, s.top - 13, 13), sw);
  }
}

// Yedigen: the seven stars of the Big Dipper (approximate positions).
const DIPPER: Point[] = [[0, 1], [0.1, 0], [1.2, -0.2], [1.3, 0.7], [2.3, 0.9], [3.2, 1.0], [4.2, 0.6]];

/** The arms reach right from the name's first rune: `a` is its side anchor, `b` its foot. */
function drawArms(pen: Pen, style: ArmStyle, [xa, ya]: Point, [xb, yb]: Point, sw: number) {
  const len = ARM_LENGTH, rise = ARM_RISE;
  if (style === 'bars') {
    const bar = (x0: number, y0: number, L: number) => {
      const x1 = x0 + L - 34, y1 = y0 - (rise * (L - 34)) / L;
      pen.line([[x0, y0], [x1, y1]], sw);
      pen.closed([[x1, y1 - sw / 2], [x0 + L, y0 - rise], [x1, y1 + sw / 2]], 0, true);
    };
    bar(xa, ya, len);
    bar(xb, yb, len * 0.86);
  }
  if (style === 'sword') {
    // Kılıç and hançer: grip, cross guard, then a straight blade tapering to a point.
    const blade = (x0: number, y0: number, L: number, w: number) => {
      const g = x0 + 20, dy = (d: number) => (-rise * d) / L;
      pen.line([[x0, y0], [g, y0 + dy(20)]], sw);
      pen.line([[g, y0 + dy(20) - 15], [g, y0 + dy(20) + 15]], sw);
      pen.closed([[g, y0 + dy(20) - w], [x0 + L - 26, y0 + dy(L - 26) - w * 0.8], [x0 + L, y0 + dy(L)], [g, y0 + dy(20) + w]], 0, true);
    };
    blade(xa, ya, len * 1.05, sw * 0.9);
    blade(xb, yb, len * 0.6, sw * 0.8);
  }
  if (style === 'bow') {
    // Yay: an arrow nocked on a drawn composite bow with recurved tips.
    const bx = xa + 30, h = 62, g = bx + 30, tip = xa + len * 1.05;
    pen.line([[bx + 8, ya - h - 6], [bx, ya - h], [g, ya - 12], [g, ya + 12], [bx, ya + h], [bx + 8, ya + h + 6]], sw);
    pen.line([[bx, ya - h], [xa, ya], [bx, ya + h]], sw * 0.45);
    pen.line([[xa, ya], [tip, ya]], sw);
    pen.line([[tip - 18, ya - 11], [tip, ya], [tip - 18, ya + 11]], sw);
    pen.line([[xa + 14, ya - 9], [xa + 4, ya], [xa + 14, ya + 9]], sw * 0.6);
  }
  if (style === 'kayi') {
    // The Kayı tamga as usually drawn: a shallow bow with two upright arrows.
    const ex = xa + len * 0.45, by = yb, top = ya - 65;
    const up = (x: number) => {
      pen.line([[x, by - 10], [x, top]], sw);
      pen.line([[x - 13, top + 18], [x, top], [x + 13, top + 18]], sw);
    };
    pen.line([[xa, ya], [ex + 44, by]], sw);
    pen.line([[ex, by - 28], [ex + 44, by], [ex + 88, by - 28]], sw);
    up(ex + 28);
    up(ex + 60);
  }
  if (style === 'spear') {
    // Mızrak: a lance with a leaf-shaped head and a horsetail tassel at its neck.
    const L = len * 1.1, dy = (d: number) => (-rise * d) / L, nx = xa + L - 40, ny = ya + dy(L - 40);
    pen.line([[xa, ya], [nx, ny]], sw);
    pen.closed([[nx, ny], [nx + 16, ny - 10], [xa + L, ya + dy(L)], [nx + 16, ny + 10]], 0, true);
    pen.line([[nx - 4, ny - 9], [nx - 4, ny + 9]], sw);
    for (let i = 0; i < 5; i++) pen.line([[nx - 6, ny + 2], [nx - 18 - i * 11, ny + 34 + i * 4]], sw * 0.55);
  }
  if (style === 'wing') {
    // Kartal kanadı: a wing bone with five feathers, longer towards the tip.
    const ex = xa + len, ey = ya - rise - 22;
    pen.line([[xa, ya], [ex, ey]], sw);
    for (let i = 0; i < 5; i++) {
      const t = 0.2 + i * 0.18, px = xa + (ex - xa) * t, py = ya + (ey - ya) * t, f = 30 + i * 12;
      pen.line([[px, py], [px + f * 0.7, py + f]], sw * 0.75);
    }
  }
  if (style === 'otuken') {
    // Ötüken: three peaks of the sacred mountain over a ground line.
    const x = (f: number) => xa + len * f;
    pen.line([[xa, ya], [x(0.18), ya - 55], [x(0.32), ya - 15], [x(0.5), ya - 95], [x(0.68), ya - 15], [x(0.82), ya - 55], [x(1), ya]], sw);
    pen.line([[xb, yb], [x(1), yb]], sw);
  }
  if (style === 'sky') {
    // Yedi kat gök: the seven-layered sky as seven bars.
    const sp = 10, x0 = xa + 10;
    pen.line([[xa, ya], [x0, ya]], sw);
    pen.line([[x0, ya - 3 * sp], [x0, ya + 3 * sp]], sw * 0.7);
    for (let i = -3; i <= 3; i++) pen.line([[x0, ya + i * sp], [x0 + len * (1 - Math.abs(i) * 0.14), ya + i * sp]], sw * 0.55);
  }
  if (style === 'sun') {
    // Kün: seven rays of the sun, the middle one longest.
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.16, L = len * (1 - Math.abs(i) * 0.12), dx = Math.cos(a), dy = Math.sin(a);
      pen.line([[xa + dx * 14, ya + dy * 14], [xa + dx * L, ya + dy * L]], i ? sw * 0.7 : sw);
    }
  }
  if (style === 'arrows') {
    // Üçok: three arrows, from the Oğuz Kağan legend, fanning out like arrows drawn from a quiver.
    const L = len * 1.05;
    for (const a of [-0.2, 0, 0.2]) {
      const dx = Math.cos(a), dy = Math.sin(a);
      const at = (d: number): Point => [xa + dx * d, ya + dy * d];
      const side = (d: number, o: number): Point => [xa + dx * d - dy * o, ya + dy * d + dx * o];
      pen.line([at(0), at(L)], sw);
      pen.line([side(L - 18, -11), at(L), side(L - 18, 11)], sw);
      for (const d of [L * 0.48, L * 0.48 + 13]) pen.line([side(d - 12, -10), at(d), side(d - 12, 10)], sw);
    }
  }
  if (style === 'stars') {
    const k = len / 4.6, ox = xa + 34, oy = ya + 15;
    const P = DIPPER.map(([x, y]): Point => [ox + x * k, oy - y * k]);
    pen.line([[xa, ya], P[1]], sw);
    pen.line([P[0], P[1], P[2], P[3], P[0]], sw * 0.55);
    pen.line([P[3], P[4], P[5], P[6]], sw * 0.55);
    for (const [x, y] of P) pen.closed(heptagon(x + sw * 1.4, y, sw * 1.4), 0, true);
  }
}

const MOTTO_UNIT = (40 * 0.7) / RUNE_HEIGHT; // motto runes are 28 tall
const MAHLAS_UNIT = 0.55 * U; // mahlas runes are 44 tall, between the motto and the name
export const MAHLAS_MAX_LETTERS = 16;

/** Width of a line of small runes (drawn order) at `u` drawing units per rune unit. */
const smallWidth = (ids: readonly Placed['id'][], u: number) => ids.reduce((w, id, i) => w + runeOf(id).width * u + (i ? 0.9 * u : 0), 0);

/** Write a line of small runes (drawn order) with its top-left corner at (x, y). */
function writeSmall(pen: Pen, ids: readonly Placed['id'][], x: number, y: number, u: number, weight: number) {
  for (const id of ids) {
    for (const d of runeOf(id).strokes) pen.path(mapPath(d, ([px, py]) => [x + px * u, y + py * u], 1), weight);
    x += runeOf(id).width * u + 0.9 * u;
  }
}

/** Draw a rune placed at (x, y), moving `carry` strokes by (dx, dy). */
function drawRune(pen: Pen, p: Placed, sw: number, carry: readonly number[] = [], lift: Point = [0, 0]) {
  runeOf(p.id).strokes.forEach((d, i) => {
    const [dx, dy] = carry.includes(i) ? lift : [0, 0];
    pen.path(mapPath(d, ([x, y]) => [p.x + x * U + dx, p.y + y * U + dy], 1), sw);
  });
}

/**
 * Draw a tughra for a name given as words of letter ids in reading order (first word = given name).
 * The first word sits on top and carries the tallest shafts; the arms grow from its first rune.
 */
export function drawTughra(words: readonly (readonly LetterId[])[], options: Partial<TughraOptions> = {}): TughraDrawing {
  const o = { ...DEFAULT_OPTIONS, ...options };
  const pen = new Pen();
  const sw = o.weight;
  const H = o.shaftHeight;
  const tan = Math.tan((o.tilt * Math.PI) / 180);
  const named = words.filter((w) => w.length > 0);
  if (named.length === 0) return pen.drawing();

  const [given, ...rest] = named;
  const top: Placed[] = [];
  const bottom: Placed[] = [];
  let groups: { runes: Placed[]; height: number }[];

  if (o.layout === 'row' || rest.length === 0) {
    const restIds = rest.length ? drawnOrder(rest) : [];
    const surnameRunes: Placed[] = [];
    const x = restIds.length ? placeRow([...restIds, 'SEP'], 0, 0, surnameRunes) + GAP : 0;
    placeRow([...given].reverse(), x, 0, top);
    top.unshift(...surnameRunes);
    groups = [
      { runes: top.filter((p) => p.x >= x), height: H },
      { runes: surnameRunes.filter((p) => p.id !== 'SEP'), height: H * SURNAME_SHAFT },
    ];
  } else {
    const right = placeRow([...given].reverse(), 0, 0, top);
    const ids = drawnOrder(rest);
    placeRow(ids, right - rowWidth(ids), RUNE_HEIGHT * U + ROW_GAP, bottom);
    groups = [{ runes: top, height: H }];
  }

  // Shafts: a line up from each chosen stem; 𐱃's arrowhead rides to the top.
  const shafts: Shaft[] = [];
  const lifted = new Map<Placed, { carry: readonly number[]; lift: Point }>();
  for (const g of groups) {
    chooseShafts(g.runes, shafts.map((s) => s.x)).forEach((p, index) => {
      const stem = STEMS[p.id as LetterId]!;
      const sx = p.x + stem.x * U, sy = p.y + stem.y * U, h = sy + g.height;
      const shaft = { x: sx, topX: sx + h * tan, top: -g.height, tan, carries: !!stem.carry, index };
      shafts.push(shaft);
      pen.line([[sx, sy], [shaft.topX, shaft.top]], sw);
      if (stem.carry) lifted.set(p, { carry: stem.carry, lift: [h * tan, -h] });
    });
  }
  for (const p of [...top, ...bottom]) drawRune(pen, p, sw, lifted.get(p)?.carry, lifted.get(p)?.lift);

  // Beyze: a heptagon hung from the first shaft, its left edges doubled. If runes stand left of that
  // shaft (or there is none), it hangs just before the name instead, so it never covers a rune.
  const nameLeft = Math.min(...top.map((p) => p.x)) - GAP / 2;
  const left = Math.min(nameLeft, ...shafts.map((s) => s.x));
  pen.closed(heptagon(left, BEYZE_CENTRE_Y, BEYZE_RADIUS), sw);
  pen.line(heptagonEcho(left, BEYZE_CENTRE_Y, BEYZE_RADIUS, sw * 2.4), sw);

  // Motto, centred in the loop, drawn from the same skeletons at a small size.
  if (o.motto.length) {
    const ids = [...o.motto].reverse();
    const y = BEYZE_CENTRE_Y + 13 - RUNE_HEIGHT * MOTTO_UNIT;
    writeSmall(pen, ids, left - BEYZE_RADIUS - smallWidth(ids, MOTTO_UNIT) / 2, y, MOTTO_UNIT, sw * 0.42);
  }

  // Mahlas: at the upper right, clear of the shafts, centred a little below half their height.
  const mahlas = o.mahlas.filter((w) => w.length > 0);
  if (mahlas.length) {
    const ids = drawnOrder(mahlas.map((w) => w.slice(0, MAHLAS_MAX_LETTERS)));
    const half = (RUNE_HEIGHT * MAHLAS_UNIT) / 2;
    const midY = -H * 0.42;
    // A shaft's x at the block's top or bottom edge, whichever is further right (the tilt may go either way).
    const shaftRight = shafts.map((s) => s.x + Math.max(-(midY - half) * s.tan, -(midY + half) * s.tan));
    const nameRight = Math.max(...top.map((p) => p.x + runeOf(p.id).width * U));
    const x = (shaftRight.length ? Math.max(...shaftRight) : nameRight) + 4 * U;
    writeSmall(pen, ids, x, midY - half, MAHLAS_UNIT, sw * 0.6);
  }

  // Tuğs on every shaft, then the arms from the first rune of the name (rightmost on the top line).
  for (const s of shafts) drawTug(pen, o.tug, s, sw);
  const first = top[top.length - 1];
  const { side, foot } = armAnchors(runeOf(first.id));
  drawArms(pen, o.arms, [first.x + side[0] * U, first.y + side[1] * U], [first.x + foot[0] * U, first.y + foot[1] * U], sw);

  return pen.drawing(shafts.map(({ x, top }) => ({ x, top })));
}
