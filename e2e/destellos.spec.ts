import { expect, test, type Page } from '@playwright/test';
import { analizadorDestellos } from './ayudas/destellos';
import { aislar, capturar } from './ayudas/escena';

const ESCALA = 0.5;
const LIMITE = 0.25;

test('el analizador distingue frecuencia, brillo y área en el borde de la pantalla', () => {
  function medir(intervalo: number, claro: number, columnas: number) {
    const ancho = 32;
    const alto = 16;
    const analizador = analizadorDestellos(ancho, alto, 1 / 16);
    const pixeles = new Uint8Array(ancho * alto * 3);
    for (let i = 0; i < 9; i++) {
      const brillo = i % 2 ? claro : 20;
      pixeles.fill(20);
      for (let y = 0; y < alto; y++) {
        pixeles.fill(brillo, (y * ancho + ancho - columnas) * 3, (y + 1) * ancho * 3);
      }
      analizador.anotar({ ancho, alto, canales: 3, pixeles }, intervalo * i);
    }
    return analizador.areaMaxima;
  }

  expect(medir(125, 200, 32)).toBe(1);
  expect(medir(170, 200, 32)).toBe(0);
  expect(medir(125, 60, 32)).toBe(0);
  expect(medir(125, 200, 4)).toBeCloseTo(4 / 22);
  expect(medir(125, 200, 6)).toBeGreaterThan(LIMITE);
});

test.describe('destellos generales de la escena', () => {
  test.use({ deviceScaleFactor: ESCALA });

  // Una visita de verdad con el reloj parado: los fotogramas de la página avanzan solo aquí, de 16 en 16 ms.
  async function visita(page: Page) {
    const inicio = Date.UTC(2026, 0, 1);
    await page.clock.install({ time: inicio });
    await page.clock.pauseAt(inicio + 1000);
    await page.goto('/?software&nivel=0');
    await aislar(page, false);
  }
  const dibujada = (page: Page, id: string) => expect.poll(async () => {
    await page.clock.runFor(100);
    return page.locator(`html[data-escena="${id}"][data-listo]`).count();
  }, { timeout: 45_000 }).toBe(1);

  // La avalancha, y de la estrella a las ciudades: deprisa y a paso ligero.
  for (const [tramo, desde, hasta] of [['la avalancha', 0.17, 0.48], ['las tres condiciones', 0.46, 0.85]] as const) for (const [ritmo, velocidad] of [['deprisa', 0.35], ['a paso ligero', 0.175]] as const) {
    test(`cruzar ${tramo} de la demanda ${ritmo}`, async ({ page }) => {
      test.slow();
      await visita(page);
      const bajar = (p: number) => page.evaluate((p) => {
        const el = document.querySelector<HTMLElement>('[data-parada="demanda"]')!;
        scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * p, behavior: 'instant' });
      }, p);
      await bajar(desde);
      await dibujada(page, 'demanda');
      await page.clock.runFor(1500); // la cámara y la luz se asientan
      const base = await capturar(page);
      const analizador = analizadorDestellos(base.ancho, base.alto, ESCALA);
      analizador.anotar(base, 0);
      for (let ms = 16; desde + (velocidad * ms) / 1000 <= hasta; ms += 16) {
        await bajar(desde + (velocidad * ms) / 1000);
        await page.clock.runFor(16);
        analizador.anotar(await capturar(page), ms);
      }
      expect(analizador.areaMaxima, 'área con más de tres destellos por segundo').toBeLessThanOrEqual(LIMITE);
    });
  }

  test('el salto de hipervelocidad', async ({ page }) => {
    test.slow();
    await visita(page);
    await dibujada(page, 'portal');
    const base = await capturar(page);
    const analizador = analizadorDestellos(base.ancho, base.alto, ESCALA);
    analizador.anotar(base, 0);
    await page.locator('.portal a[href="#faro"]').evaluate((a: HTMLAnchorElement) => a.click());
    for (let ms = 16; ms <= 2400; ms += 16) { // 1,1 s de salto y lo que tarda en volver la luz
      await page.clock.runFor(16);
      analizador.anotar(await capturar(page), ms);
    }
    await expect(page.locator('html')).toHaveAttribute('data-escena', 'horizonte');
    expect(analizador.areaMaxima, 'área con más de tres destellos por segundo').toBeLessThanOrEqual(LIMITE);
  });
});
