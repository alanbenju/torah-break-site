// Extrae Génesis (hebreo con nikud, sin teamim) del WLC (morphhb, dominio público) → he-genesis.json
import { readFileSync, writeFileSync } from 'node:fs';
const xml = readFileSync(process.argv[2], 'utf8');
const out = {};
const re = /<verse osisID="Gen\.(\d+)\.(\d+)">([\s\S]*?)<\/verse>/g;
let m;
while ((m = re.exec(xml))) {
  const [, c, v, body] = m;
  let s = '';
  const tok = /<w[^>]*>([^<]*)<\/w>|<seg type="x-maqqef">([^<]*)<\/seg>|<seg type="x-sof-pasuq">([^<]*)<\/seg>|<seg type="x-(?:pe|samekh)">[^<]*<\/seg>/g;
  let t, glue = false;
  while ((t = tok.exec(body))) {
    if (t[1] !== undefined) { s += (s && !glue ? ' ' : '') + t[1].replace(/\//g, ''); glue = false; }
    else if (t[2] !== undefined) { s += '־'; glue = true; }
    else if (t[3] !== undefined) { s += ':'; }
  }
  s = s.replace(/[֑-ֽ֯]/g, ''); // teamim y meteg fuera
  (out[c] ??= {})[v] = s.trim();
}
writeFileSync(process.argv[3], JSON.stringify(out));
console.log(Object.keys(out).length, 'capítulos;', out[41][53]);
