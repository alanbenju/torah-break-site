// Páginas de parashá (SEO): una por parashá en español e inglés + un índice por idioma con "la parashá de esta semana".
//   /parasha/<slug-es>/ · /en/parsha/<slug-en>/ · /parasha/ · /en/parsha/
// Datos: src/parashot.json (generado por scripts/parashot/data.mjs). Sin dependencias.
// Se corre desde scripts/build.mjs, que después arma el sitemap con las URLs que devuelve.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Google corta la descripción cerca de los 155 caracteres: sumamos el cierre solo si entra y, si el resumen
// solo ya es largo, lo cortamos en la última palabra completa.
const DESC_MAX = 155;
function clampDesc(summary, tail) {
  if (summary.length + 1 + tail.length <= DESC_MAX) return `${summary} ${tail}`;
  if (summary.length <= DESC_MAX) return summary;
  return summary.slice(0, summary.lastIndexOf(' ', DESC_MAX - 1)).replace(/[,;:.]$/, '') + '…';
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://torahtime.app';
const { parashot: P } = JSON.parse(readFileSync(join(root, 'src/parashot.json'), 'utf8'));
const tpl = readFileSync(join(root, 'src/landing.html'), 'utf8');
const LOGO = tpl.match(/<symbol id="logo"[\s\S]*?<\/symbol>/)[0];
const POSTHOG = tpl.match(/const POSTHOG_KEY = '([^']+)'/)[1];

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const BOOKS = {
  es: { Genesis: 'Génesis', Exodus: 'Éxodo', Leviticus: 'Levítico', Numbers: 'Números', Deuteronomy: 'Deuteronomio', Isaiah: 'Isaías', 'I Kings': '1 Reyes', 'II Kings': '2 Reyes', Malachi: 'Malaquías', Hosea: 'Oseas', Obadiah: 'Abdías', Amos: 'Amós', Ezekiel: 'Ezequiel', Jeremiah: 'Jeremías', Judges: 'Jueces', 'I Samuel': '1 Samuel', 'II Samuel': '2 Samuel', Zechariah: 'Zacarías', Joshua: 'Josué', Micah: 'Miqueas' },
  en: { 'I Kings': '1 Kings', 'II Kings': '2 Kings', 'I Samuel': '1 Samuel', 'II Samuel': '2 Samuel' },
};
const HEBOOK = { Genesis: 'Bereshit', Exodus: 'Shemot', Leviticus: 'Vaikrá', Numbers: 'Bamidbar', Deuteronomy: 'Devarim' };
const HEBOOK_EN = { Genesis: 'Bereshit', Exodus: 'Shemot', Leviticus: 'Vayikra', Numbers: 'Bamidbar', Deuteronomy: 'Devarim' };
const book = (b, lang) => BOOKS[lang][b] ?? b;
/** "Genesis 11:1-11:32" → "Génesis 11:1–32"; varios tramos separados por coma. */
function fmtRef(ref, lang) {
  const m = ref.match(/^(.*?)\s(\d.*)$/);
  const parts = m[2].split(/,\s*/).map((r) => {
    const [a, b] = r.split('-');
    if (!b) return a;
    const [ca] = a.split(':'); const [cb, vb] = b.includes(':') ? b.split(':') : [ca, b];
    return `${a}–${cb === ca ? vb : `${cb}:${vb}`}`;
  });
  return `${book(m[1], lang)} ${parts.join(', ')}`;
}

const L = {
  es: {
    lang: 'es', locale: 'es-AR', home: '/', hub: '/parasha/', page: (p) => `/parasha/${p.slugEs}/`,
    name: (p) => p.name.es,
    title: (p) => `Parashat ${p.name.es}: resumen, aliot y fecha | TorahTime`,
    desc: (p) => clampDesc(p.summary.es, 'Las 7 aliot y la fecha de lectura.'),
    hubTitle: 'Parashá de la semana: las 54 parashiot con sus aliot | TorahTime',
    hubDesc: 'Cuál es la parashá de esta semana, cuándo se lee cada una en la diáspora y en Israel, y el resumen de las 54 parashiot de la Torá dividido en sus 7 aliot.',
    crumbs: ['Inicio', 'Parashá de la semana'],
    meaning: 'Significa', verses: 'pesukim', haftara: 'Haftará (ashkenazí)', bookOf: 'Libro de',
    when: 'Cuándo se lee', diaspora: 'Diáspora', israel: 'Israel', together: 'junto con', notThisYear: 'No hay lectura de Shabat en los próximos meses.',
    simchat: 'Se lee en Simjat Torá', shminiIl: 'En Israel se lee en Sheminí Atzeret',
    aliyotH: 'Las 7 aliot: una por día',
    aliyotP: (p) => `La parashá se divide en siete aliot. Si leés una por día, de domingo a Shabat, terminás ${p.name.es} justo para el Shabat en que se lee en la sinagoga.`,
    days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'],
    aliya: 'Aliá',
    ctaH: 'Leé esta parashá de a 2 minutos',
    ctaP: 'TorahTime te propone un break de 5 pesukim cuando pasás demasiado tiempo en Instagram, TikTok o X. Tres o cuatro breaks completan la aliá del día, y en un año leés la Torá entera. Con modo Shabat y texto en hebreo con traducción.',
    ctaBtn: 'Conocé TorahTime', ctaNote: '7 días gratis · iPhone y Android',
    prev: 'Anterior', next: 'Siguiente', all: 'Todas las parashiot',
    thisWeek: 'Esta semana', thisWeekP: 'La parashá del próximo Shabat', diasporaNote: 'Fechas para la diáspora; en Israel a veces va una semana adelantada.',
    hubH1: 'Parashá de la semana', hubLead: 'La Torá se lee entera en un año, una parashá por Shabat. Acá tenés las 54, con un resumen propio, sus 7 aliot y la fecha en que se lee cada una.',
    bookH: (b) => `${HEBOOK[b]} (${book(b, 'es')})`, readOn: 'Se lee el', foot: 'Resúmenes y contexto de TorahTime. Fechas calculadas con Hebcal. Referencias según Sefaria.',
    other: 'English', otherHref: (p) => (p ? `/en/parsha/${p.slugEn}/` : '/en/parsha/'),
  },
  en: {
    lang: 'en', locale: 'en-US', home: '/en/', hub: '/en/parsha/', page: (p) => `/en/parsha/${p.slugEn}/`,
    name: (p) => p.name.en,
    title: (p) => `Parashat ${p.name.en}: summary, aliyot & date | TorahTime`,
    desc: (p) => clampDesc(p.summary.en, 'All 7 aliyot and the reading date.'),
    hubTitle: "Parsha of the week: this week's Torah portion | TorahTime",
    hubDesc: "This week's Torah portion, when each parsha is read in the Diaspora and in Israel, and a summary of all 54 parashiot split into their 7 aliyot.",
    crumbs: ['Home', 'Parsha of the week'],
    meaning: 'Means', verses: 'verses', haftara: 'Haftarah (Ashkenazi)', bookOf: 'Book of',
    when: 'When it is read', diaspora: 'Diaspora', israel: 'Israel', together: 'together with', notThisYear: 'No Shabbat reading in the coming months.',
    simchat: 'Read on Simchat Torah', shminiIl: 'In Israel it is read on Shemini Atzeret',
    aliyotH: 'The 7 aliyot: one a day',
    aliyotP: (p) => `The parsha is divided into seven aliyot. Read one a day, Sunday to Shabbat, and you finish ${p.name.en} in time for the Shabbat it is read in synagogue. This is the daily Chumash rhythm.`,
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbat'],
    aliya: 'Aliyah',
    ctaH: 'Read this parsha two minutes at a time',
    ctaP: 'TorahTime is a Jewish app that offers a 5-verse Torah break when you spend too long on Instagram, TikTok or X. Three or four breaks finish the day\'s aliyah, and in a year you read the whole Torah. With Shabbat mode and Hebrew text with translation.',
    ctaBtn: 'Discover TorahTime', ctaNote: '7 days free · iPhone and Android',
    prev: 'Previous', next: 'Next', all: 'All parashiot',
    thisWeek: 'This week', thisWeekP: "The parsha for the coming Shabbat", diasporaNote: 'Diaspora dates; Israel is sometimes one week ahead.',
    hubH1: 'Parsha of the week', hubLead: 'The Torah is read in full every year, one portion each Shabbat. Here are all 54 parashiot, with our own summary, their 7 aliyot and the date each one is read.',
    bookH: (b) => `${HEBOOK_EN[b]} (${b})`, readOn: 'Read on', foot: 'Summaries and context by TorahTime. Dates calculated with Hebcal. References follow Sefaria.',
    other: 'Español', otherHref: (p) => (p ? `/parasha/${p.slugEs}/` : '/parasha/'),
  },
};
for (const p of P) { p.slugEs = slugify(p.name.es); p.slugEn = slugify(p.key); }

const fmtDate = (iso, lang) => new Intl.DateTimeFormat(L[lang].locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
const fmtShort = (iso, lang) => new Intl.DateTimeFormat(L[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
const nameOf = (key, lang) => { const q = P.find((x) => x.key === key); return q ? L[lang].name(q) : key; };

const CSS = `:root{--primary:#2A3F8F;--on-primary:#fff;--primary-container:#E1E5F4;--on-primary-container:#1E2D6B;--bg:#F7F6F2;--surface:#fff;--sunken:#EEEDE7;--ink:#161A2E;--muted:#555A70;--border:#DCDDE6;--olive:#2D6236;--fd:'Frank Ruhl Libre',Georgia,serif;--fb:Assistant,system-ui,-apple-system,'Segoe UI',Arial,sans-serif;--r:6px;--gut:clamp(16px,5vw,48px)}
@media (prefers-color-scheme:dark){:root{--primary:#A9B8F0;--on-primary:#141A3D;--primary-container:#2A3570;--on-primary-container:#E1E5F4;--bg:#12152A;--surface:#1B2040;--sunken:#151933;--ink:#ECEDF5;--muted:#ADB2CC;--border:#2E3458;--olive:#8FC79A;color-scheme:dark}}
*,*::before,*::after{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 18px/1.6 var(--fb)}
a{color:var(--primary)}:focus-visible{outline:2px solid var(--primary);outline-offset:3px}
.wrap{max-width:820px;margin:0 auto;padding-inline:var(--gut)}h1,h2,h3{font-family:var(--fd);font-weight:700;line-height:1.15;margin:0}p{margin:0}
header{border-bottom:1px solid var(--border)}.nav{display:flex;align-items:center;gap:16px;min-height:64px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);font:900 22px var(--fd);margin-inline-end:auto}.nav a.l{color:var(--ink);font-weight:600;font-size:16px;text-decoration:none;white-space:nowrap}@media (max-width:480px){.brand{font-size:19px}.nav{gap:12px}.nav a.l{font-size:14px}}
nav.crumbs{font-size:15px;color:var(--muted);margin:28px 0 12px}nav.crumbs a{color:var(--muted)}nav.crumbs ol{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px}nav.crumbs li+li::before{content:"›";margin-inline-end:6px}
h1{font-size:clamp(34px,6vw,50px)}.he{font-family:var(--fd);font-size:28px;margin-top:6px;display:block;unicode-bidi:isolate;text-align:left}
.lead{font-size:20px;margin-top:16px}.facts{display:flex;flex-wrap:wrap;gap:6px 18px;color:var(--muted);font-size:16px;margin-top:14px}
section{margin-top:40px}h2{font-size:28px;margin-bottom:12px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:18px 20px}
.when{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.when b{display:block;font-size:15px;color:var(--muted);font-weight:600}
ol.aliyot{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:10px}ol.aliyot li{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:14px 18px}
.al-h{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-size:15px;color:var(--muted)}.al-h b{color:var(--ink);font-size:17px}
.cta{background:var(--primary-container);color:var(--on-primary-container);border-radius:12px;padding:24px}.cta h2{font-size:26px}.cta p{margin-top:8px}
.btn{display:inline-flex;align-items:center;min-height:52px;padding-inline:24px;border-radius:var(--r);background:var(--primary);color:var(--on-primary);font:700 17px var(--fb);text-decoration:none;margin-top:16px}.note{font-size:15px;margin-top:8px;opacity:.85}
.pn{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}.pn a{text-decoration:none;font-weight:600}
.hub-list{columns:2 220px;column-gap:28px;padding:0;list-style:none;margin:0}.hub-list li{break-inside:avoid;padding:4px 0}.hub-list a{font-weight:600;text-decoration:none}.hub-list span{color:var(--muted);font-size:15px;display:block}.hub-list span.h{display:inline;margin-inline-start:6px;font-family:var(--fd);font-size:17px}
.week{border:2px solid var(--primary)}.week .tag{font-size:14px;font-weight:700;color:var(--olive);text-transform:none}
.prose p+p,.prose p+ul,.prose ul+p{margin-top:12px}.prose ul,.prose ol{padding-inline-start:22px;margin:8px 0 0}.prose li+li{margin-top:6px}.faq details{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px 18px;margin-top:10px}.faq summary{font-weight:700;cursor:pointer}.faq details p{margin-top:8px}.related{display:grid;gap:8px;padding:0;list-style:none}.related a{font-weight:600}
footer{margin-top:56px;border-top:1px solid var(--border);padding:24px 0;color:var(--muted);font-size:15px}footer .wrap{display:flex;flex-wrap:wrap;gap:8px 20px}`;

function analytics() {
  return `<script>if(!navigator.webdriver){!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register get_distinct_id".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
posthog.init('${POSTHOG}',{api_host:'https://us.i.posthog.com',persistence:'memory',person_profiles:'identified_only',capture_pageview:true,capture_pageleave:true,autocapture:true});posthog.register({lang:document.documentElement.lang,section:'parasha'})}</script>
<script defer src="/_vercel/insights/script.js"></script><script defer src="/_vercel/speed-insights/script.js"></script>`;
}

export function shell({ lang, path, altPath, title, desc, ld, body }) {
  const t = L[lang]; const url = SITE + path;
  const es = lang === 'es' ? path : altPath; const en = lang === 'en' ? path : altPath;
  return `<!doctype html>
<html lang="${lang}" dir="ltr">
<!-- Generado por scripts/parashot-pages.mjs. No editar a mano. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="es" href="${SITE}${es}">
<link rel="alternate" hreflang="en" href="${SITE}${en}">
<link rel="alternate" hreflang="x-default" href="${SITE}${en}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="article">
<meta property="og:site_name" content="TorahTime">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title.replace(/ \| TorahTime$/, ''))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/og/${lang}.png">
<meta property="og:locale" content="${lang === 'es' ? 'es_AR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/icon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700&family=Frank+Ruhl+Libre:wght@700;900&display=swap" rel="stylesheet">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><div class="wrap nav">
  <a class="brand" href="${t.home}"><svg width="30" height="30" aria-hidden="true"><use href="#logo"/></svg>TorahTime</a>
  <a class="l" href="${t.hub}">${esc(t.crumbs[1])}</a>
  <a class="l" href="${altPath}" hreflang="${lang === 'es' ? 'en' : 'es'}" lang="${lang === 'es' ? 'en' : 'es'}">${t.other}</a>
</div></header>
<main class="wrap">
${body}
</main>
<footer><div class="wrap"><span>© 2026 TorahTime</span><span>${esc(t.foot)}</span><a href="${t.home}">TorahTime</a><a href="/privacy.html">Privacidad · Privacy</a><a href="mailto:hola@torahtime.app">hola@torahtime.app</a></div></footer>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${LOGO}</svg>
${analytics()}
</body>
</html>
`;
}

export const crumbsLd = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
export const crumbsHtml = (items) => `<nav class="crumbs" aria-label="breadcrumb"><ol>${items.map(([n, p], i) => (i === items.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${p}">${esc(n)}</a></li>`)).join('')}</ol></nav>`;
export const ctaHref = (lang, slug, medium = 'parasha') => `${L[lang].home}?utm_source=torahtime.app&utm_medium=${medium}&utm_campaign=${slug}`;
export { L, SITE };

function datesHtml(p, lang) {
  const t = L[lang];
  if (p.key === 'Vezot Haberakhah') {
    const d = p.dates.diaspora[0]; const i = p.dates.israel[0];
    return `<div class="when"><div class="card"><b>${t.diaspora}</b>${d ? `${t.simchat}: ${esc(fmtDate(d.date, lang))}` : t.simchat}</div><div class="card"><b>${t.israel}</b>${i ? `${t.shminiIl}: ${esc(fmtDate(i.date, lang))}` : t.shminiIl}</div></div>`;
  }
  const cell = (label, list) => {
    if (!list.length) return `<div class="card"><b>${label}</b>${t.notThisYear}</div>`;
    const d = list[0];
    const w = d.with.length ? ` (${t.together} ${d.with.map((k) => nameOf(k, lang)).join(', ')})` : '';
    const all = esc(JSON.stringify(list.map((x) => [x.date, x.with.length ? ` (${t.together} ${x.with.map((k) => nameOf(k, lang)).join(', ')})` : ''])));
    return `<div class="card" data-dates="${all}"><b>${label}</b><time datetime="${d.date}">${esc(fmtDate(d.date, lang))}</time><span>${esc(w)}</span></div>`;
  };
  return `<div class="when">${cell(t.diaspora, p.dates.diaspora)}${cell(t.israel, p.dates.israel)}</div>`;
}

function parashaPage(p, lang, today) {
  const t = L[lang]; const path = t.page(p); const alt = L[lang === 'es' ? 'en' : 'es'].page(p);
  const i = P.indexOf(p); const prev = P[i - 1]; const next = P[i + 1];
  const crumbs = [[t.crumbs[0], t.home], [t.crumbs[1], t.hub], [`${t.name(p)}`, path]];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': `${SITE}${path}#article`, headline: `Parashat ${t.name(p)}`, alternativeHeadline: p.name.he, description: t.desc(p), inLanguage: lang,
      url: SITE + path, image: `${SITE}/og/${lang}.png`, dateModified: today, author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` },
      about: { '@type': 'CreativeWork', name: `Parashat ${p.name.en}`, alternateName: [p.name.he, `Parashat ${p.name.es}`, `Parsha ${p.name.en}`] } },
    crumbsLd(crumbs),
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'TorahTime', url: `${SITE}/`, logo: `${SITE}/icon-512.png` },
  ] };
  const facts = [
    `${t.bookOf} ${lang === 'es' ? `${HEBOOK[p.book]} (${book(p.book, 'es')})` : `${HEBOOK_EN[p.book]} (${p.book})`}`,
    fmtRef(p.ref, lang), `${p.verses} ${t.verses}`, p.haftara ? `${t.haftara}: ${fmtRef(p.haftara, lang)}` : '',
  ].filter(Boolean);
  const body = `${crumbsHtml(crumbs)}
<article>
<h1>Parashat ${esc(t.name(p))}<span class="he" lang="he" dir="rtl">${esc(p.name.he)}</span></h1>
<p class="lead">${esc(t.meaning)} “${esc(p.meaning[lang])}”. ${esc(p.summary[lang])}</p>
<p class="facts">${facts.map((f) => `<span>${esc(f)}</span>`).join('')}</p>
<section><h2>${t.when}</h2>${datesHtml(p, lang)}</section>
<section><h2>${t.aliyotH}</h2><p>${esc(t.aliyotP(p))}</p>
<ol class="aliyot">${p.aliyot.map((a) => `<li><div class="al-h"><b>${t.aliya} ${a.n} · ${t.days[a.n - 1]}</b><span>${esc(fmtRef(a.ref, lang))} · ${a.verses} ${t.verses}</span></div><p>${esc(a[lang])}</p></li>`).join('')}</ol></section>
<script>(function(){var t=new Date(),y=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');document.querySelectorAll('[data-dates]').forEach(function(c){var l=JSON.parse(c.dataset.dates),n=l.find(function(x){return x[0]>=y});if(!n)return;var e=c.querySelector('time');if(e.getAttribute('datetime')===n[0])return;e.setAttribute('datetime',n[0]);e.textContent=new Date(n[0]+'T12:00:00Z').toLocaleDateString('${t.locale}',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});c.querySelector('span').textContent=n[1]})})()</script>
<section class="cta"><h2>${t.ctaH}</h2><p>${esc(t.ctaP)}</p><a class="btn" href="${ctaHref(lang, p.slugEn)}">${t.ctaBtn}</a><p class="note">${t.ctaNote} · <a href="${lang === 'es' ? '/leer-la-tora-en-un-ano/' : '/en/read-the-torah-in-a-year/'}" style="color:inherit">${lang === 'es' ? 'Cómo leer la Torá en un año' : 'How to read the Torah in a year'}</a></p></section>
<section class="pn">${prev ? `<a href="${t.page(prev)}" rel="prev">← ${t.prev}: ${esc(t.name(prev))}</a>` : '<span></span>'}<a href="${t.hub}">${t.all}</a>${next ? `<a href="${t.page(next)}" rel="next">${t.next}: ${esc(t.name(next))} →</a>` : '<span></span>'}</section>
</article>`;
  return { path, html: shell({ lang, path, altPath: alt, title: t.title(p), desc: t.desc(p), ld, body }) };
}

function hubPage(lang, today) {
  const t = L[lang]; const path = t.hub; const alt = L[lang === 'es' ? 'en' : 'es'].hub;
  const crumbs = [[t.crumbs[0], t.home], [t.crumbs[1], path]];
  // Calendario de Shabatot (diáspora) para marcar la de esta semana en el navegador, sin rebuild.
  const sched = P.flatMap((p) => p.dates.diaspora.map((d) => [d.date, [p, ...d.with.map((k) => P.find((x) => x.key === k))].map((q) => [t.name(q), t.page(q)])]))
    .filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i).sort((a, b) => a[0].localeCompare(b[0]));
  const now = sched.find(([d]) => d >= today) ?? sched[0];
  const weekCard = now ? `<section class="card week" id="week" aria-live="polite"><p class="tag">${t.thisWeek}</p><h2 id="wk-name">${now[1].map(([n, h]) => `<a href="${h}">Parashat ${esc(n)}</a>`).join(' · ')}</h2><p>${t.thisWeekP}: <time id="wk-date" datetime="${now[0]}">${esc(fmtDate(now[0], lang))}</time>. ${t.diasporaNote}</p></section>` : '';
  const byBook = [...new Set(P.map((p) => p.book))];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': `${SITE}${path}#page`, name: t.hubTitle.replace(/ \| TorahTime$/, ''), description: t.hubDesc, inLanguage: lang, url: SITE + path, dateModified: today, publisher: { '@id': `${SITE}/#org` },
      mainEntity: { '@type': 'ItemList', numberOfItems: P.length, itemListElement: P.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + t.page(p), name: `Parashat ${t.name(p)}` })) } },
    crumbsLd(crumbs),
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'TorahTime', url: `${SITE}/`, logo: `${SITE}/icon-512.png` },
  ] };
  const body = `${crumbsHtml(crumbs)}
<h1>${t.hubH1}</h1>
<p class="lead">${esc(t.hubLead)}</p>
${weekCard ? `<div style="margin-top:28px">${weekCard}</div>` : ''}
${byBook.map((b) => `<section><h2>${esc(t.bookH(b))}</h2><ul class="hub-list">${P.filter((p) => p.book === b).map((p) => {
    const d = p.dates.diaspora[0];
    return `<li><a href="${t.page(p)}">${esc(t.name(p))}</a> <span class="h" lang="he" dir="rtl">${esc(p.name.he)}</span><span>${esc(p.meaning[lang])}${d ? ` · ${t.readOn} <time data-list="${esc(JSON.stringify(p.dates.diaspora.map((x) => x.date)))}" datetime="${d.date}">${esc(fmtShort(d.date, lang))}</time>` : ''}</span></li>`;
  }).join('')}</ul></section>`).join('\n')}
<section class="cta"><h2>${t.ctaH}</h2><p>${esc(t.ctaP)}</p><a class="btn" href="${ctaHref(lang, 'hub')}">${t.ctaBtn}</a><p class="note">${t.ctaNote}</p></section>
<script>(function(){var S=${JSON.stringify(sched.map(([d, l]) => [d, l]))};var t=new Date();var y=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');document.querySelectorAll('time[data-list]').forEach(function(e){var n=JSON.parse(e.dataset.list).find(function(x){return x>=y});if(n&&n!==e.getAttribute('datetime')){e.setAttribute('datetime',n);e.textContent=new Date(n+'T12:00:00Z').toLocaleDateString('${t.locale}',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}});var w=S.find(function(x){return x[0]>=y});if(!w)return;var n=document.getElementById('wk-name'),d=document.getElementById('wk-date');if(!n||d.getAttribute('datetime')===w[0])return;n.innerHTML=w[1].map(function(q){return '<a href="'+q[1]+'">Parashat '+q[0]+'</a>'}).join(' · ');d.setAttribute('datetime',w[0]);d.textContent=new Date(w[0]+'T12:00:00Z').toLocaleDateString('${t.locale}',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})})()</script>`;
  return { path, html: shell({ lang, path, altPath: alt, title: t.hubTitle, desc: t.hubDesc, ld, body }) };
}

/** Escribe todas las páginas y devuelve [{ path, alt: {es, en} }] para el sitemap. */
export function buildParashot(today) {
  rmSync(join(root, 'parasha'), { recursive: true, force: true });
  rmSync(join(root, 'en/parsha'), { recursive: true, force: true });
  const urls = [];
  const write = ({ path, html }) => { const f = join(root, path, 'index.html'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
  for (const lang of ['es', 'en']) {
    const h = hubPage(lang, today); write(h);
    for (const p of P) write(parashaPage(p, lang, today));
  }
  urls.push({ alt: { es: L.es.hub, en: L.en.hub } });
  for (const p of P) urls.push({ alt: { es: L.es.page(p), en: L.en.page(p) } });
  console.log(`ok ${P.length * 2 + 2} páginas de parashá`);
  return urls;
}
