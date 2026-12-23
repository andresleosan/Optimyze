// Fotografía un astro del laboratorio (necesita `pnpm dev` en marcha) y monta una hoja de contactos.
// Uso: node scripts/foto.mjs <astro> --p=0,0.5,1 [--t 4] [--talla 960x540] [--nivel 2] [--vel 0] [--foco -1] [--salida /ruta/hoja.png]
// p de 0 a 1 = dentro de la escena; -1..0 = llegando; 1..2 = alejándose. Varios --t separados por comas: una fila por tiempo.
import { chromium } from '@playwright/test';
import { parseArgs } from 'node:util';
const { values: v, positionals: [astro] } = parseArgs({ allowPositionals: true, options: { p: { type: 'string', default: '0,0.5,1' }, t: { type: 'string', default: '4' }, talla: { type: 'string', default: '960x540' }, nivel: { type: 'string', default: '2' }, vel: { type: 'string', default: '0' }, foco: { type: 'string', default: '-1' }, salida: { type: 'string' }, url: { type: 'string', default: 'http://127.0.0.1:4321' } } });
const ps = v.p;
const [width, height] = v.talla.split('x').map(Number);
const salida = v.salida ?? `/tmp/universo-${astro}.png`;
const nav = await chromium.launch({ channel: 'chrome' });
const pag = await nav.newPage({ viewport: { width, height } });
await pag.routeWebSocket(/.*/, () => {}); // sin recarga en caliente: otro archivo guardado no interrumpe la foto
pag.setDefaultTimeout(120_000);
let fallos = 0;
pag.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|status of 404/.test(m.text())) { fallos++; console.log(m.type().toUpperCase(), m.text()); } });
pag.on('pageerror', (e) => { fallos++; console.log('ERROR', e.message); });
await pag.goto(`${v.url}/lab/?quieto&nivel=${v.nivel}${astro === 'cielo' ? '' : `&a=${astro}`}`);
await pag.waitForSelector('html[data-lab=listo]', { timeout: 90_000 });
const fotos = [];
for (const t of v.t.split(',')) for (const p of ps.split(',')) {
  const ms = await pag.evaluate(([p, t, vel, foco]) => window.foto(p, t, vel, foco), [p, t, v.vel, v.foco].map(Number));
  fotos.push({ p, t, ms: Math.round(ms), png: (await pag.screenshot()).toString('base64') });
}
const col = Math.min(ps.split(',').length, 3), ancho = Math.min(width, Math.floor(1800 / col));
await pag.setViewportSize({ width: ancho * col, height: 100 });
await pag.setContent(`<style>body{margin:0;background:#333;display:grid;grid-template-columns:repeat(${col},${ancho}px);font:12px monospace;color:#fff}figure{margin:0;position:relative}img{width:100%;display:block}figcaption{position:absolute;left:4px;bottom:4px;background:#000a;padding:1px 4px}</style>${fotos.map((f) => `<figure><img src="data:image/png;base64,${f.png}"><figcaption>p ${f.p} · t ${f.t} · ${f.ms} ms</figcaption></figure>`).join('')}`);
await pag.screenshot({ path: salida, fullPage: true });
await nav.close();
console.log(`${salida} · ${fotos.length} fotos · ${fallos} avisos · ms por fotograma: ${fotos.map((f) => f.ms).join(', ')}`);
process.exitCode = fallos ? 1 : 0;
