// Genera las imágenes para compartir (og/<lang>.png, 1200×630) y los íconos PNG (icon-512.png, apple-touch-icon.png).
// Uso: node scripts/og.mjs  (requiere Playwright con Chromium). Correrlo si cambian marca, textos del hero o capturas.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const icon = readFileSync(join(root, 'icon.svg'), 'utf8');
const shot = (lang) => `data:image/webp;base64,${readFileSync(join(root, `img/shield-${lang}.webp`)).toString('base64')}`;
const COPY = {
  es: { title: 'Menos scroll.<br>Más Torá.', sub: 'Dos minutos de Torá cuando te pasás de tiempo en redes.', tag: '7 días gratis · iPhone y Android' },
  en: { title: 'Less scrolling.<br>More Torah.', sub: 'Two minutes of Torah when you go past your limit on social media.', tag: '7 days free · iPhone and Android' },
  he: { title: 'פחות גלילה.<br>יותר תורה.', sub: 'שתי דקות של תורה כשעוברים את הזמן ברשתות.', tag: '7 ימים בחינם · אייפון ואנדרואיד' },
};
const page = (lang) => `<!doctype html><html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700&family=Frank+Ruhl+Libre:wght@700;900&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#F7F6F2;color:#161A2E;font-family:Assistant,system-ui,sans-serif;display:flex;align-items:center;gap:56px;padding:0 72px;overflow:hidden}
.t{flex:1}.brand{display:flex;align-items:center;gap:16px;font:900 40px 'Frank Ruhl Libre',Georgia,serif}.brand svg{width:72px;height:72px}
h1{font:900 84px/1.02 'Frank Ruhl Libre',Georgia,serif;margin:36px 0 22px;color:#2A3F8F}p{font-size:32px;line-height:1.3;color:#555A70;max-width:600px}
.tag{display:inline-block;margin-top:30px;background:#2A3F8F;color:#FFFFFF;font-weight:700;font-size:28px;padding:12px 22px;border-radius:6px}
.ph{width:300px;height:520px;border-radius:40px;background:#161A2E;padding:12px;margin-top:150px;align-self:flex-start;box-shadow:0 24px 60px rgba(22,26,46,.25)}.ph img{width:100%;border-radius:30px;display:block}</style></head>
<body><div class="t"><div class="brand">${icon}TorahTime</div><h1>${COPY[lang].title}</h1><p>${COPY[lang].sub}</p><span class="tag">${COPY[lang].tag}</span></div>
<div class="ph"><img src="${shot(lang)}"></div></body></html>`;

const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const lang of Object.keys(COPY)) {
  await p.setContent(page(lang), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(root, `og/${lang}.png`) });
  console.log(`ok og/${lang}.png`);
}
for (const [file, size] of [['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  const q = await browser.newPage({ viewport: { width: size, height: size } });
  await q.setContent(`<style>*{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${icon.replace('rx="224"', 'rx="0"')}`);
  await q.screenshot({ path: join(root, file) });
  console.log(`ok ${file}`);
}
await browser.close();
