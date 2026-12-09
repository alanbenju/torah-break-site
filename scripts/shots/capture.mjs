// Uso: REPO=… node bin/capture.mjs <outDir> <lang> <width> <height> <dsf> [screens...]
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { installSefariaMock } from './mock.mjs';

const [out, lang, W, H, DSF, ...want] = process.argv.slice(2);
const DIST = process.env.REPO + '/apps/mobile/dist';
mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
const srv = http.createServer((req, res) => {
  let p = join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(p) || p.endsWith('/')) p = join(DIST, 'index.html');
  res.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); res.end(readFileSync(p));
}).listen(8766);

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +DSF, isMobile: true, hasTouch: true,
  locale: { es: 'es-AR', en: 'en-US', he: 'he-IL' }[lang], timezoneId: 'America/Argentina/Buenos_Aires',
  geolocation: { latitude: -34.6037, longitude: -58.3816 }, permissions: ['geolocation'] });
const page = await ctx.newPage();
await installSefariaMock(page);
page.on('pageerror', (e) => console.log('pageerror', e.message));
const tid = (t) => page.locator(`[data-testid="${t}"]`).first();
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (n) => { if (!want.length || want.includes(n)) { await wait(900); await page.screenshot({ path: join(out, `${n}.png`) }); console.log('✓', n); } };
const click = async (t) => { await tid(t).click(); await wait(250); };

await page.goto('http://127.0.0.1:8766/');
await tid('onboarding-welcome').waitFor({ timeout: 20000 });
await tid('splash').waitFor({ state: 'detached', timeout: 8000 }).catch(() => {});
await shot('onboarding');
await click('ob-start');
if (lang !== 'es') await click(`ob-lang-${lang}`).catch(() => console.log('sin ob-lang'));
await click('ob-next');
await click('goal-learn'); await click('goal-parasha'); await click('ob-next');
await click('ob-skip');
await click('ob-read'); await shot('onboarding-try'); await click('ob-next');
await shot('onboarding-gain'); await click('ob-next');
await click('ob-allow'); await click('ob-next');
for (const a of ['Instagram', 'TikTok', 'X']) await click(`app-${a}`).catch(() => {});
await shot('onboarding-apps');
await click('ob-next'); await click('ob-next');
await click('ob-location');
await click('ob-finish');
await tid('home').waitFor({ timeout: 20000 });
if (await tid('paywall').count()) await shot('paywall-ob');
await page.keyboard.press('Escape').catch(() => {});
await shot('home0');
await click('tab-Settings');
await click(`set-lang-${lang}`).catch(() => {});
await click('demo-simulate');
await tid('shield').waitFor();
await shot('shield');
await click('shield-read');
await tid('break-done').waitFor({ timeout: 15000 });
await shot('break');
await click('break-done');
await shot('break-done');
await page.locator('[data-testid="break-done-close"]').first().click().catch(() => {});
await wait(1500);
await click('tab-Home');
await shot('home');
await click('tab-Calendar'); await shot('calendar');
await click('tab-Yahrzeit').catch(() => {});
await shot('yahrzeit');
for (const t of ['tab-Library', 'tab-Read', 'tab-Leer']) if (await tid(t).count()) { await click(t); await shot('library'); break; }
await click('tab-Settings'); await shot('settings');
await click('set-premium').catch(() => {}); await shot('paywall');
await b.close(); srv.close();
