import { describe, expect, it } from 'vitest';
import { CLSThresholds, FCPThresholds, INPThresholds, LCPThresholds, TTFBThresholds } from 'web-vitals';
import { THRESHOLDS, deviceFor, rate } from './metrics';

describe('THRESHOLDS', () => {
  it('match the web-vitals library', () => {
    expect(THRESHOLDS).toEqual({
      LCP: LCPThresholds,
      INP: INPThresholds,
      CLS: CLSThresholds,
      FCP: FCPThresholds,
      TTFB: TTFBThresholds,
    });
  });
});

describe('rate', () => {
  it('includes each threshold in the better rating', () => {
    expect(rate('LCP', 2500)).toBe('good');
    expect(rate('LCP', 2501)).toBe('needs-improvement');
    expect(rate('LCP', 4000)).toBe('needs-improvement');
    expect(rate('LCP', 4001)).toBe('poor');
  });

  it('rates unitless CLS', () => {
    expect(rate('CLS', 0)).toBe('good');
    expect(rate('CLS', 0.15)).toBe('needs-improvement');
    expect(rate('CLS', 0.3)).toBe('poor');
  });
});

describe('deviceFor', () => {
  it('splits at the md and lg breakpoints', () => {
    expect(deviceFor(390)).toBe('mobile');
    expect(deviceFor(767)).toBe('mobile');
    expect(deviceFor(768)).toBe('tablet');
    expect(deviceFor(1023)).toBe('tablet');
    expect(deviceFor(1024)).toBe('desktop');
  });
});
