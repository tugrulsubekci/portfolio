'use client';

import { Button } from '@/components/ui/button';
import { openConsentSettings } from '@/hooks/useConsent';

interface CookieSettingsButtonProps {
  /** `footer-index` in the footer's link columns; `footer-link` (default) as a mono text link. */
  variant?: 'footer-link' | 'footer-index';
}

/** Footer control that reopens the cookie choices, so consent can be changed or withdrawn at any time. */
export const CookieSettingsButton = ({ variant = 'footer-link' }: CookieSettingsButtonProps) => (
  <Button variant={variant} type="button" onClick={openConsentSettings} aria-haspopup="dialog">
    Cookie settings
  </Button>
);
