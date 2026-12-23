// Fotografía la web de verdad (página + escena) en puntos del viaje y monta una hoja de contactos.
// Uso: node scripts/recorrido.mjs --en=portal:0,gigante:0.5 [--ruta /es/] [--talla 1280x720] [--salida hoja.png] [--url http://127.0.0.1:4321]
import { chromium } from '@playwright/test';
import { parseArgs } from 'node:util';
const { values: v } = parseArgs({ options: { en: { type: 'string', default: 'portal:0' }, ruta: { type: 'string', default: '/' }, talla: { type: 'string', default: '1280x720' }, salida: { type: 'string', default: '/tmp/recorrido.png' }, url: { type: 'string', default: 'http://127.0.0.1:4321' }, col: { type: 'string', default: '3' }, nivel: { type: 'string', default: '1' } } });
const [width, height] = v.talla.split('x').map(Number);
const nav = await chromium.launch({ channel: 'chrome' });
const pag = await nav.newPage({ viewport: { width, height } });
await pag.routeWebSocket(/.*/, () => {}); // sin recarga en caliente: otro archivo guardado no interrumpe la foto
pag.setDefaultTimeout(120_000);
let fallos = 0;
pag.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) { fallos++; console.log('ERROR', m.text().slice(0, 600)); } });
pag.on('pageerror', (e) => { fallos++; console.log('ERROR', e.message); });
await pag.goto(`${v.url}${v.ruta}?directo&nivel=${v.nivel}`, { waitUntil: 'load' });
const fotos = [];
for (const punto of v.en.split(',')) {
  const [id, p] = punto.split(':');
  await pag.evaluate(([id, p]) => {
    const el = document.querySelector(`[data-parada="${id}"]`), r = el.getBoundingClientRect(), a = r.top + scrollY;
    const solo = el === document.body, fin = solo ? document.documentElement.scrollHeight - innerHeight : a + r.height - innerHeight;
    // p < 0 y p > 1: de viaje entre escenas, a una pantalla de distancia.
    const y = p < 0 ? a + p * innerHeight : p > 1 ? fin + (p - 1) * innerHeight : a + (fin - a) * p;
    scrollTo({ top: Math.max(0, y), behavior: 'instant' });
    document.documentElement.removeAttribute('data-listo');
  }, [id, Number(p)]);
  await pag.waitForSelector('html[data-listo]', { timeout: 60_000 }).catch(() => { fallos++; console.log(`sin dibujar: ${punto}`); });
  await pag.waitForTimeout(500);
  fotos.push({ punto, png: (await pag.screenshot()).toString('base64') });
}
const col = Math.min(fotos.length, Number(v.col)), ancho = Math.min(width, Math.floor(1800 / col));
const hoja = await nav.newPage({ viewport: { width: ancho * col, height: 100 } });
await hoja.setContent(`<style>body{margin:0;background:#333;display:grid;grid-template-columns:repeat(${col},${ancho}px);gap:0;font:12px monospace;color:#fff}figure{margin:0;position:relative}img{width:100%;display:block}figcaption{position:absolute;left:4px;bottom:4px;background:#000a;padding:1px 4px}</style>${fotos.map((f) => `<figure><img src="data:image/png;base64,${f.png}"><figcaption>${f.punto}</figcaption></figure>`).join('')}`);
await hoja.screenshot({ path: v.salida, fullPage: true });
await nav.close();
console.log(`${v.salida} · ${fotos.length} fotos · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
