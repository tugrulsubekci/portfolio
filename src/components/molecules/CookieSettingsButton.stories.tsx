import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CookieSettingsButton } from './CookieSettingsButton';

const meta = {
  title: 'Molecules/CookieSettingsButton',
  component: CookieSettingsButton,
} satisfies Meta<typeof CookieSettingsButton>;
export default meta;

/** Opens the settings dialog when the ConsentBanner is on the page (see Organisms/ConsentBanner). */
export const Default: StoryObj<typeof meta> = {};
