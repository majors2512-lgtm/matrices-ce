/**
 * Dashboard "Desempeño de los posteos CE" como aplicación web de Google Apps Script.
 * Lee el Sheet SAMSUNG_CE_MENSUAL con los permisos de quien abre la liga.
 *
 * Implementar > Nueva implementación > Aplicación web:
 *   - Ejecutar como: "Usuario que accede a la aplicación web"
 *   - Quién tiene acceso: "Cualquier usuario de Ganem" (o "Cualquier usuario con cuenta de Google"
 *     si también debe entrar un correo fuera de @ganem.mx; la lista de abajo filtra quién entra).
 */
const CONFIG = {
  sheetId: '1l9JDgii4teeg86vNsAzNafEbkixMF_1zQBsOhME6sxY', // SAMSUNG_CE_MENSUAL
  pestana: 'Query_CE',
  rango: 'A1:BH',
  dominio: 'ganem.mx',               // correos de este dominio pueden entrar
  correosExtra: ['majo.rs2512@gmail.com'], // correos fuera del dominio que también pueden entrar
  favicon: 'https://majors2512-lgtm.github.io/matrices-ce/favicon-32.png'
};

// Columnas que usa el dashboard (se mandan solo estas para que cargue más rápido).
const COLUMNAS = ['Date', 'Platform', 'Categoría', 'Product', 'Formato', 'Campaign', 'Enlace permanente',
  'Descripción', 'Reach', 'Total Interactions', 'Duración', 'Video Views', 'Content Type', 'Week',
  'Type of creativity', 'Audience segment', 'Retention', 'ER', 'Organic/Paid', 'Comentarios', 'Phase',
  'Clics', 'Imagen', 'Shares', 'Impressions'];

function doGet() {
  const t = HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Desempeño de los posteos CE')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  try { t.setFaviconUrl(CONFIG.favicon); } catch (e) {}
  return t;
}

function revisarAcceso_() {
  const email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  const extra = CONFIG.correosExtra.map(function (c) { return c.toLowerCase(); });
  if (!email) throw new Error('No se pudo leer tu correo de Google. Abre la liga con tu cuenta de Ganem.');
  if (CONFIG.dominio && !email.endsWith('@' + CONFIG.dominio) && extra.indexOf(email) < 0) {
    throw new Error('Solo funciona con correos @' + CONFIG.dominio + '. Entraste como ' + email + '.');
  }
  return email;
}

/** Devuelve los datos de Query_CE como texto JSON (encabezados + filas, solo las columnas necesarias). */
function getDatos() {
  const email = revisarAcceso_();
  let hoja;
  try {
    hoja = SpreadsheetApp.openById(CONFIG.sheetId).getSheetByName(CONFIG.pestana);
  } catch (e) {
    throw new Error('Tu cuenta ' + email + ' no tiene acceso al Sheet. Pide que te lo compartan.');
  }
  if (!hoja) throw new Error('No se encontró la pestaña ' + CONFIG.pestana + ' en el Sheet.');
  const v = hoja.getRange(CONFIG.rango).getDisplayValues();
  if (!v.length || !String(v[0][0]).trim()) {
    throw new Error('La pestaña ' + CONFIG.pestana + ' está vacía. Revisa que la celda A1 tenga su fórmula.');
  }
  const h = v[0].map(function (x) { return String(x).trim(); });
  const idx = COLUMNAS.map(function (c) { return h.indexOf(c); }).filter(function (i) { return i >= 0; });
  const out = [];
  for (let r = 0; r < v.length; r++) {
    const fila = v[r];
    if (r > 0 && !fila[0] && !fila[1]) continue; // filas vacías
    out.push(idx.map(function (i) { return fila[i]; }));
  }
  return JSON.stringify(out);
}

/** Devuelve la librería de PowerPoint (archivo "pptx" del proyecto) para el botón Descargar PPT. */
function getLibPPT() {
  revisarAcceso_();
  return HtmlService.createHtmlOutputFromFile('pptx').getContent();
}

/** Crea un Google Sheet nuevo en el Drive de quien lo pide con el listado de posteos. */
function crearSheet(matriz, titulo, colPct, colNum) {
  revisarAcceso_();
  const ss = SpreadsheetApp.create(titulo || 'Posteos CE');
  const sh = ss.getSheets()[0];
  sh.setName('Posteos');
  if (!matriz.length) return ss.getUrl();
  const nc = matriz[0].length, nr = matriz.length;
  const filas = matriz.map(function (f) { while (f.length < nc) f.push(''); return f.slice(0, nc); });
  sh.getRange(1, 1, nr, nc).setValues(filas);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, nc).setFontWeight('bold').setBackground('#e3f2fd');
  if (nr > 1) {
    (colPct || []).forEach(function (c) { sh.getRange(2, c + 1, nr - 1, 1).setNumberFormat('0.00%'); });
    (colNum || []).forEach(function (c) { sh.getRange(2, c + 1, nr - 1, 1).setNumberFormat('#,##0'); });
  }
  sh.autoResizeColumns(1, nc);
  return ss.getUrl();
}
