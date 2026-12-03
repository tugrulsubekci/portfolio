import { useLayoutEffect, type CSSProperties, type ReactNode } from 'react';
import { TooltipProvider } from '../src/components/ui/tooltip';

export type PortfolioTheme = 'dark' | 'light';

export interface PortfolioRootProps {
  /** Colour theme. Tokens (bg-page, text-body, text-brand, ...) switch on <html data-theme>. Default 'light'. */
  theme?: PortfolioTheme;
  children?: ReactNode;
}

// next/font sets these on <body> on the site; font-serif / font-sans / font-mono read them.
// Set on the wrapper (first paint) and on <html> (portals such as tooltips render outside it).
// (They can't live in fonts/fonts.css: the converter ships only its @font-face rules.)
const fontVars = {
  '--font-newsreader': "'Newsreader'",
  '--font-geist-sans': "'Geist'",
  '--font-geist-mono': "'Geist Mono'",
  '--font-orkhon-runes': "'Noto Sans Old Turkic'",
} as CSSProperties;

/**
 * Root wrapper for designs built with the portfolio components (mirrors the
 * site's layout + the Storybook decorator): sets <html data-theme>, Geist as the
 * body font (Newsreader / Geist Mono via font-serif / font-mono), the page
 * background and the default text colour, and provides the shadcn
 * TooltipProvider. Wrap every screen in it.
 */
export function PortfolioRoot({ theme = 'light', children }: PortfolioRootProps) {
  // Layout effect: runs before the browser paints, so there's no flash of the wrong theme.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    for (const [name, value] of Object.entries(fontVars)) document.documentElement.style.setProperty(name, String(value));
  }, [theme]);
  return (
    <TooltipProvider>
      <div
        className="text-strong antialiased"
        style={{ ...fontVars, background: 'var(--page)', color: 'var(--strong)', fontFamily: 'var(--font-geist-sans), system-ui, sans-serif' }}
      >
        {children}
      </div>
    </TooltipProvider>
  );
}
