// Owned preview: the stories set their state in `beforeEach` (the consent cookie) and `play`
// (opening the settings), which generated previews don't run. Each story here sets the same state
// before the banner renders. The settings state lives in the bundle, so Settings opens the dialog
// by clicking the bundle's own "Cookie settings" button, as a visitor would.
import * as React from 'react';
import * as S from '@ds-stories/src/components/organisms/ConsentBanner.stories';
import { CONSENT_COOKIE, CONSENT_VERSION, consentCookie } from '@ds-stories/src/lib/consent';

const { render } = S.default;

const clearChoice = () => {
  document.cookie = `${CONSENT_COOKIE}=; Max-Age=0; Path=/`;
};

function WithChoice({ answered, children }: { answered: boolean; children: React.ReactNode }) {
  // Runs before the banner's first render reads the cookie.
  React.useState(() => {
    if (answered) document.cookie = consentCookie({ v: CONSENT_VERSION, analytics: true, ts: Date.now() }, false);
    else clearChoice();
    return null;
  });
  return <>{children}</>;
}

function OpenSettings() {
  React.useEffect(() => {
    document.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')?.click();
  }, []);
  return null;
}

export const FirstVisit = () => <WithChoice answered={false}>{render()}</WithChoice>;

export const Settings = () => (
  <WithChoice answered={false}>
    {render()}
    <OpenSettings />
  </WithChoice>
);

export const Answered = () => <WithChoice answered>{render()}</WithChoice>;
