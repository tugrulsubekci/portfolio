import { describe, expect, it } from 'vitest';
import {
  CONSENT_ANSWERED_ATTRIBUTE,
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_SECONDS,
  CONSENT_VERSION,
  consentCookie,
  consentInitScript,
  expireCookie,
  googleAnalyticsCookies,
  parseConsent,
  readCookie,
} from './consent';

const choice = { v: CONSENT_VERSION, analytics: true, ts: 1794494646653 };
const stored = (value: unknown) => encodeURIComponent(JSON.stringify(value));

describe('parseConsent', () => {
  it('reads a stored choice', () => {
    expect(parseConsent(stored(choice))).toEqual(choice);
  });

  it('returns null when nothing is stored', () => {
    expect(parseConsent(undefined)).toBeNull();
    expect(parseConsent('')).toBeNull();
  });

  it('asks again after a version bump', () => {
    expect(parseConsent(stored({ ...choice, v: CONSENT_VERSION - 1 }))).toBeNull();
  });

  it('rejects garbage and wrong types', () => {
    expect(parseConsent('not-json')).toBeNull();
    expect(parseConsent('%E0%A4%A')).toBeNull();
    expect(parseConsent(stored(null))).toBeNull();
    expect(parseConsent(stored({ ...choice, analytics: 'yes' }))).toBeNull();
    expect(parseConsent(stored({ v: CONSENT_VERSION, analytics: true }))).toBeNull();
  });

  it('keeps only the known fields', () => {
    expect(parseConsent(stored({ ...choice, marketing: true }))).toEqual(choice);
  });
});

describe('consentCookie', () => {
  it('round-trips through readCookie', () => {
    const assignment = consentCookie(choice, true);
    const cookieString = `theme=dark; ${assignment.split(';')[0]}; other=1`;
    expect(parseConsent(readCookie(cookieString, CONSENT_COOKIE))).toEqual(choice);
  });

  it('sets lifetime, path and SameSite, and Secure only over https', () => {
    expect(consentCookie(choice, true)).toContain(`Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax; Secure`);
    expect(consentCookie(choice, false)).not.toContain('Secure');
  });
});

describe('readCookie', () => {
  it('finds a cookie by exact name', () => {
    expect(readCookie('a=1; consent=x; consent2=y', 'consent')).toBe('x');
    expect(readCookie('a=1', 'consent')).toBeNull();
  });
});

describe('Google Analytics cookies', () => {
  it('finds _ga and _ga_<ID> only', () => {
    expect(googleAnalyticsCookies('_ga=GA1.1.1; _ga_LDNB8NKB59=GS1; _gaq=x; consent=1; theme=dark')).toEqual([
      '_ga',
      '_ga_LDNB8NKB59',
    ]);
  });

  it('expires a cookie on the host and its parent domains', () => {
    expect(expireCookie('_ga', 'www.tugrulsubekci.com')).toEqual([
      '_ga=; Max-Age=0; Path=/',
      '_ga=; Max-Age=0; Path=/; Domain=www.tugrulsubekci.com',
      '_ga=; Max-Age=0; Path=/; Domain=.www.tugrulsubekci.com',
      '_ga=; Max-Age=0; Path=/; Domain=tugrulsubekci.com',
      '_ga=; Max-Age=0; Path=/; Domain=.tugrulsubekci.com',
    ]);
    expect(expireCookie('_ga', 'localhost')).toEqual(['_ga=; Max-Age=0; Path=/']);
  });
});

describe('consentInitScript', () => {
  /** Runs the inline <head> script against a fake document; returns the <html> attribute. */
  const run = (cookie: string) => {
    const attrs: Record<string, string> = {};
    const document = { cookie, documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    new Function('document', consentInitScript)(document);
    return attrs[CONSENT_ANSWERED_ATTRIBUTE];
  };

  it('marks a visitor who chose under the current version', () => {
    expect(run(`theme=dark; ${CONSENT_COOKIE}=${stored(choice)}`)).toBe('answered');
    expect(run(`${CONSENT_COOKIE}=${stored({ ...choice, analytics: false })}`)).toBe('answered');
  });

  it('leaves the banner for first visits, old versions and unreadable cookies', () => {
    expect(run('')).toBeUndefined();
    expect(run(`${CONSENT_COOKIE}=${stored({ ...choice, v: CONSENT_VERSION - 1 })}`)).toBeUndefined();
    expect(run(`${CONSENT_COOKIE}=not-json`)).toBeUndefined();
    expect(run(`other${CONSENT_COOKIE}=${stored(choice)}`)).toBeUndefined();
  });

  it('agrees with parseConsent', () => {
    for (const raw of [stored(choice), stored({ ...choice, ts: 'x' }), stored(null), '%E0%A4%A']) {
      expect(run(`${CONSENT_COOKIE}=${raw}`) === 'answered').toBe(parseConsent(raw) !== null);
    }
  });

  it('never throws (e.g. cookies blocked)', () => {
    expect(() => new Function('document', consentInitScript)({})).not.toThrow();
  });
});
