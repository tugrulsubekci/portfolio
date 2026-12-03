import { describe, expect, it } from 'vitest';
import { sparkline } from './sparkline';

describe('sparkline', () => {
  it('draws nothing for fewer than two points', () => {
    expect(sparkline([], 100, 100, 20).line).toBe('');
    expect(sparkline([50], 100, 100, 20).line).toBe('');
  });

  it('spans the width, higher values higher', () => {
    const { line } = sparkline([0, 125], 100, 104, 24, 2);
    // max = threshold × 1.25 = 125: 0 sits on the bottom edge, 125 on the top.
    expect(line).toBe('M2 22 L102 2');
  });

  it('keeps the threshold in range when values are small', () => {
    const { thresholdY } = sparkline([1, 2, 3], 100, 100, 24, 2);
    expect(thresholdY).toBeGreaterThan(2);
    expect(thresholdY).toBeLessThan(22);
  });

  it('stretches to fit values above the threshold', () => {
    const { line, thresholdY } = sparkline([400, 50], 100, 100, 24, 2);
    expect(line.startsWith('M2 2 ')).toBe(true);
    expect(thresholdY).toBe(17);
  });
});
