import { describe, expect, it } from 'vitest';
import { MIN_DAY_SAMPLES, countStatuses, dayCells } from './days';

const now = new Date('2026-12-08T13:00:00Z');

describe('dayCells', () => {
  it('gives one cell per complete day of the window, oldest first, ending yesterday', () => {
    const cells = dayCells('LCP', [], now);
    expect(cells).toHaveLength(28);
    expect(cells[0].day).toBe('2026-11-10');
    expect(cells.at(-1)?.day).toBe('2026-12-07');
    expect(cells.every((cell) => cell.status === 'too-few')).toBe(true);
  });

  it('rates each day by its p75, and marks days with too few views', () => {
    const cells = dayCells(
      'LCP',
      [
        { day: '2026-12-05', p75: 1800, samples: 30 },
        { day: '2026-12-06', p75: 3100, samples: 30 },
        { day: '2026-12-07', p75: 4500, samples: MIN_DAY_SAMPLES - 1 },
        { day: '2026-12-04', p75: 4500, samples: MIN_DAY_SAMPLES },
      ],
      now,
    );
    expect(cells.slice(-4).map((cell) => cell.status)).toEqual(['poor', 'good', 'needs-improvement', 'too-few']);
    expect(cells.at(-1)).toMatchObject({ p75: null, samples: MIN_DAY_SAMPLES - 1 });
    expect(countStatuses(cells)).toEqual({ good: 1, 'needs-improvement': 1, poor: 1, 'too-few': 25 });
  });
});
