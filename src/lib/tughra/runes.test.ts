import { describe, expect, it } from 'vitest';
import { ALPHABET } from '@/lib/orkhon';
import { mapPath, parsePath, type Point } from './path';
import { RUNE_HEIGHT, RUNES, SEPARATOR } from './runes';

const ids = Object.keys(ALPHABET) as (keyof typeof ALPHABET)[];
// Points a stroke passes through (not curve control points).
const onCurve = (d: string): Point[] => parsePath(d).map((c) => c.to);

describe('rune skeletons', () => {
  it('cover exactly the letters the writer uses', () => {
    expect(Object.keys(RUNES).sort()).toEqual([...ids].sort());
  });

  it.each(ids)('%s stays inside its box', (id) => {
    const { width, strokes } = RUNES[id];
    expect(strokes.length).toBeGreaterThan(0);
    for (const [x, y] of strokes.flatMap(onCurve)) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(RUNE_HEIGHT);
    }
  });

  it('draws Y2 as B1 upside down', () => {
    expect(RUNES.Y2.strokes).toEqual(RUNES.B1.strokes.map((d) => mapPath(d, ([x, y]) => [x, RUNE_HEIGHT - y])));
  });

  it('draws AQ as T2 mirrored', () => {
    const w = RUNES.T2.width;
    expect(RUNES.AQ.strokes).toEqual(RUNES.T2.strokes.map((d) => mapPath(d, ([x, y]) => [w - x, y])));
  });

  it('separates words with two dots', () => {
    expect(SEPARATOR.strokes).toHaveLength(2);
  });
});
