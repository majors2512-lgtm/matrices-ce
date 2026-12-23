#!/usr/bin/env python3
"""Genera apps-script/index.html (versión para Google Apps Script) a partir de ../index.html.
Uso: python3 apps-script/build.py   (desde la raíz del repo)
"""
import base64, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'index.html').read_text(encoding='utf-8')
PAGES = 'https://majors2512-lgtm.github.io/matrices-ce/'

def sub(old, new, s, count=1):
    if old not in s:
        sys.exit('No encontré el fragmento a reemplazar:\n' + old[:200])
    return s.replace(old, new, count)

def data_uri(name):
    return 'data:image/png;base64,' + base64.b64encode((root / name).read_bytes()).decode()

s = src
# Íconos de pestaña: Apps Script los pone con setFaviconUrl; se quitan los <link> relativos.
s = re.sub(r'<link rel="(icon|apple-touch-icon)"[^>]*>\n?', '', s)
# Logos incrustados (Apps Script no sirve archivos de imagen).
for f in ('logos-white.png', 'logos.png'):
    s = s.replace(f'src="{f}"', f'src="{data_uri(f)}"')
# Librería de PowerPoint: va en el archivo "pptx" del proyecto de Apps Script (se pide solo al descargar);
# GitHub Pages y los CDN quedan de respaldo.
s = sub("const PPTX_SRC=['vendor/pptxgen.bundle.js',", f"const PPTX_SRC=['{PAGES}vendor/pptxgen.bundle.js',", s)
s = sub("function loadPptx(i=0){return window.PptxGenJS?Promise.resolve():",
  "function loadPptxGAS(){return window.PptxGenJS?Promise.resolve():new Promise((ok,ko)=>google.script.run.withSuccessHandler(t=>{try{const sc=document.createElement('script');sc.textContent=t;document.head.appendChild(sc);window.PptxGenJS?ok():ko(new Error('lib'))}catch(e){ko(e)}}).withFailureHandler(ko).getLibPPT())}\n"
  "function loadPptx(i=0){if(i===0&&!window.PptxGenJS)return loadPptxGAS().catch(()=>loadPptx(1));return window.PptxGenJS?Promise.resolve():", s)
# Sin selector de diseño de la vista previa.
s = sub("if(!AUTH.clientId){$('lsw').style.display='flex';", "if(false){$('lsw').style.display='flex';", s)
# Botón Actualizar: vuelve a pedir los datos a Apps Script.
s = sub("""    if(!AUTH.clientId){const d=await fetch(DATA_URL,{cache:'no-store'}).then(r=>r.json());start(d)}
    else{let saved=null;try{saved=JSON.parse(sessionStorage.getItem('cm-tok')||'null')}catch(e){}
      if(saved&&saved.exp>Date.now())await loadLive(saved.t);else if(tokenClient)tokenClient.requestAccessToken({prompt:''});}""",
"""    await loadGAS();""", s)
# Abrir en Google Sheets: lo crea Apps Script en el Drive de quien lo pide.
i = s.index('function toSheets(){'); j = s.index("$('r-dl').addEventListener", i)
s = s[:i] + """function toSheets(){
  const w=window.open('about:blank','_blank');if(w)w.document.write('<p style="font:14px sans-serif;padding:20px">Creando el Google Sheet…</p>');
  const m=listMatrix(true),title=`Posteos CE · ${$('r-sub').textContent.split(' · ')[0]}`;
  google.script.run.withSuccessHandler(url=>{if(w)w.location.href=url;else window.open(url,'_blank')})
    .withFailureHandler(e=>{if(w)w.close();$('r-lsub').textContent='No se pudo crear el Google Sheet ('+(e&&e.message||e)+'). Prueba con "Descargar CSV".'})
    .crearSheet(m,title,[15,16],[8,9,10,11])}
""" + s[j:]
# Carga de datos: google.script.run en lugar del inicio de sesión con OAuth.
i = s.index("const gate=$('gate'),gerr=$('gerr');let tokenClient=null;")
j = s.index('\n}\n</script>', i)
s = s[:i] + """const gate=$('gate'),gerr=$('gerr');
function loadGAS(){return new Promise((ok,ko)=>google.script.run
  .withSuccessHandler(t=>{try{gate.style.display='none';start(parseSheet(JSON.parse(t)));ok()}catch(e){ko(e)}})
  .withFailureHandler(e=>{gate.style.display='flex';$('gmsg').textContent='No se pudieron cargar los datos.';gerr.textContent=(e&&e.message)||String(e);ko(e)})
  .getDatos())}
gate.style.display='flex';$('glogin').style.display='none';$('gmsg').textContent='Leyendo el Sheet…';
loadGAS().catch(()=>{});""" + s[j:]

out = root / 'apps-script' / 'index.html'
out.write_text(s, encoding='utf-8')
print(f'{out.relative_to(root)}: {len(s.encode()):,} bytes')
lib = (root / 'vendor' / 'pptxgen.bundle.js').read_text(encoding='utf-8')
(root / 'apps-script' / 'pptx.html').write_text(lib, encoding='utf-8')
print(f'apps-script/pptx.html: {len(lib.encode()):,} bytes')
