// IndexNow: avisa a Bing (y a los buscadores que lo usan: ChatGPT search, Yandex, Seznam, Naver) qué páginas cambiaron.
// Vercel Cron (1 vez por día, ver vercel.json) lee el sitemap y manda solo las URLs con <lastmod> reciente.
// build.mjs pone la fecha del build en <lastmod>, así que cada deploy con cambios se avisa al día siguiente como máximo.
// La clave es pública por diseño: el archivo /<KEY>.txt en la raíz prueba que el sitio es nuestro.
const SITE = 'https://torahtime.app';
const KEY = '74a3103679a1f3e5664abed2216c6be7';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const DEFAULT_DAYS = 2;

function recentUrls(xml, days, now = Date.now()) {
  const since = now - days * 86400000;
  const urls = [];
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (loc && lastmod && Date.parse(lastmod) >= since) urls.push(loc);
  }
  return urls;
}

async function handler(req, res) {
  // Vercel firma las invocaciones del cron con CRON_SECRET (si está configurado); el resto no puede dispararlo.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });

  // ?days=N permite reenviar más historia (por ejemplo, la primera vez); tope de 400 días.
  const days = Math.min(Number(req.query?.days) || DEFAULT_DAYS, 400);
  try {
    const xml = await (await fetch(`${SITE}/sitemap.xml`, { headers: { 'cache-control': 'no-cache' } })).text();
    const urlList = recentUrls(xml, days).slice(0, 10000);
    if (!urlList.length) {
      console.log(JSON.stringify({ msg: 'indexnow', ok: true, sent: 0, days }));
      return res.status(200).json({ ok: true, sent: 0 });
    }
    const r = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'torahtime.app', key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
    });
    // 200 = recibido, 202 = recibido y clave pendiente de validar. 4xx = clave o URLs inválidas, 429 = demasiados envíos.
    const ok = r.status === 200 || r.status === 202;
    console.log(JSON.stringify({ msg: 'indexnow', ok, status: r.status, sent: urlList.length, days }));
    return res.status(ok ? 200 : 502).json({ ok, status: r.status, sent: urlList.length });
  } catch (e) {
    console.log(JSON.stringify({ msg: 'indexnow', ok: false, error: String(e?.message ?? e) }));
    return res.status(502).json({ ok: false });
  }
}

module.exports = handler;
module.exports.recentUrls = recentUrls;
