# Dashboard en Google (Apps Script)

Versión del dashboard que vive en la cuenta de Google de Ganem, sin GitHub Pages ni Client ID.
Lee el Sheet SAMSUNG_CE_MENSUAL (pestaña Query_CE) en vivo, con los permisos de quien abre la liga.

Archivos:
- `Codigo.gs`: código del servidor (lee el Sheet, revisa el correo, crea el Sheet de descarga).
- `pptx.html`: librería para "Descargar PPT" (copia de `vendor/pptxgen.bundle.js`, la genera `build.py`).
- `index.html`: el dashboard. **No se edita a mano**: se genera con `python3 apps-script/build.py`
  a partir del `index.html` principal, así los cambios del dashboard sirven para las dos versiones.

## Instalación (una sola vez)
1. Entra a https://script.google.com con la cuenta de Ganem y crea un **Proyecto nuevo**. Ponle de nombre "Dashboard CE".
2. En `Código.gs` borra todo y pega el contenido de `Codigo.gs`.
3. Junto a "Archivos" da clic en **+ → HTML**, nómbralo `index` (sin .html) y pega el contenido de `index.html`.
4. Otra vez **+ → HTML**, nómbralo `pptx` y pega el contenido de `pptx.html`. Los nombres van en minúsculas.
5. Guarda (Cmd+S).
6. **Implementar → Nueva implementación** → engrane → **Aplicación web**.
   - Ejecutar como: **Usuario que accede a la aplicación web**.
   - Quién tiene acceso: **Cualquier usuario de Ganem** (o "Cualquier usuario con cuenta de Google" si debe entrar un correo de fuera; la lista `correosExtra` de `Codigo.gs` limita quién entra).
7. **Implementar**, autoriza los permisos y copia la **URL de la aplicación web**. Esa es la liga del dashboard.

## Publicar un cambio sin cambiar la liga
Pega el nuevo `index.html` (o `Codigo.gs`), guarda y ve a **Implementar → Gestionar implementaciones →
lápiz → Versión: Nueva versión → Implementar**.

## Quién puede verlo
Cada persona necesita: correo @ganem.mx (o estar en `correosExtra`) y acceso de lectura al Sheet.
