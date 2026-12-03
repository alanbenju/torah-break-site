# TorahTime · sitio

Landing (`/`), privacidad, términos y borrado de cuenta. Se publica en Vercel desde `main` en https://torahtime.app (DNS en Cloudflare). GitHub Pages (`alanbenju.github.io/torah-break-site`) solo redirige al dominio. Código de la app: repo privado `alanbenju/torah-break`.

- Capturas de la app en `img/` (`<pantalla>-<es|en|he>.webp`), sacadas de la build web real.
- Lista de espera: el formulario hace `POST /v1/waitlist` a la API (tabla `app.waitlist` en Supabase).
- Al publicar la app, completar `STORE` en `index.html` con las URLs de App Store y Google Play: el formulario se esconde y los CTA pasan a "Probá 7 días gratis".
