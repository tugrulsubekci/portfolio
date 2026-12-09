import type { Preview } from '@storybook/nextjs-vite';
import { Geist, Geist_Mono, Newsreader } from 'next/font/google';
import '../src/app/globals.css';
import { TooltipProvider } from '../src/components/ui/tooltip';
import { orkhonFont } from '../src/lib/fonts';

// Same font setup as src/app/layout.tsx so text renders like the real site
const newsreader = Newsreader({ variable: '--font-newsreader', subsets: ['latin'] });
const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const fontVariables = `${newsreader.variable} ${geistSans.variable} ${geistMono.variable} ${orkhonFont.variable}`;

const preview: Preview = {
  parameters: {
    layout: 'padded',
    // The page background comes from the active theme (body uses --page).
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    (Story, context) => {
      document.documentElement.dataset.theme = context.globals.theme ?? 'light';
      return (
        <div className={`${fontVariables} font-sans text-strong`}>
          <TooltipProvider>
            <Story />
          </TooltipProvider>
        </div>
      );
    },
  ],
};

export default preview;
