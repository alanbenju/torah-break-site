# TorahTime · sitio

Landing (`/`, `/en/`, `/he/`), privacidad, términos y borrado de cuenta. Se publica en Vercel desde `main` en https://torahtime.app (DNS en Cloudflare). GitHub Pages (`alanbenju.github.io/torah-break-site`) solo redirige al dominio. Código de la app: repo privado `alanbenju/torah-break`.

- Capturas de la app en `img/` (`<pantalla>-<es|en|he>.webp`), sacadas de la build web real.
- Lista de espera: el formulario hace `POST /v1/waitlist` a la API (tabla `app.waitlist` en Supabase).
- Al publicar la app, completar `STORE` en `index.html` con las URLs de App Store y Google Play: el formulario se esconde y los CTA pasan a "Probá 7 días gratis".

## Cómo editar la landing
- La fuente es `src/landing.html` (textos en `T`, en los 3 idiomas). **No** edites `index.html`, `en/` ni `he/`: se generan.
- Después de cada cambio: `node scripts/build.mjs`. Hornea los textos en el HTML (SEO y motores de IA que no ejecutan JS) y arma por idioma title, description, canonical, hreflang, Open Graph y JSON-LD (Organization, MobileApplication, FAQPage).
- Páginas de parashá (SEO): `scripts/build.mjs` también genera `/parasha/<slug>/` (ES), `/en/parsha/<slug>/` (EN), los índices `/parasha/` y `/en/parsha/` y el `sitemap.xml`, desde `src/parashot.json`. Ese JSON (aliot, pesukim, fechas de lectura) se regenera con `cd scripts/parashot && npm install && node data.mjs <ruta a torah-break>`: toma los resúmenes de `src/parashot-text.json` y el contexto de cada aliá del repo de la app. Las fechas cubren ~14 meses; el navegador muestra siempre la próxima, pero hay que regenerar al menos una vez por año.
- Imágenes para compartir (`og/*.png`) e íconos PNG: `node scripts/og.mjs` (Playwright).

## Analytics
- **PostHog** (proyecto "TorahTime landing", US Cloud): visitas, fuentes, embudo, mapas de calor y grabaciones. Sin cookies (`persistence: memory`), así que no hay banner. Eventos propios: `cta_click`, `section_view`, `faq_open`, `waitlist_focus`, `waitlist_submit`, `waitlist_joined`, `waitlist_error`, `lang_switch`. Cada evento lleva `lang` y la atribución de la sesión (`tt_utmSource`, `tt_referrer`, `tt_landing`…).
- **Vercel Web Analytics y Speed Insights**: se activan en el panel de Vercel (proyecto `torahtime`).
- **Lista de espera**: cada alta guarda UTM, dominio de origen, página de entrada y el id anónimo de PostHog (`visitor_id`). Conversión por canal: `select coalesce(utm_source, referrer, 'directo') canal, count(*) from app.waitlist group by 1 order by 2 desc;`
- Campañas: usar `?utm_source=instagram&utm_medium=social&utm_campaign=<nombre>` en cada link que se publique.

## SEO y GEO
- Google Search Console y Bing Webmaster Tools: propiedad de dominio `torahtime.app` (cuenta de Alan).
- `sitemap.xml`, `robots.txt` (bots de IA permitidos), `llms.txt` (resumen para motores de IA) y clave IndexNow (`<clave>.txt` en la raíz). Cada día a las 12:30 UTC, `api/indexnow.js` (Vercel Cron) avisa a IndexNow las URLs del sitemap con `lastmod` de los últimos 2 días; para reenviar todo una vez: `/api/indexnow?days=30` (con `Authorization: Bearer $CRON_SECRET` si está configurado). Verificación de Ahrefs Webmaster Tools: archivo `ahrefs_<token>` en la raíz (no borrar).
- **Anti-pausa de Supabase** (plan gratis): `api/keepalive.js` + `crons` en `vercel.json`. Vercel Cron (Hobby, 1/día a las 12 UTC) lee un segmento de Torá por la API → actividad real en la base. Ver resultados en Vercel › proyecto `torahtime` › Logs (mensaje `keepalive`).

## Backoffice (`/admin`)
- `admin/index.html` (no la genera el build). Login con Supabase (Google o email + contraseña) usando la anon key; todo lo privilegiado lo hace la API (`/v1/admin/*`, service role solo en el servidor).
- Acceso: emails de `ADMIN_EMAILS` en la API (default `alanbenju@gmail.com`), confirmados en Supabase Auth.
- Muestra: resumen, prueba gratis → pago, mensual vs anual, usuarios por plan, cuentas (crear, dar/quitar Premium) y la lista de espera.
- `vercel.json`: `noindex`, `no-store` y CSP propia para `/admin/`.
