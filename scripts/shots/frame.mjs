import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync, mkdirSync } from 'node:fs';
const F = (p) => 'data:font/ttf;base64,' + readFileSync(p).toString('base64');
const serif = F(process.env.REPO + '/node_modules/@expo-google-fonts/frank-ruhl-libre/700Bold/FrankRuhlLibre_700Bold.ttf');
const sans = F(process.env.REPO + '/node_modules/@expo-google-fonts/assistant/500Medium/Assistant_500Medium.ttf');
const icon = 'data:image/png;base64,' + readFileSync(process.env.REPO + '/apps/mobile/assets/icon.png').toString('base64');
const COPY = {
  es: [
    ['shield', 'Cuando las redes te atrapan', 'Antes de seguir, 5 pesukim de la parashá'],
    ['break', 'Dos minutos de Torá', 'En hebreo y en español, y tus apps quedan libres'],
    ['home', 'La aliá de cada día', 'En 3 o 4 breaks llegás al Shabat con la parashá leída'],
    ['calendar', 'Tu semana judía', 'La aliá de cada día, velas de Shabat y fiestas'],
    ['library', 'Leé cuando quieras', 'Torá, Tehilim y Pirkei Avot, con tu marcador'],
    ['yahrzeit', 'Iortzait', 'Un recuerdo que vuelve cada año, con estudio en su memoria'],
  ],
  en: [
    ['shield', 'When social media pulls you in', 'First, 5 verses of the weekly parasha'],
    ['break', 'Two minutes of Torah', 'In Hebrew with translation, then your apps open up'],
    ['home', 'One aliyah a day', '3 or 4 breaks a day and you reach Shabbat with the parasha read'],
    ['calendar', 'Your Jewish week', 'Each day’s aliyah, Shabbat candles and holidays'],
    ['library', 'Read anytime', 'Torah, Tehillim and Pirkei Avot, with your bookmark'],
    ['yahrzeit', 'Yahrzeit', 'A reminder every year, with study in their memory'],
  ],
};
const [lang, W, H, out] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5]];
mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: W, height: H } });
let i = 0;
for (const [shot, title, sub] of COPY[lang]) {
  i++;
  const img = 'data:image/png;base64,' + readFileSync(`out/store-${lang}/${shot}.png`).toString('base64');
  const u = W / 1320; // escala relativa al lienzo de 6,9"
  const phoneW = Math.round(W * 0.78);
  await page.setContent(`<!doctype html><html><head><style>
  @font-face{font-family:S;src:url(${serif})} @font-face{font-family:A;src:url(${sans})}
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#2A3F8F;}
  body{background:radial-gradient(120% 70% at 50% 0%, #3A52A8 0%, #2A3F8F 55%, #1F2F6E 100%);display:flex;flex-direction:column;align-items:center;}
  .t{font-family:S;color:#F7F6F2;font-size:${112*u}px;line-height:1.08;text-align:center;margin:${150*u}px ${90*u}px 0;letter-spacing:-0.5px}
  .s{font-family:A;color:#D9DEF0;font-size:${54*u}px;line-height:1.3;text-align:center;margin:${36*u}px ${120*u}px 0}
  .p{margin-top:${90*u}px;width:${phoneW}px;border-radius:${70*u}px;overflow:hidden;box-shadow:0 ${40*u}px ${120*u}px rgba(8,14,40,.45);border:${14*u}px solid #11193d;background:#11193d}
  .p img{display:block;width:100%;border-radius:${56*u}px}
  </style></head><body><div class="t">${title}</div><div class="s">${sub}</div><div class="p"><img src="${img}"></div></body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${String(i).padStart(2,'0')}-${shot}.png` });
}
await b.close();
