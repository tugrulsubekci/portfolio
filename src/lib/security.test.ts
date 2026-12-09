import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy, deployEnv, securityHeaders } from './security';

const directives = (csp: string) =>
  Object.fromEntries(
    csp.split('; ').map((part) => {
      const [name, ...values] = part.split(' ');
      return [name, values];
    }),
  );

describe('contentSecurityPolicy', () => {
  const prod = directives(contentSecurityPolicy('production'));

  it('locks down plugins, framing, base and forms', () => {
    expect(prod['object-src']).toEqual(["'none'"]);
    expect(prod['frame-ancestors']).toEqual(["'none'"]);
    // Only Turnstile's challenge (the Ask chat's bot check) may be framed.
    expect(prod['frame-src']).toEqual(['https://challenges.cloudflare.com']);
    expect(prod['base-uri']).toEqual(["'self'"]);
    expect(prod['form-action']).toEqual(["'self'"]);
    expect(prod['default-src']).toEqual(["'self'"]);
  });

  it('allows scripts only from this origin, Google Analytics and Turnstile, never eval in production', () => {
    expect(prod['script-src']).toEqual(["'self'", "'unsafe-inline'", 'https://*.googletagmanager.com', 'https://challenges.cloudflare.com']);
  });

  it('lets the page reach Google Analytics and nothing else off-site', () => {
    expect(prod['connect-src']).toEqual([
      "'self'",
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
      'https://*.googletagmanager.com',
    ]);
  });

  it('adds eval only in development and the Vercel toolbar only on previews', () => {
    expect(directives(contentSecurityPolicy('development'))['script-src']).toContain("'unsafe-eval'");
    const preview = directives(contentSecurityPolicy('preview'));
    expect(preview['script-src']).toContain('https://vercel.live');
    expect(preview['frame-src']).toEqual(['https://challenges.cloudflare.com', 'https://vercel.live']);
    expect(prod['script-src']).not.toContain('https://vercel.live');
  });
});

describe('securityHeaders', () => {
  const headers = Object.fromEntries(securityHeaders('production').map(({ key, value }) => [key, value]));

  it('sends every security header', () => {
    expect(Object.keys(headers).sort()).toEqual([
      'Content-Security-Policy',
      'Cross-Origin-Opener-Policy',
      'Permissions-Policy',
      'Referrer-Policy',
      'Strict-Transport-Security',
      'X-Content-Type-Options',
      'X-Frame-Options',
    ]);
    expect(headers['Strict-Transport-Security']).toMatch(/max-age=63072000/);
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
  });

  it('disables unused features but keeps clipboard and Web Share', () => {
    expect(headers['Permissions-Policy']).toContain('camera=()');
    expect(headers['Permissions-Policy']).not.toMatch(/clipboard|web-share/);
  });
});

describe('deployEnv', () => {
  it('follows Vercel, then NODE_ENV', () => {
    expect(deployEnv('production', 'production')).toBe('production');
    expect(deployEnv('preview', 'production')).toBe('preview');
    expect(deployEnv(undefined, 'development')).toBe('development');
    expect(deployEnv(undefined, 'production')).toBe('production');
  });
});
