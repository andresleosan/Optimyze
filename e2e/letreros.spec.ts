import { expect, test } from '@playwright/test';

const paginas = ['/', '/es/', '/services/', '/es/servicios/', '/services/social-media-and-ads/', '/es/servicios/redes-sociales-y-anuncios/', '/services/photography-and-video/', '/es/servicios/fotografia-y-video/'];

test('ninguna palabra de un letrero se sale de su caja ni se parte', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const ruta of paginas) {
    await page.goto(ruta);
    await page.evaluate(() => document.fonts.ready);
    const malos = await page.locator('.letrero').evaluateAll((els) => els.flatMap((el) => {
      const caja = el.getBoundingClientRect();
      const nodos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const fuera: string[] = [];
      for (let n = nodos.nextNode(); n; n = nodos.nextNode()) {
        for (const m of n.textContent!.matchAll(/\S+/g)) {
          const r = document.createRange();
          r.setStart(n, m.index);
          r.setEnd(n, m.index + m[0].length);
          const cajas = r.getClientRects();
          if (cajas.length !== 1 || cajas[0]!.right > caja.right + 1) fuera.push(m[0]);
        }
      }
      return fuera;
    }));
    expect(malos, ruta).toEqual([]);
  }
});

test('el letrero nace en el punto de fuga, está quieto en su parada y se va al seguir bajando', async ({ page }) => {
  await page.goto('/es/');
  const letrero = page.locator('#visibilidad .letrero');
  const estado = () => letrero.evaluate((el) => {
    const { scale, opacity } = getComputedStyle(el);
    return { escala: scale === 'none' ? 1 : Number(scale), opacidad: Number(opacity), arriba: el.getBoundingClientRect().top };
  });
  // Distancia, en alturas de ventana, entre el scroll y el sitio donde aterriza el enlace de la sección.
  const ir = (d: number) => page.evaluate((d) => {
    const margen = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    scrollTo({ top: document.querySelector('#visibilidad')!.getBoundingClientRect().top + scrollY - margen + d * innerHeight, behavior: 'instant' });
  }, d);

  await ir(-0.45);
  await expect.poll(async () => (await estado()).escala).toBeLessThan(0.75);
  await ir(0);
  await expect.poll(estado).toMatchObject({ escala: 1, opacidad: 1 });
  const { arriba } = await estado();
  const cabecera = await page.locator('.cabecera').evaluate((el) => el.getBoundingClientRect().bottom);
  expect(arriba).toBeGreaterThanOrEqual(cabecera - 1);
  await ir(0.45);
  await expect.poll(async () => (await estado()).escala).toBeGreaterThan(1.3);
  expect((await estado()).opacidad).toBeLessThan(0.7);
});

test('el lienzo es transparente y el letrero queda detrás', async ({ page }) => {
  await page.goto('/es/?software');
  await expect(page.locator('html')).toHaveAttribute('data-viaje', 'vivo', { timeout: 30_000 });
  const capas = await page.evaluate(() => ({
    alfa: document.querySelector<HTMLCanvasElement>('#viaje')!.getContext('webgl2')!.getContextAttributes()!.alpha,
    lienzo: Number(getComputedStyle(document.querySelector('#viaje')!).zIndex),
    letreros: [...document.querySelectorAll('.letrero')].map((e) => Number(getComputedStyle(e).zIndex)),
  }));
  expect(capas.alfa).toBe(true);
  expect(capas.letreros.length).toBeGreaterThan(5);
  for (const z of capas.letreros) expect(z).toBeLessThan(capas.lienzo);
});
