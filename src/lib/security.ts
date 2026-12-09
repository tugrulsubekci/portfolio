/**
 * Security headers for every response (`next.config.ts`). Checked by `security.test.ts` and, against a
 * running server, by `scripts/check-headers.mjs` in CI.
 *
 * The CSP keeps 'unsafe-inline' for scripts: pages are static, and Next inlines ~40 scripts per page
 * (the RSC payload) whose content changes with every build and ISR regeneration, so neither hashes
 * nor per-request nonces fit without rendering every page on demand. Everything else is locked down:
 * scripts load only from this origin, Google Analytics and Cloudflare Turnstile, no plugins, no framing but
 * Turnstile's, no foreign forms or <base>, and the page may only talk to this origin and Google Analytics.
 */

export type DeployEnv = 'production' | 'preview' | 'development';

/** Google Analytics 4 (gtag), loaded only after consent: Google's documented CSP hosts. */
const GOOGLE_ANALYTICS = {
  script: ['https://*.googletagmanager.com'],
  img: ['https://*.google-analytics.com', 'https://*.googletagmanager.com'],
  connect: ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com'],
};

/** Cloudflare Turnstile, the bot check the Ask chat loads when it opens: its script and its challenge iframe. */
const TURNSTILE = 'https://challenges.cloudflare.com';

/** The Vercel toolbar, injected on preview deployments only. */
const VERCEL_TOOLBAR = {
  script: ['https://vercel.live'],
  connect: ['https://vercel.live', 'wss://ws-us3.pusher.com'],
  img: ['https://vercel.live', 'https://vercel.com'],
  frame: ['https://vercel.live'],
  style: ['https://vercel.live'],
  font: ['https://vercel.live', 'https://assets.vercel.com'],
};

/** The Content-Security-Policy for a deployment. Development adds 'unsafe-eval' for React Refresh. */
export function contentSecurityPolicy(env: DeployEnv): string {
  const toolbar = env === 'preview';
  const extra = (key: keyof typeof VERCEL_TOOLBAR) => (toolbar ? VERCEL_TOOLBAR[key] : []);

  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      ...(env === 'development' ? ["'unsafe-eval'"] : []),
      ...GOOGLE_ANALYTICS.script,
      TURNSTILE,
      ...extra('script'),
    ],
    'style-src': ["'self'", "'unsafe-inline'", ...extra('style')],
    'img-src': ["'self'", 'data:', 'blob:', ...GOOGLE_ANALYTICS.img, ...extra('img')],
    'font-src': ["'self'", 'data:', ...extra('font')],
    'connect-src': ["'self'", ...GOOGLE_ANALYTICS.connect, ...extra('connect')],
    'frame-src': [TURNSTILE, ...extra('frame')],
    'worker-src': ["'self'"],
    'manifest-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ');
}

/** Features this site never uses; clipboard and Web Share stay allowed (the tughra maker uses them). */
const DISABLED_FEATURES = [
  'accelerometer',
  'browsing-topics',
  'camera',
  'display-capture',
  'geolocation',
  'gyroscope',
  'magnetometer',
  'microphone',
  'midi',
  'payment',
  'usb',
];

export interface Header {
  key: string;
  value: string;
}

/** Every security header, in the shape `next.config.ts` `headers()` expects. */
export function securityHeaders(env: DeployEnv): Header[] {
  return [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy(env) },
    // Two years, matching Vercel's default; subdomains (www, storybook) are HTTPS-only too.
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    // Legacy partner of frame-ancestors for older browsers.
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: DISABLED_FEATURES.map((feature) => `${feature}=()`).join(', ') },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ];
}

/**
 * The owner's pages and the sign-in endpoints (docs/adr/0004-ask-admin.md): never indexed (a header, so it also
 * covers responses that aren't HTML) and never kept by any cache. They stay out of robots.txt, which would only
 * advertise them.
 */
export const PRIVATE_PATHS = ['/admin/:path*', '/api/auth/:path*'];

export const PRIVATE_HEADERS: Header[] = [
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
  { key: 'Cache-Control', value: 'private, no-store' },
];

/** The deployment the build is for: Vercel's environment, else development under `next dev`. */
export function deployEnv(vercelEnv = process.env.VERCEL_ENV, nodeEnv = process.env.NODE_ENV): DeployEnv {
  if (vercelEnv === 'production' || vercelEnv === 'preview') return vercelEnv;
  return nodeEnv === 'development' ? 'development' : 'production';
}
