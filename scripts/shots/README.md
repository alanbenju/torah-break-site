# Capturas de la landing y de las tiendas

Se sacan de la build web de la app (torah-break) con Playwright, con la API de Sefaria mockeada
(el sandbox no llega a sefaria.org): hebreo del WLC (dominio público, paquete `morphhb`),
español de `content/translations/es` y un fixture corto en inglés (Bereshit 41:53–42:17).
Fecha real del sistema: las capturas muestran la parashá/aliá que corresponda al mock (Miketz, aliá 4).

```bash
export REPO=~/torah-break NODE_PATH=$(npm root -g)   # playwright instalado
(cd $REPO && npm i && cd apps/mobile && npx expo export --platform web)
cd scripts/shots && npm i --no-save morphhb && node he.mjs node_modules/morphhb/wlc/Gen.xml he-genesis.json
# landing (585×996 → img/<pantalla>-<lang>.webp)
for l in es en he; do node capture.mjs out/landing-$l $l 390 664 1.5 home shield break calendar; done
# tiendas: pantallas crudas + marco con título
for l in es en; do node capture.mjs out/store-$l $l 430 932 3 home shield break calendar library yahrzeit; done
node frame.mjs es 1320 2868 ../../store-assets/ios-6.9/es   # App Store 6,9"
node frame.mjs es 1080 1920 ../../store-assets/android/es    # Google Play
node feature.mjs                                             # feature graphic 1024×500 (store/android)
```
Textos de los marcos: `COPY` en `frame.mjs`.
