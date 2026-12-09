import { describe, expect, it } from 'vitest';
import { beaconSchema } from './schema';

const valid = { route: '/', device: 'desktop', metrics: [{ name: 'LCP', value: 1200 }] };
const parses = (body: unknown) => beaconSchema.safeParse(body).success;

describe('beaconSchema', () => {
  it('accepts a minimal beacon', () => {
    expect(parses(valid)).toBe(true);
  });

  it('rejects unknown routes, devices and metrics', () => {
    expect(parses({ ...valid, route: '/tughra/Tugrul' })).toBe(false);
    expect(parses({ ...valid, device: 'watch' })).toBe(false);
    expect(parses({ ...valid, metrics: [{ name: 'FID', value: 10 }] })).toBe(false);
  });

  it('rejects extra fields', () => {
    expect(parses({ ...valid, userId: 'abc' })).toBe(false);
    expect(parses({ ...valid, metrics: [{ name: 'LCP', value: 1, rating: 'good' }] })).toBe(false);
  });

  it('rejects out-of-range values', () => {
    expect(parses({ ...valid, metrics: [{ name: 'LCP', value: -1 }] })).toBe(false);
    expect(parses({ ...valid, metrics: [{ name: 'LCP', value: 60_001 }] })).toBe(false);
    expect(parses({ ...valid, metrics: [{ name: 'CLS', value: 11 }] })).toBe(false);
  });

  it('rejects empty, duplicate and oversized metric lists', () => {
    expect(parses({ ...valid, metrics: [] })).toBe(false);
    expect(parses({ ...valid, metrics: [valid.metrics[0], valid.metrics[0]] })).toBe(false);
    expect(parses({ ...valid, metrics: Array(6).fill(valid.metrics[0]) })).toBe(false);
  });
});
