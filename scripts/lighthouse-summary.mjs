// Prints a Markdown table of every Lighthouse CI run (performance score, TBT, LCP per page), from the reports
// `lhci upload` writes to .lighthouseci/<preset>/. CI appends it to the job summary, so the numbers are visible
// whether the assertions passed or not. Run locally after `pnpm lighthouse`: `node scripts/lighthouse-summary.mjs`.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ms = (lhr, id) => Math.round(lhr.audits[id].numericValue);
const lines = [];

for (const preset of ['mobile', 'desktop']) {
  const dir = path.join('.lighthouseci', preset);
  const manifest = path.join(dir, 'manifest.json');
  if (!existsSync(manifest)) continue;
  const byPage = new Map();
  for (const run of JSON.parse(readFileSync(manifest, 'utf8'))) {
    const lhr = JSON.parse(readFileSync(path.join(dir, path.basename(run.jsonPath)), 'utf8'));
    const page = new URL(run.url).pathname;
    const rows = byPage.get(page) ?? [];
    rows.push({ score: Math.round(lhr.categories.performance.score * 100), tbt: ms(lhr, 'total-blocking-time'), lcp: ms(lhr, 'largest-contentful-paint') });
    byPage.set(page, rows);
  }
  lines.push(`### Lighthouse ${preset}`, '', '| Page | Performance | TBT (ms) | LCP (ms) |', '| --- | --- | --- | --- |');
  for (const [page, runs] of byPage) {
    const col = (key) => runs.map((r) => r[key]).join(', ');
    lines.push(`| \`${page}\` | ${col('score')} | ${col('tbt')} | ${col('lcp')} |`);
  }
  lines.push('');
}

console.log(lines.length ? lines.join('\n') : 'No Lighthouse reports found in .lighthouseci/.');
