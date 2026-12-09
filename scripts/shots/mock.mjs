// Mock de la API de Sefaria para capturas (el proxy del sandbox bloquea sefaria.org).
// Hebreo: WLC (dominio público, vía morphhb). Español: traducción propia del repo. Inglés: fixture corto.
import { readFileSync } from 'node:fs';
const HERE = new URL('.', import.meta.url).pathname;
const he = JSON.parse(readFileSync(HERE + 'he-genesis.json', 'utf8'));
const en = JSON.parse(readFileSync(HERE + 'en-fixture.json', 'utf8'));
const es = JSON.parse(readFileSync(process.env.REPO + '/content/translations/es/Genesis.json', 'utf8')).chapters;
const pick = (src, c, v) => (Array.isArray(src) ? src[c - 1]?.[v - 1] : src[c]?.[v]) ?? '';
function range(ref, src) {
  const m = /(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?/.exec(ref);
  const c1 = +m[1], v1 = +m[2]; const c2 = m[3] ? +m[3] : m[4] ? c1 : c1; const v2 = m[4] ? +m[4] : m[3] ? 999 : (m[0].includes('-') ? 999 : v1);
  const cs = [];
  for (let c = c1; c <= c2; c++) { const vs = []; const last = c === c2 ? v2 : 999; for (let v = c === c1 ? v1 : 1; v <= last && he[c]?.[v]; v++) vs.push(pick(src, c, v)); cs.push(vs); }
  return cs.length === 1 ? cs[0] : cs;
}
// "Genesis 41:1-44:17" o "Genesis 41" (capítulo entero)
function norm(ref) { return /\d+:\d+/.test(ref) ? ref : ref.replace(/(\d+)$/, '$1:1-$1:999'); }
export async function installSefariaMock(page) {
  const aliyot = ['Genesis 41:1-14','Genesis 41:15-38','Genesis 41:39-52','Genesis 41:53-42:18','Genesis 42:19-43:15','Genesis 43:16-29','Genesis 43:30-44:17'];
  await page.route(/sefaria\.org\/api\//, (route) => {
    const u = new URL(route.request().url());
    const p = decodeURIComponent(u.pathname);
    const json = (b) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b) });
    if (p.endsWith('/calendars')) return json({ calendar_items: [{ title: { en: 'Parashat Hashavua' }, ref: 'Genesis 41:1-44:17', displayValue: { en: 'Miketz', he: 'מקץ' }, extraDetails: { aliyot } }] });
    if (p.includes('/texts/versions/')) return json([
      { versionTitle: 'TorahTime es', language: 'es', actualLanguage: 'es', license: 'CC-BY-SA' },
      { versionTitle: 'JPS 1917', language: 'en', actualLanguage: 'en', license: 'Public Domain' }]);
    if (p.includes('/v3/texts/')) {
      const ref = norm(p.split('/v3/texts/')[1]);
      const vs = u.searchParams.getAll('version');
      const versions = [{ language: 'he', actualLanguage: 'he', versionTitle: 'Miqra', text: range(ref, he) }];
      if (vs.some((v) => v.startsWith('spanish'))) versions.push({ language: 'es', actualLanguage: 'es', versionTitle: 'TorahTime es', text: range(ref, es) });
      if (vs.some((v) => v.startsWith('english'))) versions.push({ language: 'en', actualLanguage: 'en', versionTitle: 'JPS 1917', text: range(ref, en) });
      return json({ ref, versions });
    }
    console.log('sin mock:', p); return route.fulfill({ status: 404, body: '{}' });
  });
}
