import { describe, expect, it } from 'vitest';
import { MIN_SAMPLES, evaluateSlo, formatMetric } from './slo';

describe('evaluateSlo', () => {
  it('is pending below the minimum sample count', () => {
    expect(evaluateSlo('LCP', { samples: MIN_SAMPLES - 1, p75: 900, good: MIN_SAMPLES - 1 })).toEqual({
      status: 'pending',
      rating: null,
      goodShare: null,
      budgetLeft: null,
    });
  });

  it('is met when p75 is within the good threshold', () => {
    const result = evaluateSlo('LCP', { samples: 100, p75: 2500, good: 98 });
    expect(result.status).toBe('met');
    expect(result.rating).toBe('good');
    // 2% not good out of a 5% budget: 60% left.
    expect(result.budgetLeft).toBeCloseTo(0.6);
  });

  it('is missed above the threshold, with the budget clamped at zero', () => {
    const result = evaluateSlo('INP', { samples: 100, p75: 320, good: 60 });
    expect(result).toMatchObject({ status: 'missed', rating: 'needs-improvement', goodShare: 0.6, budgetLeft: 0 });
  });

  it('keeps the whole budget when every view is good', () => {
    expect(evaluateSlo('CLS', { samples: 50, p75: 0.01, good: 50 }).budgetLeft).toBe(1);
  });
});

describe('formatMetric', () => {
  it('formats milliseconds, seconds and CLS', () => {
    expect(formatMetric('INP', 184.4)).toBe('184 ms');
    expect(formatMetric('LCP', 1840)).toBe('1.8 s');
    expect(formatMetric('CLS', 0.0213)).toBe('0.02');
    expect(formatMetric('CLS', 0)).toBe('0.00');
    expect(formatMetric('CLS', 0.004)).toBe('<0.01');
  });
});
