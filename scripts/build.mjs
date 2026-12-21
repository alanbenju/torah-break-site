// Genera la landing estática por idioma desde src/landing.html:
//   index.html (es) · en/index.html · he/index.html
// Hornea los textos de T en el HTML (para buscadores y motores de IA que no ejecutan JS),
// y agrega por idioma: <title>, description, canonical, hreflang, Open Graph y datos estructurados (JSON-LD).
// Uso: node scripts/build.mjs   (sin dependencias). Correrlo después de cada cambio en src/landing.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildParashot } from './parashot-pages.mjs';
import { buildGuides } from './guides.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://torahtime.app';
const tpl = readFileSync(join(root, 'src/landing.html'), 'utf8');

const tStart = tpl.indexOf('const T = {');
const tEnd = tpl.indexOf('\n};', tStart);
if (tStart < 0 || tEnd < 0) throw new Error('No encontré const T en src/landing.html');
const T = new Function(`return ${tpl.slice(tStart + 'const T = '.length, tEnd + 2)}`)();

const PATHS = { es: '/', en: '/en/', he: '/he/' };
const META = {
  es: {
    locale: 'es_AR',
    title: 'TorahTime · Menos scroll. Más Torá. App de Torá para iPhone y Android',
    description: 'Cuando pasás demasiado tiempo en Instagram, TikTok o X, TorahTime te propone una pausa de dos minutos con la Torá. Modo Shabat, parashá de la semana y racha. 7 días gratis.',
    ogTitle: 'TorahTime · Menos scroll. Más Torá.',
    ogDescription: 'Cambiá el scroll de más por dos minutos de Torá. 7 días gratis.',
  },
  en: {
    locale: 'en_US',
    title: 'TorahTime · Less scrolling. More Torah. Torah app for iPhone and Android',
    description: 'When you spend too long on Instagram, TikTok or X, TorahTime offers a two-minute Torah break instead. Shabbat mode, weekly parasha and streaks. 7 days free.',
    ogTitle: 'TorahTime · Less scrolling. More Torah.',
    ogDescription: 'Swap extra scrolling for two minutes of Torah. 7 days free.',
  },
  he: {
    locale: 'he_IL',
    title: 'TorahTime · פחות גלילה. יותר תורה. אפליקציית תורה לאייפון ולאנדרואיד',
    description: 'כשאתם גוללים יותר מדי באינסטגרם, בטיקטוק או ב־X, ‏TorahTime מציעה הפסקה של שתי דקות עם התורה. מצב שבת, פרשת השבוע ורצף. 7 ימים בחינם.',
    ogTitle: 'TorahTime · פחות גלילה. יותר תורה.',
    ogDescription: 'במקום עוד גלילה, שתי דקות של תורה. 7 ימים בחינם.',
  },
};
const CHECK = '<svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const price = (s) => s.replace(/[^\d.,]/g, '').replace(',', '.');

function jsonLd(lang) {
  const d = T[lang]; const m = META[lang]; const url = SITE + PATHS[lang];
  const graph = [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'TorahTime', alternateName: ['Torah Time', 'TorahTime app'], url: `${SITE}/`, logo: `${SITE}/icon-512.png`, email: 'hola@torahtime.app' },
    { '@type': 'WebSite', '@id': `${SITE}/#web`, name: 'TorahTime', alternateName: 'Torah Time', url: `${SITE}/`, inLanguage: ['es', 'en', 'he'], publisher: { '@id': `${SITE}/#org` } },
    {
      '@type': 'MobileApplication', '@id': `${SITE}/#app`, name: 'TorahTime', alternateName: 'Torah Time', url, description: m.description,
      operatingSystem: 'iOS, Android', applicationCategory: 'LifestyleApplication', inLanguage: ['es', 'en', 'he'],
      image: `${SITE}/og/${lang}.png`, publisher: { '@id': `${SITE}/#org` },
      offers: [
        { '@type': 'Offer', name: d['plans.annual'], price: price(d['plans.annualPrice']), priceCurrency: 'USD', category: 'subscription' },
        { '@type': 'Offer', name: d['plans.monthly'], price: price(d['plans.monthlyPrice']), priceCurrency: 'USD', category: 'subscription' },
      ],
    },
    {
      '@type': 'WebPage', '@id': `${url}#page`, url, name: m.title, description: m.description, inLanguage: lang,
      isPartOf: { '@id': `${SITE}/#web` }, about: { '@id': `${SITE}/#app` }, primaryImageOfPage: `${SITE}/og/${lang}.png`,
    },
    {
      '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: lang,
      mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function head(lang) {
  const m = META[lang]; const url = SITE + PATHS[lang]; const img = `${SITE}/og/${lang}.png`;
  const alt = Object.keys(PATHS).map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${PATHS[l]}">`).join('\n');
  const ogAlt = Object.keys(META).filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${META[l].locale}">`).join('\n');
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    `<link rel="canonical" href="${url}">`,
    alt,
    `<link rel="alternate" hreflang="x-default" href="${SITE}/">`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="TorahTime">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(m.ogTitle)}">`,
    `<meta property="og:description" content="${esc(m.ogDescription)}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:locale" content="${m.locale}">`,
    ogAlt,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(m.ogTitle)}">`,
    `<meta name="twitter:description" content="${esc(m.ogDescription)}">`,
    `<meta name="twitter:image" content="${img}">`,
    `<script type="application/ld+json">${jsonLd(lang)}</script>`,
  ].join('\n');
}

function bake(lang) {
  const d = T[lang];
  let h = tpl;
  h = h.replace('<html lang="es" dir="ltr">', `<html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}">`);
  h = h.replace('<!-- Plantilla de la landing.', '<!-- Generado desde src/landing.html.');
  h = h.replace('<!--SEO-->', head(lang));
  const body = h.indexOf('<body');
  let top = h.slice(0, body); let rest = h.slice(body);
  const scriptAt = rest.indexOf('<script');
  let markup = rest.slice(0, scriptAt); const scripts = rest.slice(scriptAt);

  markup = markup.replace(/(<(\w+)\b[^>]*?\sdata-i="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g, (all, open, tag, key, close) => {
    if (!(key in d)) throw new Error(`Falta ${key} en ${lang}`);
    return open + esc(d[key]) + close;
  });
  markup = markup.replace(/(<\w+\b[^>]*?\sdata-i-ph="([^"]+)")/g, (all, open, key) => `${open} placeholder="${esc(d[key])}"`);
  markup = markup.replace(/alt="" data-i-alt="([^"]+)"/g, (all, key) => `alt="${esc(d[key])}" data-i-alt="${key}"`);
  markup = markup.replace(/<img data-shot="([^"]+)"/g, (all, shot) => `<img src="/img/${shot}-${lang}.webp" data-shot="${shot}"`);
  markup = markup.replace(/(<ul data-list="([^"]+)">)(<\/ul>)/g, (all, open, key, close) =>
    open + d[key].map((t) => `<li>${CHECK}<span>${esc(t)}</span></li>`).join('') + close);
  markup = markup.replace('<div id="faqList"></div>', `<div id="faqList">${d.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`);
  // CTA antes del lanzamiento: llevan al formulario. El JS los actualiza si hay tiendas.
  markup = markup.replace(/<a class="btn btn-primary" data-cta="(short|main)"( data-live-only)?><\/a>/g, (all, kind, liveOnly) =>
    `<a class="btn btn-primary" data-cta="${kind}"${liveOnly ? ' data-live-only hidden' : ''} href="#top" data-to-form>${esc(d[kind === 'short' ? 'cta.waitShort' : 'cta.wait'])}</a>`);
  if (!d['final.tr']) markup = markup.replace('<p class="tr" data-i="final.tr">', '<p class="tr" data-i="final.tr" hidden>');
  markup = markup.replace('<a data-parasha ', `<a href="${lang === 'es' ? '/parasha/' : '/en/parsha/'}" `);
  markup = markup.replace('<a data-guide ', `<a href="${lang === 'es' ? '/app-judia-para-dejar-las-redes/' : '/en/jewish-app-blocker/'}" `);
  markup = markup.replace(/data-lang="(es|en|he)" aria-pressed="(true|false)"/g, (all, l) => `data-lang="${l}" aria-pressed="${l === lang}"`);
  return top + markup + scripts;
}

for (const lang of Object.keys(PATHS)) {
  const out = join(root, PATHS[lang], 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, bake(lang));
  console.log(`ok ${PATHS[lang]}index.html`);
}

// Páginas de parashá y sitemap (con hreflang y la fecha de este build como lastmod).
const today = new Date().toISOString().slice(0, 10);
const parashot = buildParashot(today);
const guides = buildGuides(today);
const link = (alt) => Object.entries(alt).map(([l, p]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${p}"/>`).join('\n');
const entry = (loc, alt, xdef) => `  <url>\n    <loc>${SITE}${loc}</loc><lastmod>${today}</lastmod>${alt ? `\n${link(alt)}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${xdef}"/>` : ''}\n  </url>`;
const urls = [
  ...Object.values(PATHS).map((p) => entry(p, PATHS, '/')),
  ...guides.flatMap(({ alt }) => Object.values(alt).map((p) => entry(p, alt, alt.en))),
  ...parashot.flatMap(({ alt }) => Object.values(alt).map((p) => entry(p, alt, alt.en))),
  entry('/privacy.html'), entry('/terms.html'), entry('/delete-account.html'),
];
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`ok sitemap.xml (${urls.length} URLs)`);
