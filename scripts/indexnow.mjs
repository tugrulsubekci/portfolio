// Tells IndexNow (Bing, Yandex, Seznam, Naver…) about every URL in the live sitemap.
// Runs after each production deploy (.github/workflows/indexnow.yml); Google does not use IndexNow.
// The key is public by design: IndexNow checks it at https://<host>/<key>.txt (public/<key>.txt).
import { readdirSync, readFileSync } from 'node:fs';

const SITE = process.env.SITE_URL ?? 'https://tugrulsubekci.com';
const KEY_FILE = readdirSync('public').find((file) => /^[0-9a-f]{32}\.txt$/.test(file));
if (!KEY_FILE) throw new Error('No IndexNow key file (public/<32 hex>.txt)');
const key = readFileSync(`public/${KEY_FILE}`, 'utf8').trim();

const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!urlList.length) throw new Error('No URLs in the sitemap');

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${KEY_FILE}`, urlList }),
});
console.log(`IndexNow: ${response.status} ${response.statusText} for ${urlList.length} URLs`);
// 200 OK and 202 Accepted (key not verified yet) are both fine.
if (!response.ok) process.exit(1);
