import { describe, expect, it } from 'vitest';
import { themeInitScript, THEME_STORAGE_KEY } from './theme';

/** Runs the inline <head> script against a fake browser. */
const runScript = (saved?: string) => {
  const root = { dataset: {} as Record<string, string> };
  const store: Record<string, string> = saved ? { [THEME_STORAGE_KEY]: saved } : {};
  const localStorage = { getItem: (k: string) => store[k] ?? null };
  const document = { documentElement: root };

  new Function('localStorage', 'document', themeInitScript)(localStorage, document);
  return root.dataset.theme;
};

describe('themeInitScript', () => {
  it('opens in light mode when nothing is saved', () => {
    expect(runScript()).toBe('light');
  });

  it('uses the saved choice', () => {
    expect(runScript('dark')).toBe('dark');
    expect(runScript('light')).toBe('light');
  });

  it('ignores unknown saved values', () => {
    expect(runScript('sepia')).toBe('light');
  });

  it('never throws (e.g. storage blocked)', () => {
    expect(() => new Function('localStorage', 'document', themeInitScript)({}, {})).not.toThrow();
  });
});
