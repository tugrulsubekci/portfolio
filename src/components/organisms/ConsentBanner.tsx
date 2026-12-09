'use client';

import { useId, useState } from 'react';
import { InlineLink } from '@/components/atoms';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  closeConsentSettings,
  openConsentSettings,
  saveConsent,
  takeReturnFocus,
  useConsent,
  useConsentSettingsOpen,
} from '@/hooks/useConsent';

/** "Reject all" and "Accept all": the same variant, so neither is more prominent (ICO). */
const Choices = () => (
  <>
    <Button variant="choice" type="button" onClick={() => saveConsent(false)}>
      Reject all
    </Button>
    <Button variant="choice" type="button" onClick={() => saveConsent(true)}>
      Accept all
    </Button>
  </>
);

const CategoryRow = ({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (on: boolean) => void;
}) => {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-6 border-t border-line py-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor={id} className="text-base font-medium text-strong">
          {label}
        </Label>
        <p id={`${id}-description`} className="text-sm leading-[1.6] text-body">
          {description}
        </p>
      </div>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-describedby={`${id}-description`}
        className="mt-1"
      />
    </div>
  );
};

/** The dialog's body: mounted on each open, so the switch starts from the stored choice. */
const Settings = ({ analyticsOn }: { analyticsOn: boolean }) => {
  const [analytics, setAnalytics] = useState(analyticsOn);
  return (
    <>
      <DialogHeader className="pr-8">
        <DialogTitle className="font-serif text-2xl font-normal text-strong">Cookie settings</DialogTitle>
        <DialogDescription className="text-sm leading-[1.6] text-body">
          Choose what this site may store in your browser. You can change this any time from the footer. Details are on
          the <InlineLink href="/privacy">privacy page</InlineLink>.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col border-b border-line">
        <CategoryRow
          label="Strictly necessary"
          description="Remembers this choice and your light or dark theme. Always on."
          checked
          disabled
        />
        <CategoryRow
          label="Analytics"
          description="Google Analytics sets cookies to count visits and see how the site is used. Off unless you turn it on."
          checked={analytics}
          onChange={setAnalytics}
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Choices />
        <Button variant="choice" type="button" onClick={() => saveConsent(analytics)}>
          Save choices
        </Button>
      </div>
    </>
  );
};

/**
 * The cookie choice: a bar at the foot of the screen until the visitor answers, and a settings
 * dialog (from "Customise" or the footer's "Cookie settings"). Fixed position, so it never shifts
 * the page. The bar is in the static HTML, so it paints with the page instead of after hydration
 * (on text-light pages it is the LCP element); `consentInitScript` hides it before first paint for
 * visitors who have already chosen, and it stays hidden without JavaScript, where it can't work.
 */
export const ConsentBanner = () => {
  const consent = useConsent();
  const settingsOpen = useConsentSettingsOpen();
  const titleId = useId();
  const textId = useId();

  return (
    <>
      {/* `undefined` = before hydration: render it and let the pre-paint attribute decide. */}
      {(consent === null || consent === undefined) && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          aria-describedby={textId}
          className="fixed inset-x-0 bottom-0 z-50 border-t border-line-strong bg-page pb-[env(safe-area-inset-bottom)] noscript:hidden in-data-[consent=answered]:hidden"
        >
          <div className="mx-auto flex w-full max-w-328 flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between md:gap-10 md:px-16">
            <div className="flex max-w-[64ch] flex-col gap-1.5">
              <h2 id={titleId} className="font-serif text-xl leading-tight text-strong">
                Cookies
              </h2>
              <p id={textId} className="text-sm leading-[1.6] text-body">
                May I use Google Analytics? It sets cookies to see how the site is used. Cookieless visit counts run
                either way. <InlineLink href="/privacy">Privacy</InlineLink>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Choices />
              <Button
                variant="heading-link"
                type="button"
                onClick={openConsentSettings}
                aria-haspopup="dialog"
                className="min-h-11 px-1 text-sm"
              >
                Customise
              </Button>
            </div>
          </div>
        </section>
      )}
      {consent !== undefined && (
        <Dialog open={settingsOpen} onOpenChange={(open) => !open && closeConsentSettings()}>
          <DialogContent
            variant="site"
            onCloseAutoFocus={(event) => {
              const el = takeReturnFocus();
              if (el) {
                event.preventDefault();
                el.focus();
              }
            }}
          >
            <Settings analyticsOn={consent?.analytics ?? false} />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};
