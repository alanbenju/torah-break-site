// Anti-pausa de Supabase (plan gratis): el proyecto se pausa tras 7 días sin actividad.
// Vercel Cron (plan Hobby: 1 vez por día, ver vercel.json) llama a esta función, que hace una lectura real
// a la base a través de la API (segmento de Torá) → cuenta como actividad. Sin costo y sin GitHub Actions.
const API = 'https://mgqqrqhilcrwusjayhmq.supabase.co/functions/v1/api';

module.exports = async function handler(req, res) {
  // Vercel firma las invocaciones del cron con CRON_SECRET (si está configurado); el resto no puede dispararlo.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });

  const started = Date.now();
  const checks = {};
  for (const [name, path] of [
    ['health', '/health'],
    ['db', '/v1/content/segment?ref=Genesis%201&offset=0&size=1&lang=es'],
  ]) {
    try {
      const r = await fetch(API + path, { headers: { 'cache-control': 'no-cache', 'user-agent': 'torahtime-keepalive' } });
      checks[name] = r.status;
    } catch (e) {
      checks[name] = String(e?.message ?? e);
    }
  }
  const ok = checks.health === 200 && checks.db === 200;
  console.log(JSON.stringify({ msg: 'keepalive', ok, checks, ms: Date.now() - started }));
  return res.status(ok ? 200 : 502).json({ ok, checks });
}
