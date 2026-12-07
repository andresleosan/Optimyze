import { expect, test, type Page } from '@playwright/test';
import { correoPublico } from '../src/contenido';

// Pares de páginas: [inglés, español]. `?software` permite la escena en esta máquina sin GPU.
const hub = ['/services/', '/es/servicios/'] as const;
const seo = ['/services/seo/', '/es/servicios/seo/'] as const;
const idiomas = [
  { lang: 'en-GB', hub: hub[0], seo: seo[0], otroHub: hub[1], otroSeo: seo[1], inicio: '/', anclaPregunta: '#questions' },
  { lang: 'es', hub: hub[1], seo: seo[1], otroHub: hub[0], otroSeo: seo[0], inicio: '/es/', anclaPregunta: '#preguntas' },
] as const;

const animaciones = (page: Page) => page.evaluate(() => document.getAnimations().length);
const sinScrollHorizontal = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test('hub y servicio: idioma, un H1 con Jersey, migas que resuelven y correo visible', async ({ page, request }) => {
  for (const { lang, hub, seo } of idiomas) {
    for (const ruta of [hub, seo]) {
      await page.goto(ruta);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('h1')).toContainText('Jersey');
      const migas = page.locator('main nav.migas a');
      expect(await migas.count()).toBeGreaterThanOrEqual(ruta === hub ? 1 : 2);
      for (const href of await migas.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
        expect((await request.get(href)).status(), href).toBe(200);
      }
      if (correoPublico) await expect(page.locator('.contacto .correo')).toContainText(correoPublico);
      else await expect(page.locator('.contacto [data-pendiente="correo"]')).toBeVisible();
    }
  }
});

test('el conmutador lleva a la página par en ambos sentidos, con y sin JavaScript', async ({ page, browser, viewport }) => {
  for (const { hub, seo, otroHub, otroSeo } of idiomas) {
    for (const [de, a] of [[hub, otroHub], [seo, otroSeo]]) {
      await page.goto(de);
      await page.locator('#idioma').click();
      await expect(page).toHaveURL(a);
    }
  }
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport });
  const sinJs = await ctx.newPage();
  for (const { hub, seo, otroHub, otroSeo } of idiomas) {
    for (const [de, a] of [[hub, otroHub], [seo, otroSeo]]) {
      await sinJs.goto(de);
      await expect(sinJs.locator('#idioma')).toHaveAttribute('href', a);
      await sinJs.locator('#idioma').click();
      await expect(sinJs).toHaveURL(a);
    }
  }
  await ctx.close();
});

test('con teclado se llega de la portada a un servicio y de ahí al hub', async ({ page }) => {
  const tabularHasta = async (href: string) => {
    for (let i = 0; i < 120; i++) {
      await page.keyboard.press('Tab');
      if ((await page.evaluate(() => (document.activeElement as HTMLAnchorElement)?.getAttribute('href'))) === href) return;
    }
    throw new Error(`Tab no alcanza ${href}`);
  };
  for (const { inicio, hub, seo } of idiomas) {
    await page.goto(inicio);
    await tabularHasta(seo);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(seo);
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('body').click({ position: { x: 1, y: 1 } }); // devuelve el foco al principio del documento
    await tabularHasta(hub);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(hub);
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('H1, H2 y preguntas se leen con opacidad 1', async ({ page }) => {
    for (const { hub, seo } of idiomas) {
      for (const ruta of [hub, seo]) {
        await page.goto(ruta);
        const titulos = page.locator('main h1, main h2');
        expect(await titulos.count()).toBeGreaterThan(2);
        for (const t of await titulos.all()) await expect(t).toBeVisible();
        const dd = page.locator('main dd');
        expect(await dd.count()).toBeGreaterThan(0);
        for (const d of await dd.all()) await expect(d).toBeVisible();
        // El titular entra con una animación CSS de 0,6 s que corre aunque no haya JavaScript: al terminar vale 1.
        await expect
          .poll(() => page.locator('main h1, main h2, main dt, main dd').evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === '1')))
          .toBe(true);
      }
    }
  });
});

test.describe('movimiento', () => {
  test('con movimiento reducido no queda ninguna animación', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const ruta of ['/', seo[0], '/es/servicios/']) {
      await page.goto(ruta);
      await page.waitForLoadState('load');
      expect(await animaciones(page), ruta).toBe(0);
    }
  });

  test('con la pausa guardada no hay animaciones y el botón la refleja sin escena', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('viaje-pausa', '1'));
    for (const ruta of ['/', seo[0], '/es/']) {
      await page.goto(ruta);
      await page.waitForLoadState('load');
      await expect(page.locator('html')).toHaveAttribute('data-pausa', '');
      await expect(page.locator('#pausa')).toBeVisible();
      await expect(page.locator('#pausa')).toHaveAttribute('aria-pressed', 'true');
      expect(await animaciones(page), ruta).toBe(0);
    }
  });

  test('por defecto el H1 de portada entra animado y nunca baja de opacidad 0,6', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const h1 = page.locator('.inicio h1');
    expect(await h1.evaluate((el) => getComputedStyle(el).animationName)).toBe('sale-de-hipervelocidad');
    const muestras: number[] = [];
    for (let i = 0; i < 5; i++) {
      muestras.push(Number(await h1.evaluate((el) => getComputedStyle(el).opacity)));
      await page.waitForTimeout(100);
    }
    expect(Math.min(...muestras)).toBeGreaterThanOrEqual(0.6);
    await expect.poll(() => h1.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  });
});

test('no hay scroll horizontal durante la carga en portada ni en un servicio', async ({ page }) => {
  for (const ruta of ['/', seo[0], '/es/servicios/']) {
    await page.goto(ruta, { waitUntil: 'commit' });
    for (let i = 0; i < 6; i++) {
      expect(await sinScrollHorizontal(page), `${ruta} (${i})`).toBe(true);
      await page.waitForTimeout(150);
    }
    await page.waitForLoadState('load');
    expect(await sinScrollHorizontal(page), ruta).toBe(true);
  }
});

test('con escena, un servicio arranca vivo y un ancla de la cabecera salta sin quedar tapada', async ({ page }) => {
  for (const { seo, anclaPregunta } of idiomas) {
    await page.goto(`${seo}?software`);
    await expect(page.locator('html')).toHaveAttribute('data-viaje', 'vivo', { timeout: 30_000 });
    await page.locator(`nav a[href="${anclaPregunta}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${anclaPregunta}$`));
    const titulo = page.locator(`${anclaPregunta} h2`).first();
    await expect(titulo).toBeFocused({ timeout: 10_000 });
    await expect(titulo).toBeInViewport();
    const [arriba, cabecera] = await Promise.all([
      titulo.evaluate((el) => el.getBoundingClientRect().top),
      page.locator('.cabecera').evaluate((el) => el.getBoundingClientRect().bottom),
    ]);
    expect(arriba).toBeGreaterThanOrEqual(cabecera - 1);
  }
});
