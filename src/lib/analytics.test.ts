import { describe, expect, it } from 'vitest';
import { ANALYTICS_OPT_OUT_KEY, beforeSend, isAnalyticsOptedOut, setAnalyticsOptOut } from './analytics';

const memoryStorage = () => {
  const store: Record<string, string> = {};
  return {
    store,
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => void (store[k] = v),
    removeItem: (k: string) => void delete store[k],
  };
};

describe('analytics opt-out', () => {
  it('is off until the visitor opts out', () => {
    expect(isAnalyticsOptedOut(memoryStorage())).toBe(false);
  });

  it('saves and clears the flag', () => {
    const storage = memoryStorage();
    setAnalyticsOptOut(true, storage);
    expect(storage.store[ANALYTICS_OPT_OUT_KEY]).toBe('1');
    expect(isAnalyticsOptedOut(storage)).toBe(true);
    setAnalyticsOptOut(false, storage);
    expect(ANALYTICS_OPT_OUT_KEY in storage.store).toBe(false);
    expect(isAnalyticsOptedOut(storage)).toBe(false);
  });

  it('treats unreadable storage as not opted out', () => {
    const blocked = {
      getItem: () => {
        throw new Error('SecurityError');
      },
    };
    expect(isAnalyticsOptedOut(blocked)).toBe(false);
    expect(isAnalyticsOptedOut(null)).toBe(false);
  });

  it('ignores a failed write', () => {
    const full = {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
    };
    expect(() => setAnalyticsOptOut(true, full)).not.toThrow();
  });

  it('passes events through when there is no browser storage', () => {
    const event = { type: 'pageview', url: 'https://tugrulsubekci.com/' };
    expect(beforeSend(event)).toEqual(event);
  });

  it('redacts the name in a shared-tughra URL', () => {
    const event = { type: 'pageview', url: 'https://tugrulsubekci.com/tughra/Bilge_Kağan~tug=sun' };
    expect(beforeSend(event)).toEqual({ type: 'pageview', url: 'https://tugrulsubekci.com/tughra/shared' });
  });
});
