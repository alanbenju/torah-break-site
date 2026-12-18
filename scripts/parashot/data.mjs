// Genera src/parashot.json: las 54 parashiot con sus 7 aliot, cantidad de pesukim, haftará,
// la línea de contexto de cada aliá (texto propio de TorahTime, del repo de la app) y las fechas de lectura.
// Uso (una vez por año, o si cambian los textos):
//   cd scripts/parashot && npm install && node data.mjs <ruta al repo torah-break>
// Lee packages/domain/src/aliyahContext.ts del repo de la app. Después: node scripts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HebrewCalendar, parshiot } from '@hebcal/core';
import { getLeyningForParsha, formatAliyahWithBook } from '@hebcal/leyning';

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, '..', '..');
const app = process.argv[2];
if (!app) throw new Error('Falta la ruta al repo torah-break');

// Contexto por aliá: [book, chapter, verse, es, en]
const src = readFileSync(join(app, 'packages/domain/src/aliyahContext.ts'), 'utf8');
const start = src.indexOf('= [', src.indexOf('ALIYAH_CONTEXT')) + 2;
const CONTEXT = JSON.parse(src.slice(start, src.indexOf('\n];', start) + 2).replace(/,\s*\]$/, ']'));
const ctxAt = (book, ch, v) => {
  let found = null;
  for (const e of CONTEXT) {
    if (e[0] !== book) continue;
    if (e[1] > ch || (e[1] === ch && e[2] > v)) break;
    found = e;
  }
  return found;
};

const TEXT = JSON.parse(readFileSync(join(site, 'src/parashot-text.json'), 'utf8'));
const slug = (en) => en.toLowerCase().replace(/'/g, '').replace(/\s+/g, '-');
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Fechas de lectura desde hoy hasta ~14 meses (Diáspora e Israel).
const from = new Date();
const to = new Date(from.getFullYear() + 1, from.getMonth() + 2, 1);
const dates = {};
const slot = (p) => (dates[p] ??= { diaspora: [], israel: [] });
for (const il of [false, true]) {
  for (const ev of HebrewCalendar.calendar({ start: from, end: to, sedrot: true, noHolidays: true, il })) {
    for (const p of ev.parsha) slot(p)[il ? 'israel' : 'diaspora'].push({ date: ymd(ev.getDate().greg()), with: ev.parsha.filter((x) => x !== p) });
  }
}
// Vezot Habrajá: Simjat Torá (Diáspora) y Sheminí Atzeret (Israel).
for (const il of [false, true]) {
  for (const ev of HebrewCalendar.calendar({ start: from, end: to, il })) {
    const d = ev.getDesc();
    if ((!il && d === 'Simchat Torah') || (il && d === 'Shmini Atzeret')) {
      slot('Vezot Haberakhah')[il ? 'israel' : 'diaspora'].push({ date: ymd(ev.getDate().greg()), with: [] });
    }
  }
}

const out = [...parshiot, 'Vezot Haberakhah'].map((en, i) => {
  const l = getLeyningForParsha([en]);
  const t = TEXT[en];
  if (!t) throw new Error(`Falta texto de ${en} en src/parashot-text.json`);
  const aliyot = ['1', '2', '3', '4', '5', '6', '7'].map((n) => {
    const a = l.fullkriyah[n];
    const [ch, v] = a.b.split(':').map(Number);
    const c = ctxAt(a.k, ch, v);
    return { n: Number(n), ref: formatAliyahWithBook(a), verses: a.v, es: c?.[3] ?? '', en: c?.[4] ?? '' };
  });
  return {
    key: en, slug: slug(en), index: i + 1, book: l.summary.split(' ')[0], ref: l.summary,
    name: { en, es: t[0], he: l.name.he }, meaning: { es: t[1], en: t[2] }, summary: { es: t[3], en: t[4] },
    verses: aliyot.reduce((s, a) => s + a.verses, 0), haftara: l.haftara ?? null, aliyot,
    dates: dates[en] ?? { diaspora: [], israel: [] },
  };
});
writeFileSync(join(site, 'src/parashot.json'), JSON.stringify({ generated: ymd(from), parashot: out }, null, 1) + '\n');
console.log(`ok src/parashot.json (${out.length} parashiot)`);
