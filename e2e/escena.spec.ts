import { expect, test, type Page } from '@playwright/test';
import { escenas } from '../src/textos/escenas';
import { rutaFicha } from '../src/textos/rutas';
import type { FotogramaRGB } from './ayudas/destellos';
import { aislar, capturar, fotograma, ir } from './ayudas/escena';

// Sin GPU: `?directo` pinta el fotograma exacto del scroll y se para; `?software` deja correr el bucle como en una visita.
const claridad = ({ pixeles, canales, ancho }: FotogramaRGB, x: number, y: number) => {
  const i = (y * ancho + x) * canales;
  return Math.max(pixeles[i]!, pixeles[i + 1]!, pixeles[i + 2]!);
};
const iguales = (a: FotogramaRGB, b: FotogramaRGB) => Buffer.from(a.pixeles).equals(b.pixeles);

test('el lienzo pinta el portal y el gigante', async ({ page }) => {
  await page.goto('/?directo&nivel=0');
  await aislar(page);
  for (const [id, p] of [['portal', 0], ['gigante', 0.5]] as const) {
    await ir(page, id, p);
    const f = await capturar(page);
    let claros = 0;
    for (let y = 0; y < f.alto; y++) for (let x = 0; x < f.ancho; x++) if (claridad(f, x, y) > 60) claros++;
    expect(claros / (f.ancho * f.alto), `${id}: parte clara de la pantalla`).toBeGreaterThan(0.01);
  }
});

/** Distancia en px entre el centro de la «O» y el del anillo que la dibuja. */
async function desajuste(page: Page) {
  await ir(page, 'portal', 0);
  const caja = await page.locator('[data-anillo]').evaluate((el) => el.getBoundingClientRect().toJSON() as DOMRect);
  const anillo = await capturar(page);
  // La letra de verdad: la misma pantalla con la «O» en blanco y sin lienzo.
  const estilo = await page.addStyleTag({ content: '#universo { visibility: hidden } html .portal .o { visibility: visible; color: #fff !important; transition: none !important }' });
  const letra = await capturar(page);
  await estilo.evaluate((el) => (el as Element).remove());

  /** Centro del hueco oscuro que hay dentro del trazo: se rellena desde el centro de la caja hasta topar con algo claro. */
  const hueco = (f: FotogramaRGB, umbral: number) => {
    const x0 = Math.round(caja.x + caja.width / 2), y0 = Math.round(caja.y + caja.height / 2);
    const vistos = new Set<number>(), cola = [[x0, y0]];
    let sx = 0, sy = 0, n = 0;
    while (cola.length) {
      const [x, y] = cola.pop()! as [number, number], i = y * f.ancho + x;
      if (vistos.has(i) || claridad(f, x, y) > umbral) continue;
      vistos.add(i);
      if (Math.abs(x - x0) > caja.width || Math.abs(y - y0) > caja.width) throw new Error('el trazo no está cerrado alrededor de la «O»');
      sx += x; sy += y; n++;
      cola.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (n < 20) throw new Error('no hay hueco oscuro en el centro de la «O»');
    return { x: sx / n, y: sy / n };
  };
  const a = hueco(anillo, 50), b = hueco(letra, 128);
  return Math.hypot(a.x - b.x, a.y - b.y);
}

test('la «O» del nombre y el anillo coinciden, también tras bajar, girar el móvil y volver', async ({ page }) => {
  await page.goto('/?directo&nivel=0');
  await aislar(page);
  expect(await desajuste(page), 'al llegar').toBeLessThan(2);
  const { width, height } = page.viewportSize()!;
  await ir(page, 'horizonte', 0.5);
  await page.setViewportSize({ width: width + 60, height: height - 90 });
  await page.waitForTimeout(300); // la medida se hace 120 ms después del último cambio de tamaño
  expect(await desajuste(page), 'tras cambiar el tamaño a medio viaje').toBeLessThan(2);
});

test.describe('con movimiento reducido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('los fotogramas no cambian solos', async ({ page }) => {
    await page.goto('/?software&nivel=0');
    await aislar(page, false);
    await ir(page, 'gigante', 0.5);
    const antes = await capturar(page);
    await page.waitForTimeout(1500);
    expect(iguales(antes, await capturar(page))).toBe(true);
  });

  test('señalar un servicio con el teclado lo enciende y lleva a su página', async ({ page }) => {
    await page.goto('/?software&nivel=0');
    await aislar(page, false);
    await ir(page, 'gigante', 0.5);
    const enlaces = page.locator('.gigante .servicios a');
    const lienzo = async () => {
      await fotograma(page);
      const tapar = await page.addStyleTag({ content: 'header, main, footer { opacity: 0 }' }); // opacidad y no visibilidad: el foco se queda
      const f = await capturar(page);
      await tapar.evaluate((el) => (el as Element).remove());
      return f;
    };
    await enlaces.nth(1).focus();
    await expect(enlaces.nth(1)).toHaveAttribute('data-encendido');
    const uno = await lienzo();
    await page.keyboard.press('Tab');
    await expect(enlaces.nth(2)).toBeFocused();
    await expect(page.locator('.gigante [data-encendido]')).toHaveCount(1);
    await expect(enlaces.nth(2)).toHaveAttribute('data-encendido');
    expect(iguales(uno, await lienzo()), 'el astro enciende otro elemento').toBe(false);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(rutaFicha(escenas.find((e) => e.id === 'gigante')!.fichas[2], 'en'));
  });
});

test('con el tabulador se llega al texto de cualquier escena', async ({ page }) => {
  test.slow(); // dos escenas nuevas, dibujadas por software
  await page.goto('/?directo&nivel=0');
  await page.locator('html[data-listo]').waitFor({ timeout: 45_000 });
  await page.locator('.portal .boton').last().focus();
  // Los botones de la demanda solo se ven al final de su escena: el tabulador lleva hasta allí.
  await page.keyboard.press('Tab');
  await expect(page.locator('.demanda button').first()).toBeFocused();
  await expect(page.locator('.falta[data-ve]')).toHaveCSS('opacity', '1', { timeout: 45_000 });
  await expect(page.locator('html')).toHaveAttribute('data-escena', 'demanda');
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  const siguiente = page.locator('.gigante .frente a').first();
  await expect(siguiente).toBeFocused();
  await expect(siguiente).toBeInViewport();
  await expect(page.locator('.gigante .frente')).toHaveCSS('opacity', '1');
  await expect(page.locator('html')).toHaveAttribute('data-escena', 'gigante', { timeout: 45_000 });
});

test('quitar una condición cambia el mundo; al volver a pulsar o al irse, vuelve', async ({ page }, info) => {
  test.skip(info.project.name !== 'movil-360', 'fija su propia talla: basta una vez');
  test.slow();
  await page.setViewportSize({ width: 360, height: 600 }); // cada pulsación redibuja la escena más cara
  const rotos: string[] = []; // un sombreador que no compila no para la escena: solo deja un hueco y lo dice en la consola
  page.on('console', (m) => { if (m.type() === 'error' && m.text().includes('[universo]')) rotos.push(m.text().slice(0, 300)); });
  await page.goto('/?directo&nivel=0');
  await aislar(page, false);
  const botones = page.locator('.demanda button');
  await expect(page.locator('.falta'), 'antes de verse no se traga los toques').toHaveCSS('pointer-events', 'none');
  await ir(page, 'demanda', 0.872);
  const lienzo = async () => {
    await page.mouse.move(2, 200);
    await fotograma(page);
    const tapar = await page.addStyleTag({ content: 'header, main, footer { opacity: 0 }' });
    const f = await capturar(page);
    await tapar.evaluate((el) => (el as Element).remove());
    return f;
  };
  const entero = await lienzo();
  await ir(page, 'demanda', 0.92);
  await expect(botones.nth(2), 'sin tocar nada, enseña una').toHaveAttribute('data-encendido');
  await expect(botones.nth(2)).toHaveAttribute('aria-pressed', 'false');
  await botones.nth(2).click();
  await expect(botones.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#sintoma-2')).toHaveCSS('opacity', '1');
  expect(iguales(entero, await lienzo()), 'sin la Luna').toBe(false);
  await botones.nth(0).click();
  await expect(page.locator('.demanda button[aria-pressed="true"]')).toHaveCount(1);
  await botones.nth(0).click();
  await expect(page.locator('.demanda button[aria-pressed="true"], .demanda [data-encendido]')).toHaveCount(0);
  await botones.nth(1).click();
  await ir(page, 'demanda', 0.6);
  await expect(page.locator('.demanda button[aria-pressed="true"], .demanda [data-encendido]')).toHaveCount(0);
  expect(rotos).toEqual([]);
});

test('la pausa congela la escena y se recuerda al recargar', async ({ page }) => {
  test.slow(); // sin GPU, cada captura con la escena en marcha tarda unos 5 s a 1280 px
  const enPausa = async (page: Page) => {
    await expect(page.locator('#pausa')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-pausa');
    await page.locator('html[data-listo]').waitFor({ timeout: 45_000 });
    await page.waitForTimeout(1000); // lo que ya estaba en cola al pulsar: sin GPU, un fotograma tarda medio segundo
    const antes = await capturar(page);
    await page.waitForTimeout(1500);
    expect(iguales(antes, await capturar(page))).toBe(true);
  };
  await page.goto('/?software&nivel=0');
  await aislar(page, false);
  await ir(page, 'portal', 0);
  const antes = await capturar(page);
  expect(iguales(antes, await capturar(page)), 'antes de pausar, la escena se mueve').toBe(false);
  await page.locator('#pausa').click();
  await enPausa(page);
  await page.reload();
  await aislar(page, false);
  await enPausa(page);
});
