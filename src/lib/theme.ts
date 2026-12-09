export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';
export const DEFAULT_THEME: Theme = 'light';

/**
 * Runs in <head> before first paint so the page never flashes the wrong theme.
 * Uses the visitor's saved choice if there is one, otherwise the light theme.
 */
export const themeInitScript = `(function () {
  var theme = '${DEFAULT_THEME}';
  try {
    var saved = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) {}
  try {
    document.documentElement.dataset.theme = theme;
  } catch (e) {}
})();`;
