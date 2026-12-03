import { describe, expect, it } from 'vitest';
import { buildBeacon } from './beacon';
import { beaconSchema } from './schema';

describe('buildBeacon', () => {
  it('builds a valid beacon with rounded values', () => {
    const beacon = buildBeacon(
      '/archive',
      [
        { name: 'LCP', value: 1234.56, navigationType: 'navigate' },
        { name: 'CLS', value: 0.012345, navigationType: 'navigate' },
      ],
      { viewportWidth: 390, effectiveType: '4g' },
    );
    expect(beacon).toEqual({
      route: '/archive',
      device: 'mobile',
      connection: '4g',
      navType: 'navigate',
      metrics: [
        { name: 'LCP', value: 1235 },
        { name: 'CLS', value: 0.0123 },
      ],
    });
    expect(beaconSchema.safeParse(beacon).success).toBe(true);
  });

  it('leaves out unknown connection types', () => {
    const beacon = buildBeacon('/', [{ name: 'TTFB', value: 80, navigationType: 'reload' }], {
      viewportWidth: 1440,
      effectiveType: '5g',
    });
    expect(beacon).not.toHaveProperty('connection');
    expect(beacon.device).toBe('desktop');
  });
});
