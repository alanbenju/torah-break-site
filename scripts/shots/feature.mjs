import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
const F = (p) => 'data:font/ttf;base64,' + readFileSync(p).toString('base64');
const icon = 'data:image/png;base64,' + readFileSync(process.env.REPO + '/apps/mobile/assets/icon.png').toString('base64');
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1024, height: 500 } });
for (const [l, t, s] of [['es','Menos scroll. Más Torá.','Breaks de 2 minutos con la parashá de la semana'],['en','Less scrolling. More Torah.','2-minute breaks with the weekly parasha']]) {
await page.setContent(`<style>@font-face{font-family:S;src:url(${F(process.env.REPO + '/node_modules/@expo-google-fonts/frank-ruhl-libre/700Bold/FrankRuhlLibre_700Bold.ttf')})}@font-face{font-family:A;src:url(${F(process.env.REPO + '/node_modules/@expo-google-fonts/assistant/500Medium/Assistant_500Medium.ttf')})}
body{margin:0;width:1024px;height:500px;background:radial-gradient(120% 120% at 20% 0%,#3A52A8,#2A3F8F 55%,#1F2F6E);display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box}
img{width:200px;height:200px;border-radius:44px;box-shadow:0 20px 60px rgba(8,14,40,.45)} h1{font-family:S;color:#F7F6F2;font-size:58px;line-height:1.05;margin:0 0 18px} p{font-family:A;color:#D9DEF0;font-size:28px;margin:0}</style>
<img src="${icon}"><div><h1>${t}</h1><p>${s}</p></div>`);
await page.waitForTimeout(300); await page.screenshot({ path: `store/android/feature-graphic-${l}.png` }); }
await b.close();
