import { describe, expect, it } from 'vitest';
import { formatPath, mapPath, parsePath } from './path';

describe('rune path data', () => {
  it('parses M, L and Q commands', () => {
    expect(parsePath('M0 1L2 3Q4 5 6 7')).toEqual([
      { type: 'M', to: [0, 1] },
      { type: 'L', to: [2, 3] },
      { type: 'Q', control: [4, 5], to: [6, 7] },
    ]);
  });

  it('round-trips through formatPath', () => {
    const d = 'M0.35 0L0.35 1.5Q0.35 2.6 1.95 4';
    expect(formatPath(parsePath(d))).toBe(d);
  });

  it('rejects other commands and bad arguments', () => {
    expect(() => parsePath('M0 0C1 1 2 2 3 3')).toThrow();
    expect(() => parsePath('M0 0L1')).toThrow();
    expect(() => parsePath('L1 1')).toThrow();
  });

  it('maps every point, control points included', () => {
    expect(mapPath('M1 2Q3 4 5 6', ([x, y]) => [x * 10, -y])).toBe('M10 -2Q30 -4 50 -6');
  });
});
