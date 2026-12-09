// Checks that a running site sends the security headers (src/lib/security.ts) on every kind of route.
// Usage: node scripts/check-headers.mjs [baseUrl]   (default http://localhost:3000)
// CI runs it against `pnpm start`; it also works against production.

const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');

const PATHS = ['/', '/archive', '/blog', '/tughra', '/privacy', '/stats', '/rss.xml', '/opengraph-image', '/no-such-page'];

const REQUIRED = {
  'content-security-policy': (v) =>
    ["object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "default-src 'self'"].every(
      (d) => v.includes(d),
    ) && !v.includes("'unsafe-eval'"),
  'strict-transport-security': (v) => /max-age=\d{8,}/.test(v),
  'x-content-type-options': (v) => v === 'nosniff',
  'x-frame-options': (v) => v === 'DENY',
  'referrer-policy': (v) => v === 'strict-origin-when-cross-origin',
  'permissions-policy': (v) => v.includes('camera=()'),
  'cross-origin-opener-policy': (v) => v === 'same-origin',
};

let failures = 0;
for (const path of PATHS) {
  const response = await fetch(base + path, { redirect: 'manual' });
  const problems = Object.entries(REQUIRED).flatMap(([name, ok]) => {
    const value = response.headers.get(name);
    if (value === null) return [`missing ${name}`];
    return ok(value) ? [] : [`bad ${name}: ${value}`];
  });
  failures += problems.length;
  console.log(`${problems.length ? '✗' : '✓'} ${response.status} ${path}${problems.map((p) => `\n    ${p}`).join('')}`);
}

if (failures) {
  console.error(`\n${failures} header problem(s).`);
  process.exit(1);
}
console.log('\nAll security headers present.');
