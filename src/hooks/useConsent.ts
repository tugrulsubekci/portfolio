import { useMemo, useSyncExternalStore } from 'react';
import {
  CONSENT_ANSWERED_ATTRIBUTE,
  CONSENT_COOKIE,
  CONSENT_EVENT,
  CONSENT_VERSION,
  consentCookie,
  expireCookie,
  googleAnalyticsCookies,
  parseConsent,
  readCookie,
  type Consent,
} from '@/lib/consent';

/**
 * Client state for the cookie banner: the stored choice (a cookie) and whether the settings dialog
 * is open. Both are read with `useSyncExternalStore`, so server and first client render match.
 */

let settingsOpen = false;
let returnFocus: HTMLElement | null = null;

const emit = () => window.dispatchEvent(new Event(CONSENT_EVENT));

const subscribe = (onChange: () => void) => {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
};

const rawConsent = () => readCookie(document.cookie, CONSENT_COOKIE) ?? '';

/**
 * The visitor's choice: `undefined` before hydration (render nothing), `null` when they haven't
 * chosen (or chose under an older policy version), otherwise their choice.
 */
export function useConsent(): Consent | null | undefined {
  const raw = useSyncExternalStore(subscribe, rawConsent, () => undefined);
  return useMemo(() => (raw === undefined ? undefined : parseConsent(raw)), [raw]);
}

/** Whether the cookie settings dialog is open. */
export function useConsentSettingsOpen(): boolean {
  return useSyncExternalStore(subscribe, () => settingsOpen, () => false);
}

/** Opens the settings dialog (footer link, banner). Focus returns to the opener on close. */
export function openConsentSettings(): void {
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  settingsOpen = true;
  emit();
}

export function closeConsentSettings(): void {
  settingsOpen = false;
  emit();
}

/** The element to focus once the dialog closes, taken once. */
export function takeReturnFocus(): HTMLElement | null {
  const el = returnFocus;
  returnFocus = null;
  return el?.isConnected ? el : null;
}

/**
 * Stores a choice. Withdrawing analytics deletes Google's cookies and reloads, because a script
 * that has already run can't be unloaded.
 */
export function saveConsent(analytics: boolean): void {
  const before = parseConsent(rawConsent());
  document.cookie = consentCookie({ v: CONSENT_VERSION, analytics, ts: Date.now() }, location.protocol === 'https:');
  settingsOpen = false;
  // What `consentInitScript` sets on the next page load; elements waiting for the choice (the Ask button) show now.
  document.documentElement.setAttribute(CONSENT_ANSWERED_ATTRIBUTE, 'answered');
  if (before?.analytics && !analytics) {
    for (const name of googleAnalyticsCookies(document.cookie)) {
      for (const assignment of expireCookie(name, location.hostname)) document.cookie = assignment;
    }
    location.reload();
    return;
  }
  emit();
}
