import { expect, test, type Page } from '@playwright/test';
import { escenas } from '../src/textos/escenas';
import { libras, precios } from '../src/textos/negocio';
import { ruta, rutaFicha } from '../src/textos/rutas';

const idiomas = ['en', 'es'] as const;

/** La portada, ya cargada, en flujo normal: todas las escenas a la vista, en orden, con sus enlaces, y se llega a contacto. */
async function leerPortada(page: Page, idioma: (typeof idiomas)[number]) {
  const secciones = await page.locator('[data-parada]').evaluateAll((els) => els.map((el) => {
    const textos = [...el.querySelectorAll<HTMLElement>('h1, h2, h3, p, li')].filter((x) => !x.closest('.oculto, .leyenda, .pista')); // leyenda y pista hablan de la escena: solo salen con ella
    return {
      id: (el as HTMLElement).dataset.parada,
      arriba: el.getBoundingClientRect().top,
      textos: textos.length,
      tapados: textos.filter((x) => !x.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((x) => x.textContent),
      enlaces: [...el.querySelectorAll('.servicios a')].map((a) => a.getAttribute('href')),
    };
  }));
  expect(secciones.map((s) => s.id)).toEqual(escenas.map((e) => e.id));
  for (const [i, s] of secciones.entries()) {
    const escena = escenas[i]!;
    if (i) expect(s.arriba, s.id).toBeGreaterThan(secciones[i - 1]!.arriba);
    expect(s.textos, s.id).toBeGreaterThan(0);
    expect(s.tapados, s.id).toEqual([]);
    if ('fichas' in escena) expect(s.enlaces).toEqual(escena.fichas.map((id) => rutaFicha(id, idioma)));
  }
  await expect(page.locator('.demanda button').first(), 'sin escena, los botones no harían nada').toBeHidden();
  await expect(page.locator('.demanda .quitar strong')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento horizontal').toBe(true);

  const abrir = page.locator('.cabecera .abrir');
  const contacto = page.locator('#menu .actuar');
  if (await abrir.isVisible()) {
    await expect(contacto).toBeHidden();
    await abrir.click();
  }
  await contacto.click();
  await expect(page).toHaveURL(ruta('contacto').url[idioma]);
  await expect(page.locator('h1')).toHaveText(ruta('contacto').h1[idioma]);
}

for (const idioma of idiomas) {
  test(`sin WebGL, la portada se lee entera y se llega a contacto (${idioma})`, async ({ page }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(ruta('inicio').url[idioma]);
    await expect(page.locator('html')).toHaveAttribute('data-viaje', 'no');
    await leerPortada(page, idioma);
  });
}

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const idioma of idiomas) {
    test(`la portada se lee entera y el menú lleva a contacto (${idioma})`, async ({ page }) => {
      await page.goto(ruta('inicio').url[idioma]);
      await leerPortada(page, idioma);
    });
  }

  test('una página de servicio: un H1, migas que resuelven y su precio', async ({ page, request }) => {
    for (const idioma of idiomas) {
      const r = ruta('seo');
      await page.goto(r.url[idioma]);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(r.h1[idioma]);
      const migas = await page.locator('.migas a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      expect(migas).toEqual([ruta('inicio').url[idioma], ruta('servicios').url[idioma], ruta(r.area!).url[idioma]]);
      for (const href of migas) expect((await request.get(href)).status(), href).toBe(200);
      await expect(page.locator('section.precio b').first()).toContainText('£');
      await expect(page.locator('section.precio b').first()).toBeVisible();
    }
  });

  test('paquetes: el precio que se ve es el de los datos estructurados', async ({ page }) => {
    for (const idioma of idiomas) {
      const r = ruta('paquetes');
      await page.goto(r.url[idioma]);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(r.h1[idioma]);
      await expect(page.locator('.migas a')).toHaveAttribute('href', ruta('inicio').url[idioma]);
      const grafo: { '@type': string; url: string; offers?: { priceSpecification: { price: number }[] } }[] = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)['@graph'];
      const enDatos = Object.fromEntries(grafo.filter((x) => x['@type'] === 'Service').map((x) => [x.url.split('#')[1], x.offers?.priceSpecification.map((e) => e.price) ?? []]));
      expect(enDatos).toEqual({ primero: [precios.primero.unico], segundo: [precios.segundo.arranque, precios.segundo.mes], integral: [] });
      for (const [id, importes] of Object.entries(enDatos)) {
        const visible = page.locator(`#${id} .importe :is(.cifra, .mas)`);
        for (const n of importes) await expect(visible.filter({ hasText: libras(n, idioma) })).toBeVisible();
        if (!importes.length) await expect(visible).not.toContainText('£');
      }
    }
  });
});

test('los títulos de las escenas no se salen ni pisan el texto de delante', async ({ page }, info) => {
  test.skip(info.project.name !== 'escritorio-1280', 'fija sus propias tallas: basta una vez');
  // Sin la escena, la página se queda en `espera`: las mismas capas fijas que con ella, con --p en 0.
  await page.route('**/_astro/*.js', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
  const malos: string[] = [];
  for (const idioma of idiomas) {
    await page.goto(ruta('inicio').url[idioma]);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('data-viaje', 'espera');
    for (const [width, height] of [[1280, 720], [1280, 600], [1024, 576], [390, 844], [360, 640]] as const) {
      await page.setViewportSize({ width, height });
      const fallos = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-parada]')].flatMap((escena) => {
        const origen = escena.getBoundingClientRect().top;
        const pluma = document.createElement('canvas').getContext('2d')!;
        /** Cajas de las letras, línea a línea y relativas a la pantalla de la escena: de lo alto de una mayúscula a lo bajo de una «g». */
        const lineas = (el: Element) => {
          const r = document.createRange(), { fontSize, fontFamily } = getComputedStyle(el);
          r.selectNodeContents(el);
          pluma.font = `${fontSize} ${fontFamily}`;
          const m = pluma.measureText('Hg'), alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
          return [...r.getClientRects()].filter((c) => c.width > 1 && c.height > 1).map((c) => {
            const k = c.height / alto, base = c.top - origen + m.fontBoundingBoxAscent * k;
            return { x0: c.left, x1: c.right, y0: base - m.actualBoundingBoxAscent * k, y1: base + m.actualBoundingBoxDescent * k };
          });
        };
        // La demanda va por momentos: solo comparten pantalla los que coinciden en el tiempo.
        if (escena.dataset.parada === 'demanda') {
          const num = (el: HTMLElement, v: string) => Number(el.style.getPropertyValue(v));
          const textos = [...escena.querySelectorAll<HTMLElement>('[data-de]')].flatMap((m) => {
            const hojas = m.matches('.momento') ? [...m.querySelectorAll('.titular, .frase, .apunte, button, .quitar p, .acciones a')] : [m];
            return hojas.map((x) => ({ x, cajas: lineas(x), de: num(m, '--de'), a: num(m, '--a'), sintoma: x.matches('.quitar p') }));
          });
          const res: string[] = [], dice = (x: Element) => x.textContent!.trim().slice(0, 24);
          textos.forEach((a, i) => {
            for (const c of a.cajas) if (c.x0 < -1 || c.x1 > innerWidth + 1 || c.y0 < 60 || c.y1 > innerHeight + 1) res.push(`demanda: «${dice(a.x)}» fuera de pantalla o bajo la cabecera`);
            for (const b of textos.slice(i + 1)) {
              if ((a.sintoma && b.sintoma) || Math.min(a.a, b.a) - Math.max(a.de, b.de) < 0.03) continue; // los síntomas comparten hueco; los relevos se cruzan un instante
              if (a.cajas.some((c) => b.cajas.some((e) => Math.min(c.x1, e.x1) - Math.max(c.x0, e.x0) > 1 && Math.min(c.y1, e.y1) - Math.max(c.y0, e.y0) > 1))) res.push(`demanda: «${dice(a.x)}» pisa «${dice(b.x)}»`);
            }
          });
          return [...new Set(res)];
        }
        const titulo = [...escena.querySelectorAll('.titular, .linea')].flatMap(lineas);
        const frente = [...escena.querySelectorAll('.frente > :not(.oculto)')].filter((x) => !x.matches('.titular, .linea') && !x.querySelector('.titular, .linea')).flatMap(lineas);
        const n = Math.round, id = escena.dataset.parada, res: string[] = [];
        for (const c of [...titulo, ...frente])
          if (c.x0 < -1 || c.x1 > innerWidth + 1 || c.y0 < -1 || c.y1 > innerHeight + 1) res.push(`${id}: fuera de pantalla x ${n(c.x0)}..${n(c.x1)}, y ${n(c.y0)}..${n(c.y1)}`);
        for (const a of titulo) for (const b of frente) {
          const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
          if (x > 1 && y > 1) res.push(`${id}: el título pisa el texto ${n(x)}x${n(y)} px (título y ${n(a.y0)}..${n(a.y1)}, texto y ${n(b.y0)}..${n(b.y1)})`);
        }
        return [...new Set(res)];
      }));
      malos.push(...fallos.map((f) => `${idioma} ${width}x${height} · ${f}`));
    }
  }
  expect(malos).toEqual([]);
});

test('si el JavaScript no llega, la portada se lee entera', async ({ page }) => {
  await page.route('**/_astro/*.js', (r) => r.abort());
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-viaje', 'no');
  for (const enlace of ['.portal .boton', '.gigante .servicios a', '.agujero .boton']) await expect(page.locator(enlace).first()).toBeVisible();
  expect(await page.locator('.demanda .apunte, .agujero .frente').evaluateAll((x) => x.map((e) => getComputedStyle(e).opacity))).toEqual(['1', '1']);
});
