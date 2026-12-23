#!/usr/bin/env node
// Comprobaciones antes de publicar. Trabaja sobre `dist/`: mira lo que de verdad se va a servir.
//   pnpm check:release            vista previa: tolera lo pendiente del dueño y lo lista
//   pnpm check:release --strict   producción: falla si queda algo pendiente
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { libras, precios } from '../src/textos/negocio.ts'; // Node 24 lee TypeScript sin compilar
import { rutaFicha, rutas } from '../src/textos/rutas.ts';

const estricto = process.argv.includes('--strict');
// Topes en kB gzip.
const TOPE_ENTRADA = 30; // JavaScript que carga la portada: sus <script> y lo que importan de forma estática
const TOPE_ASTROS = 160; // la suma de los astros, que se cargan por proximidad
const TOPE_HTML = 100; // cada página
const fallos = [];
const avisos = [];
const leer = (f) => readFileSync(f, 'utf8');
const kbGzip = (x) => gzipSync(x).length / 1024;
const texto = (html) => html.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').trim();
const archivos = (dir) =>
  readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? archivos(join(dir, n)) : [join(dir, n)]));

// 1. Un solo gestor de paquetes, con versión exacta.
for (const f of ['package-lock.json', 'yarn.lock']) if (existsSync(f)) fallos.push(`sobra ${f}: el proyecto usa pnpm`);
if (!/^pnpm@\d+\.\d+\.\d+$/.test(JSON.parse(leer('package.json')).packageManager ?? '')) fallos.push('packageManager sin versión exacta de pnpm');

if (!existsSync('dist/index.html')) {
  console.error('check:release: falta dist/. Ejecuta antes `pnpm build`.');
  process.exit(1);
}
const todos = archivos('dist');
const seguimientoHtml = 'dist/es/seguimiento/index.html';
const paginas = { en: leer('dist/index.html'), es: leer('dist/es/index.html') };

// 2. Las dos portadas existen, con su idioma, sus alternativas y su titular.
for (const [idioma, html] of Object.entries(paginas)) {
  for (const h of ['hreflang="en"', 'hreflang="es"', 'hreflang="x-default"', 'rel="canonical"'])
    if (!html.includes(h)) fallos.push(`portada ${idioma}: falta ${h}`);
  if (texto(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').length < 20) fallos.push(`portada ${idioma}: falta el titular`);
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) fallos.push(`portada ${idioma}: lleva noindex en el HTML`);
}

// 2b. Todas las páginas (salvo 404 y seguimiento): canonical, hreflang, un h1, título único, JSON-LD y sitemap.
const sitio = (leer('astro.config.mjs').match(/site:\s*'([^']+)'/)?.[1] ?? '').replace(/\/$/, '');
const sitemap = existsSync('dist/sitemap-0.xml') ? leer('dist/sitemap-0.xml') : '';
if (!sitemap) fallos.push('falta dist/sitemap-0.xml');
const atributo = (tag, n) => tag.match(new RegExp(`\\s${n}="([^"]*)"`))?.[1];
const enlaces = (html) => Array.from(html.matchAll(/<link\s[^>]*>/g), (m) => m[0]);
const alternativas = (html) =>
  Object.fromEntries(enlaces(html).filter((t) => atributo(t, 'rel') === 'alternate' && atributo(t, 'hreflang')).map((t) => [atributo(t, 'hreflang'), atributo(t, 'href')]));
const url = (f) => `${sitio}/${f.replace(/^dist\//, '').replace(/index\.html$/, '')}`;
const htmls = todos.filter((f) => f.endsWith('index.html') && f !== 'dist/404.html' && f !== seguimientoHtml);
const titulos = new Map();
// Tipos de datos estructurados por plantilla, además de LocalBusiness. Sin ruta: aviso de privacidad.
const TIPOS = {
  inicio: ['WebSite'], catalogo: ['BreadcrumbList', 'ItemList'], area: ['BreadcrumbList', 'Service'], servicio: ['BreadcrumbList', 'Service'],
  paquetes: ['BreadcrumbList', 'Service', 'Service', 'Service'], preguntas: ['BreadcrumbList'], contacto: ['BreadcrumbList', 'ContactPage'], nosotros: ['AboutPage', 'BreadcrumbList'],
};
const porUrl = new Map(rutas.flatMap((r) => ['en', 'es'].map((idioma) => [sitio + r.url[idioma], { r, idioma }])));
for (const u of porUrl.keys()) if (!htmls.some((f) => url(f) === u)) fallos.push(`falta la página ${u}`);
for (const f of htmls) {
  const html = leer(f);
  const propia = url(f);
  const canon = enlaces(html).map((t) => (atributo(t, 'rel') === 'canonical' ? atributo(t, 'href') : null)).find(Boolean);
  if (canon !== propia) fallos.push(`${f}: canonical ${canon ?? 'ausente'}, debería ser ${propia}`);
  const alt = alternativas(html);
  for (const h of ['en', 'es', 'x-default']) if (!alt[h]) fallos.push(`${f}: falta hreflang ${h}`);
  if (alt.en && alt.es) {
    const otra = join('dist', (propia === alt.en ? alt.es : alt.en).replace(sitio, ''), 'index.html');
    const reciproca = existsSync(otra) ? alternativas(leer(otra)) : {};
    if (reciproca.en !== alt.en || reciproca.es !== alt.es) fallos.push(`${f}: hreflang sin reciprocidad con su alternativa`);
  }
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fallos.push(`${f}: ${h1} etiquetas h1, debe haber una`);
  const titulo = texto(html.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? '');
  if (titulo.length > 60) fallos.push(`${f}: title de ${titulo.length} caracteres, tope 60`);
  const descripcion = texto(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  if (!descripcion || descripcion.length > 160) fallos.push(`${f}: descripción de ${descripcion.length} caracteres, entre 1 y 160`);
  if (kbGzip(html) > TOPE_HTML) fallos.push(`${f}: ${kbGzip(html).toFixed(1)} kB de HTML gzip, tope ${TOPE_HTML}`);
  if (!titulo) fallos.push(`${f}: falta title`);
  else if (titulos.has(titulo)) fallos.push(`${f}: title repetido con ${titulos.get(titulo)}`);
  else titulos.set(titulo, f);
  const { r, idioma } = porUrl.get(propia) ?? {};
  let grafo = [];
  try {
    grafo = JSON.parse(html.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '')['@graph'];
  } catch {
    fallos.push(`${f}: JSON-LD ausente o que no es JSON válido`);
  }
  const tipos = grafo.map((x) => x['@type']).sort().join(', ');
  const deben = ['LocalBusiness', ...(r ? TIPOS[r.tipo] : ['BreadcrumbList'])].sort().join(', ');
  if (tipos !== deben) fallos.push(`${f}: JSON-LD con ${tipos || 'nada'}, debería llevar ${deben}`);
  if (r?.tipo === 'paquetes') {
    const enDatos = grafo.filter((x) => x['@type'] === 'Service').map((x) => x.offers?.priceSpecification.map((e) => `${e.price} ${e.priceCurrency}`).join(' + ') ?? 'sin precio');
    const { primero, segundo } = precios;
    const reales = [`${primero.unico} GBP`, `${segundo.arranque} GBP + ${segundo.mes} GBP`, 'sin precio'];
    if (enDatos.join() !== reales.join()) fallos.push(`${f}: precios del JSON-LD (${enDatos}) distintos de negocio.ts (${reales})`);
  }
  if (r?.tipo === 'paquetes' || r?.tipo === 'inicio')
    for (const n of [precios.primero.unico, precios.segundo.arranque, precios.segundo.mes])
      if (!texto(html).includes(libras(n, idioma))) fallos.push(`${f}: no se ve el precio ${libras(n, idioma)}`);
  if (r?.tipo === 'catalogo') {
    const cuerpo = html.match(/<main[\s\S]*<\/main>/)[0]; // el pie enlaza páginas, no servicios
    for (const { id } of rutas.flatMap((x) => x.fichas)) if (!cuerpo.includes(`href="${rutaFicha(id, idioma)}"`)) fallos.push(`${f}: falta el servicio ${id}`);
  }
  if (!sitemap.includes(`<loc>${propia}</loc>`)) fallos.push(`${f}: ${propia} no está en sitemap-0.xml`);
}

// 2b bis. Un id repetido manda los enlaces a la primera copia.
for (const f of todos.filter((f) => f.endsWith('.html'))) {
  const vistos = new Set();
  for (const [, id] of leer(f).matchAll(/\sid="([^"]+)"/g)) {
    if (vistos.has(id)) fallos.push(`${f}: id repetido «${id}»`);
    vistos.add(id);
  }
}

// 2c. Los enlaces internos y sus anclas existen.
const ids = new Map();
const redirigidas = new Set(leer('dist/_redirects').split('\n').map((l) => l.trim().split(/\s+/)[0]));
for (const f of todos.filter((f) => f.endsWith('.html'))) {
  const rotos = new Set();
  for (const [, destino] of leer(f).matchAll(/\s(?:href|src)="([/#][^"]*)"/g)) {
    const [camino, ancla] = texto(destino).split('#');
    const ruta = camino.split('?')[0];
    const meta = !ruta ? f : join('dist', ruta.endsWith('/') ? `${ruta}index.html` : ruta);
    if (!existsSync(meta)) {
      if (!redirigidas.has(ruta) && f !== seguimientoHtml) rotos.add(destino);
    } else if (ancla) {
      if (!ids.has(meta)) ids.set(meta, new Set(Array.from(leer(meta).matchAll(/\sid="([^"]+)"/g), (m) => m[1])));
      if (!ids.get(meta).has(decodeURIComponent(ancla))) rotos.add(destino);
    }
  }
  for (const d of rotos) fallos.push(`${f}: enlace roto ${d}`);
}
const robots = leer('public/robots.txt').match(/^Sitemap:\s*(\S+)/m)?.[1];
if (robots !== `${sitio}/sitemap-index.xml`) fallos.push(`public/robots.txt: Sitemap ${robots ?? 'ausente'}, debería ser ${sitio}/sitemap-index.xml`);

// 3. La regla noindex solo afecta a la vista previa (pages.dev), nunca al dominio propio.
const reglas = leer('dist/_headers').split(/\n\s*\n/).filter((r) => r.includes('noindex'));
if (reglas.length !== 2 || !reglas.every((r) => /^(#.*\n)?https:\/\/(:version\.)?:project\.pages\.dev\/\*\n/.test(r)))
  fallos.push('_headers: noindex debe estar solo en las dos reglas de pages.dev');

// 4. Presupuesto de JavaScript.
const js = (f) => join('dist/_astro', f);
const cargados = new Set(Array.from(paginas.en.matchAll(/<script[^>]+src="\/_astro\/([^"]+)"/g), (m) => m[1]));
for (const f of cargados) for (const m of leer(js(f)).matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)) cargados.add(m[1]); // un Set admite altas mientras se recorre
if (!cargados.size) fallos.push('la portada no carga ningún <script> de /_astro/');
const suma = (lista) => lista.reduce((s, f) => s + kbGzip(readFileSync(js(f))), 0);
const entrada = suma([...cargados]);
const astros = suma(readdirSync('dist/_astro').filter((f) => f.endsWith('.js') && !cargados.has(f)));
if (entrada > TOPE_ENTRADA) fallos.push(`JavaScript de entrada: ${entrada.toFixed(1)} kB gzip, tope ${TOPE_ENTRADA}`);
if (astros > TOPE_ASTROS) fallos.push(`JavaScript de los astros: ${astros.toFixed(1)} kB gzip, tope ${TOPE_ASTROS}`);

// 5. Términos reservados (lista privada, fuera del árbol de trabajo): nada de eso llega a un despliegue.
let lista = null;
try {
  lista = join(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim(), 'no-publicar.txt');
} catch {
  /* sin git */
}
if (lista && existsSync(lista)) {
  const terminos = leer(lista).split('\n').map((l) => l.trim().toLowerCase()).filter((l) => l && !l.startsWith('#'));
  for (const f of todos.filter((f) => /\.(html|js|css|xml|txt|json|svg)$/.test(f) || f.endsWith('_headers'))) {
    const contenido = leer(f).toLowerCase();
    if (terminos.some((t) => contenido.includes(t))) fallos.push(`${f}: contiene un término reservado`);
  }
} else avisos.push('sin lista de términos reservados en este clon: no se comprueban');

// 6. Lo que solo el dueño puede cerrar. En vista previa se lista; en producción bloquea.
const pendientes = new Set();
for (const f of todos.filter((f) => f.endsWith('.html'))) {
  for (const m of leer(f).matchAll(/data-pendiente="([a-z]+)"/g)) pendientes.add(m[1]);
}
if (!existsSync('dist/privacy/index.html') || !existsSync('dist/es/privacidad/index.html')) pendientes.add('privacidad');
if (Object.values(paginas).some((h) => h.includes('https://example.com'))) pendientes.add('dominio');
const seguimiento = seguimientoHtml;
if (existsSync(seguimiento)) {
  const visibles = new Set(Array.from(leer(seguimiento).matchAll(/data-requisito-pendiente="([a-z]+)"/g), (m) => m[1]));
  if (visibles.size !== pendientes.size || [...pendientes].some((p) => !visibles.has(p))) {
    fallos.push('seguimiento: los requisitos visibles no coinciden con la puerta de producción');
  }
}
const nombres = {
  privacidad: 'aviso de privacidad bilingüe sin aprobar',
  perfiles: 'perfiles profesionales sin confirmar',
  texto: 'textos sin aprobar por el dueño (textos.confirmado en src/textos/negocio.ts)',
  dominio: 'dominio de producción sin definir (site = example.com)',
};
for (const p of pendientes) (estricto ? fallos : avisos).push(`pendiente del dueño: ${nombres[p] ?? p}`);

for (const a of avisos) console.log(`  aviso · ${a}`);
if (fallos.length) {
  for (const f of fallos) console.error(`  FALLO · ${f}`);
  console.error(`check:release${estricto ? ' --strict' : ''}: ${fallos.length} fallo(s)`);
  process.exit(1);
}
console.log(`check:release${estricto ? ' --strict' : ''} OK · ${htmls.length} páginas · JavaScript gzip: entrada ${entrada.toFixed(1)} kB, astros ${astros.toFixed(1)} kB`);
