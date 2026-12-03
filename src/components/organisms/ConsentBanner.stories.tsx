import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CookieSettingsButton } from '@/components/molecules';
import { openConsentSettings } from '@/hooks/useConsent';
import { CONSENT_COOKIE, CONSENT_VERSION, consentCookie } from '@/lib/consent';
import { ConsentBanner } from './ConsentBanner';

const clearChoice = () => {
  document.cookie = `${CONSENT_COOKIE}=; Max-Age=0; Path=/`;
};

const meta = {
  title: 'Organisms/ConsentBanner',
  component: ConsentBanner,
  parameters: { layout: 'fullscreen' },
  // A footer link to reopen the settings, as on the site.
  render: () => (
    <div className="min-h-[480px] p-6">
      <CookieSettingsButton />
      <ConsentBanner />
    </div>
  ),
  beforeEach: () => {
    clearChoice();
    return clearChoice;
  },
} satisfies Meta<typeof ConsentBanner>;
export default meta;

type Story = StoryObj<typeof meta>;

/** First visit: the bar at the foot of the screen. */
export const FirstVisit: Story = {};

/** "Customise" or "Cookie settings": the dialog, analytics off by default. */
export const Settings: Story = {
  play: () => openConsentSettings(),
};

/** After a choice the bar is gone; "Cookie settings" reopens the dialog with that choice. */
export const Answered: Story = {
  beforeEach: () => {
    document.cookie = consentCookie({ v: CONSENT_VERSION, analytics: true, ts: Date.now() }, false);
    return clearChoice;
  },
};
