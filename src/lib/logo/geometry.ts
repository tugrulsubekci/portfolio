import { RUNES } from '@/lib/tughra/runes';

/**
 * The site logo: a falcon's head (tuğrul is an Old Turkic name for a bird of prey) whose face
 * marking is the Orkhon rune 𐱃, the T of Tuğrul. Everything is constructed on a 64 × 64 grid from
 * a few named numbers, so the mark can be redrawn exactly and every size comes from one source.
 */
export const GRID = 64;

/** Two decimals are enough at any size the mark is drawn. */
const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = ({ x, y }: Point) => `${r2(x)} ${r2(y)}`;

export interface Point {
  x: number;
  y: number;
}

/** Point on a circle, angle in degrees, measured clockwise from 3 o'clock (SVG's y runs down). */
export const onCircle = (c: Point, r: number, deg: number): Point => ({
  x: c.x + r * Math.cos((deg * Math.PI) / 180),
  y: c.y + r * Math.sin((deg * Math.PI) / 180),
});

/** Where a line through `a` and `b` crosses the horizontal line `y`. */
const atY = (a: Point, b: Point, y: number): Point => ({ x: a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y });

/**
 * The head, as construction parameters:
 * - the crown is an arc of one circle, from 9 o'clock over the top to 50° short of 3 o'clock;
 * - a straight forehead runs from there to the top of the beak;
 * - the hooked beak is an arc of a smaller circle, ending at the tip;
 * - the gape cuts back up into the face, and the throat drops straight to the base.
 */
export const HEAD = {
  crown: { centre: { x: 30, y: 30 }, radius: 22, from: 180, to: -50 },
  beakTop: { x: 57, y: 27 },
  beak: { radius: 12, tip: { x: 54, y: 39 } },
  gape: { x: 47, y: 34 },
  throatBase: { x: 46, y: 58 },
  neckBase: { x: 10, y: 58 },
} as const;

/** The eye, where the rune's stem meets its chevron. */
export const EYE = { centre: { x: 36, y: 24 }, radius: 4.1 } as const;

/**
 * The rune 𐱃, taken unchanged from the footer seal's skeleton (8 units tall). It is scaled 4.2×
 * and placed so its point (2.25, 2.4), on the stem just under the chevron, lands on the eye:
 * the chevron becomes the falcon's brow and the stem and diamond its "tear" (malar) stripe.
 */
export const RUNE = {
  skeleton: RUNES.T1,
  scale: 4.2,
  anchor: { x: 2.25, y: 2.4 },
  /** Stroke weight in rune units (3.36 grid units). */
  weight: 0.8,
} as const;

export const runeTransform = () => {
  const { scale, anchor } = RUNE;
  return `translate(${r2(EYE.centre.x - anchor.x * scale)} ${r2(EYE.centre.y - anchor.y * scale)}) scale(${scale})`;
};

/**
 * Below 24 px the rune's lines are thinner than a pixel, so small sizes use a simpler face:
 * a larger eye and a solid tear, with the same placement.
 */
export const SMALL = {
  eyeRadius: 6,
  tear: [
    { x: 36, y: 27 },
    { x: 43, y: 37.5 },
    { x: 36, y: 49 },
    { x: 29, y: 37.5 },
  ],
} as const;

/** The head outline. `baseY` extends the neck straight down (the tile lets it run off the edge). */
export function headPath(baseY: number = HEAD.neckBase.y): string {
  const { crown, beakTop, beak, gape, throatBase, neckBase } = HEAD;
  const crownStart = onCircle(crown.centre, crown.radius, crown.from);
  const crownEnd = onCircle(crown.centre, crown.radius, crown.to);
  const neck = atY(crownStart, neckBase, baseY);
  const throat = atY(gape, throatBase, baseY);
  return (
    `M${pt(neck)}L${pt(crownStart)}` +
    `A${crown.radius} ${crown.radius} 0 0 1 ${pt(crownEnd)}` +
    `L${pt(beakTop)}` +
    `A${beak.radius} ${beak.radius} 0 0 1 ${pt(beak.tip)}` +
    `L${pt(gape)}L${pt(throat)}Z`
  );
}

/**
 * Centre of the circle an SVG arc of radius `r` follows from `a` to `b`, for the short arc drawn
 * clockwise (sweep 1), as the beak is. Used to draw the construction figure.
 */
export function arcCentre(a: Point, b: Point, r: number): Point {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const half = Math.hypot(dx, dy) / 2;
  const h = Math.sqrt(r * r - half * half);
  // For a short clockwise arc (y runs down), the centre lies along (−dy, dx) from the chord's midpoint.
  const ux = -dy / (half * 2);
  const uy = dx / (half * 2);
  return { x: mid.x + ux * h, y: mid.y + uy * h };
}

/** Where the crown arc ends and the forehead starts. */
export const crownEnd = () => onCircle(HEAD.crown.centre, HEAD.crown.radius, HEAD.crown.to);

export const tearPoints = () => SMALL.tear.map((p) => `${p.x},${p.y}`).join(' ');

/**
 * The tile (favicon, app icons, avatars): the head in paper colour on a solid square, scaled
 * so it sits inside a maskable icon's safe circle (80% of the width), with the neck running off
 * the bottom edge.
 */
export const TILE = {
  radius: 14,
  scale: 0.78,
  offset: { x: 6.5, y: 9 },
  /** Neck length in head units, long enough to leave the tile at the bottom. */
  baseY: 82,
} as const;

export const tileTransform = () => `translate(${TILE.offset.x} ${TILE.offset.y}) scale(${TILE.scale})`;

/** Logo colours, mirrored by the `--logo` and `--logo-eye` tokens in globals.css (a test keeps them in sync). */
export const LOGO_COLORS = {
  light: { mark: '#0e6f78', eye: '#d39a2f', paper: '#f7f5f0' },
  dark: { mark: '#45bdb5', eye: '#f0c062', paper: '#141311' },
} as const;
