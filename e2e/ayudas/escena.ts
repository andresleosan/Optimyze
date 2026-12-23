import type { Page } from '@playwright/test';
import { decodificarCaptura } from './destellos';

/** Baja al punto p (0..1) de una escena y espera a que esté dibujada. Sin GPU, `?directo` pinta ese fotograma exacto. */
export async function ir(page: Page, id: string, p: number) {
  await page.evaluate(([id, p]) => {
    const el = document.querySelector<HTMLElement>(`[data-parada="${id}"]`)!;
    scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * p, behavior: 'instant' });
  }, [id, p] as const);
  // data-escena y data-listo cambian en el mismo fotograma: juntos no pueden ser de la escena anterior.
  await page.locator(`html[data-escena="${id}"][data-listo]`).waitFor({ timeout: 45_000 });
  await fotograma(page);
}

/** Deja pasar dos fotogramas: el que atiende el scroll y el que ya está en pantalla. */
export const fotograma = (page: Page) => page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

/** Sin fundidos y, si se pide, sin documento: queda solo el lienzo. */
export const aislar = (page: Page, soloLienzo = true) =>
  page.addStyleTag({ content: `#universo, html::before { transition: none !important } ${soloLienzo ? 'header, main, footer { visibility: hidden !important }' : ''}` });

export const capturar = async (page: Page) => decodificarCaptura(await page.screenshot());
