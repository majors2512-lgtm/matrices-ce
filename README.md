# Matrices de desempeño CE · IG y TikTok

Dashboard estático (GitHub Pages) con las matrices de cuadrantes del reporte anual:
- **Instagram Feed:** Alcance (0–20,000, corte 10,000) vs ER (0–10%, corte 5%)
- **TikTok:** Views (0–6,000, corte 3,000) vs VTR (0–50%, corte 25%)

Filtros: división, periodo (semana, mes, últimos 2 o 3 meses, total), tipo de contenido, campaña, tipo de creatividad y audience segment. Cada punto abre su posteo.

## Datos en vivo con login de Google
El repo solo tiene código. Al entrar, la página pide iniciar sesión con Google y lee la pestaña `Query_CE` del Sheet SAMSUNG_CE_MENSUAL con los permisos de quien entra. **La seguridad la pone Google:** el Sheet debe estar compartido solo con el equipo (no "cualquiera con el link").

Configuración en `index.html`, bloque `AUTH`:
- `clientId`: ID de cliente OAuth de Google Cloud (tipo "Aplicación web"), con el link de GitHub Pages en "Orígenes de JavaScript autorizados".
- `domain`: dominio de correo permitido (vacío = cualquiera con acceso al Sheet).
- `emails`: correos extra permitidos fuera del dominio (quedan visibles en el código).
- `from` / `to`: ventana de fechas (vacío = todas).

Con `clientId` vacío, la página usa `data.json` (solo para pruebas locales; no subir datos al repo público).

## Divisiones
DA = Fridges, Washers, Stoves, Dishwasher, Vacuums, WindFree, One DA · VD = Screens, Sound devices · MNT = Displays · One CE = One CE
