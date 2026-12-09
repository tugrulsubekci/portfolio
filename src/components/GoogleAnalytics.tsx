'use client';

import Script from 'next/script';
import { useConsent } from '@/hooks/useConsent';
import { redactShareUrl } from '@/lib/tughra/share';

const MEASUREMENT_ID = 'G-LDNB8NKB59';

/**
 * Google Analytics 4 in Consent Mode v2 "basic": gtag isn't requested at all until the visitor
 * accepts analytics, so nothing is sent and no `_ga` cookie exists before that. Advertising
 * signals stay denied. A shared tughra's URL holds a name, so the page is reported as
 * /tughra/shared. (This renders only on the client, after the choice is read.)
 */
export function GoogleAnalytics() {
  const consent = useConsent();
  if (!consent?.analytics) return null;
  // JSON for the inline script, with `<` escaped so the URL can't close the <script>.
  const pageLocation = JSON.stringify(redactShareUrl(window.location.href)).replace(/</g, '\\u003c');
  return (
    <>
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
          gtag('js', new Date());
          gtag('config', '${MEASUREMENT_ID}', { page_location: ${pageLocation} });
        `}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`} strategy="afterInteractive" />
    </>
  );
}
