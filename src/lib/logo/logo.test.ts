import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RUNES } from '@/lib/tughra/runes';
import {
  EYE,
  GRID,
  HEAD,
  LOGO_COLORS,
  RUNE,
  TILE,
  headPath,
  onCircle,
  toLogoSvg,
  type Point,
} from '.';

const near = (a: Point, b: Point) => {
  expect(a.x).toBeCloseTo(b.x, 2);
  expect(a.y).toBeCloseTo(b.y, 2);
};

/** Rune point → grid point, as runeTransform() places it. */
const fromRune = ({ x, y }: Point): Point => ({
  x: EYE.centre.x + (x - RUNE.anchor.x) * RUNE.scale,
  y: EYE.centre.y + (y - RUNE.anchor.y) * RUNE.scale,
});
/** Head point → tile point, as tileTransform() places it. */
const inTile = ({ x, y }: Point): Point => ({ x: TILE.offset.x + x * TILE.scale, y: TILE.offset.y + y * TILE.scale });

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe('head geometry', () => {
  it('builds the crown from one circle, 9 o’clock to 50° short of 3 o’clock', () => {
    near(onCircle(HEAD.crown.centre, HEAD.crown.radius, HEAD.crown.from), { x: 8, y: 30 });
    near(onCircle(HEAD.crown.centre, HEAD.crown.radius, HEAD.crown.to), { x: 44.14, y: 13.15 });
    expect(headPath()).toBe('M10 58L8 30A22 22 0 0 1 44.14 13.15L57 27A12 12 0 0 1 54 39L47 34L46 58Z');
  });

  it('keeps every point on the 64-unit grid', () => {
    const numbers = headPath().match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(GRID);
  });

  it('extends the neck straight down for the tile', () => {
    expect(headPath(TILE.baseY)).toMatch(/^M11\.71 82L8 30.*L45 82Z$/);
  });
});

describe('rune placement', () => {
  it('uses the footer seal’s skeleton for 𐱃 unchanged', () => {
    expect(RUNE.skeleton).toBe(RUNES.T1);
  });

  it('puts the anchor on the eye, the chevron above it and the diamond below', () => {
    near(fromRune(RUNE.anchor), EYE.centre);
    const apex = fromRune({ x: 2.25, y: 0.5 });
    const diamondTop = fromRune({ x: 2.25, y: 3.9 });
    expect(apex.y).toBeLessThan(EYE.centre.y - EYE.radius);
    expect(diamondTop.y).toBeGreaterThan(EYE.centre.y + EYE.radius);
  });

  it('keeps the diamond clear of the throat', () => {
    const half = (RUNE.weight * RUNE.scale) / 2;
    const tip = fromRune({ x: 3.85, y: 5.5 });
    const { gape, throatBase } = HEAD;
    const throatX = gape.x + ((throatBase.x - gape.x) * (tip.y - gape.y)) / (throatBase.y - gape.y);
    expect(tip.x + half).toBeLessThan(throatX - 2);
  });
});

describe('tile', () => {
  it('keeps the crown, beak and eye inside the maskable safe circle (80% of the width)', () => {
    const centre = { x: GRID / 2, y: GRID / 2 };
    const safe = 0.4 * GRID;
    const crownTop = { x: HEAD.crown.centre.x, y: HEAD.crown.centre.y - HEAD.crown.radius };
    for (const p of [crownTop, HEAD.beakTop, HEAD.beak.tip, EYE.centre].map(inTile)) {
      expect(Math.hypot(p.x - centre.x, p.y - centre.y)).toBeLessThan(safe);
    }
  });
});

describe('colours', () => {
  it('match the --logo tokens in globals.css', () => {
    const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');
    const light = css.slice(css.indexOf(':root,'), css.indexOf(':root[data-theme="dark"]'));
    const dark = css.slice(css.indexOf(':root[data-theme="dark"]'));
    expect(light).toContain(`--logo: ${LOGO_COLORS.light.mark};`);
    expect(light).toContain(`--logo-eye: ${LOGO_COLORS.light.eye};`);
    expect(dark).toContain(`--logo: ${LOGO_COLORS.dark.mark};`);
    expect(dark).toContain(`--logo-eye: ${LOGO_COLORS.dark.eye};`);
  });

  it('give the mark at least 3:1 contrast with the page in both themes', () => {
    for (const theme of [LOGO_COLORS.light, LOGO_COLORS.dark]) {
      expect(contrast(theme.mark, theme.paper)).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('files', () => {
  it('src/app/icon.svg is the small tile, recoloured for dark mode (run `pnpm vitest run -u` after changes)', async () => {
    await expect(toLogoSvg({ variant: 'tile', detail: 'small', adaptive: true })).toMatchFileSnapshot(
      '../../app/icon.svg'
    );
  });

  it('cuts the rune out with a mask, so the mark works in one colour', () => {
    const svg = toLogoSvg();
    expect(svg).toContain('<mask id="m"');
    for (const d of RUNES.T1.strokes) expect(svg).toContain(d);
  });
});
