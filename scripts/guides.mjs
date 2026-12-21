// Guías de intención (SEO): una página por búsqueda concreta, en español e inglés.
// Contenido: src/guides.json. Se corre desde scripts/build.mjs, que agrega las URLs al sitemap.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, shell, crumbsLd, crumbsHtml, ctaHref, L, SITE } from './parashot-pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const G = JSON.parse(readFileSync(join(root, 'src/guides.json'), 'utf8'));

const UI = {
  es: { faq: 'Preguntas frecuentes', related: 'Seguí leyendo', home: 'Inicio', guides: 'Guías', btn: 'Conocé TorahTime', note: '7 días gratis · iPhone y Android', ctaH: 'Probá TorahTime', ctaP: 'Cuando pasás demasiado tiempo en las redes, TorahTime te propone dos minutos de Torá. Modo Shabat, parashá de la semana y texto en hebreo con traducción.' },
  en: { faq: 'Frequently asked questions', related: 'Keep reading', home: 'Home', guides: 'Guides', btn: 'Discover TorahTime', note: '7 days free · iPhone and Android', ctaH: 'Try TorahTime', ctaP: 'When you spend too long on social media, TorahTime offers two minutes of Torah instead. Shabbat mode, the weekly parsha and Hebrew text with translation.' },
};
/** Texto con links estilo markdown [texto](/ruta) (solo rutas internas). */
const rich = (s) => esc(s).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>');

function page(key, lang, today) {
  const g = G[key][lang]; const other = G[key][lang === 'es' ? 'en' : 'es']; const u = UI[lang];
  const crumbs = [[u.home, L[lang].home], [g.h1, g.path]];
  const related = [
    ...Object.keys(G).filter((k) => k !== key).map((k) => [G[k][lang].h1, G[k][lang].path]),
    [L[lang].crumbs[1], L[lang].hub],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': `${SITE}${g.path}#article`, headline: g.h1, description: g.desc, inLanguage: lang, url: SITE + g.path,
      image: `${SITE}/og/${lang}.png`, dateModified: today, author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` }, about: { '@id': `${SITE}/#app` } },
    { '@type': 'FAQPage', '@id': `${SITE}${g.path}#faq`, inLanguage: lang, mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumbsLd(crumbs),
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'TorahTime', alternateName: 'Torah Time', url: `${SITE}/`, logo: `${SITE}/icon-512.png` },
  ] };
  const sections = g.sections.map((s) => `<section class="prose"><h2>${esc(s.h)}</h2>${(s.p ?? []).map((x) => `<p>${rich(x)}</p>`).join('')}${s.ul ? `<ul>${s.ul.map((x) => `<li>${rich(x)}</li>`).join('')}</ul>` : ''}${s.ol ? `<ol>${s.ol.map((x) => `<li>${rich(x)}</li>`).join('')}</ol>` : ''}</section>`).join('\n');
  const body = `${crumbsHtml(crumbs)}
<article>
<h1>${esc(g.h1)}</h1>
<p class="lead">${rich(g.lead)}</p>
${sections}
<section class="cta"><h2>${u.ctaH}</h2><p>${esc(u.ctaP)}</p><a class="btn" href="${ctaHref(lang, key, 'guide')}">${u.btn}</a><p class="note">${u.note}</p></section>
<section class="faq"><h2>${u.faq}</h2>${g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${rich(a)}</p></details>`).join('')}</section>
<section><h2>${u.related}</h2><ul class="related">${related.map(([n, p]) => `<li><a href="${p}">${esc(n)}</a></li>`).join('')}</ul></section>
</article>`;
  return { path: g.path, html: shell({ lang, path: g.path, altPath: other.path, title: g.title, desc: g.desc, ld, body }) };
}

/** Escribe las guías y devuelve [{ alt: {es, en} }] para el sitemap. */
export function buildGuides(today) {
  const urls = [];
  for (const key of Object.keys(G)) {
    for (const lang of ['es', 'en']) {
      const { path, html } = page(key, lang, today);
      const f = join(root, path, 'index.html'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html);
    }
    urls.push({ alt: { es: G[key].es.path, en: G[key].en.path } });
  }
  console.log(`ok ${urls.length * 2} guías`);
  return urls;
}
export const GUIDES = G;
