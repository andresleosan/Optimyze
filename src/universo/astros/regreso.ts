// El mismo mundo de `demanda`, ya con sus tres condiciones: ahora recibe cinco canales a la vez y todos entran en calma.
import type { Astro } from '../nucleo/motor';
import { cuadro, tramo } from './_origen/comun';
import * as canales from './_origen/gente-canales';
import * as mundo from './_origen/mundo';
import * as sistema from './_origen/sistema';

export const astro: Astro = {
  id: 'regreso',
  radio: 48,
  tono: [[0.30, 0.34, 0.80], [0.18, 0.50, 0.48]],
  tomas: [
    { p: 0, ojo: [12.2, 3.0, 1.9], ojoV: [15, 3.7, 2.3], desvio: [0.40, 0], desvioV: [0.06, 0.42] },
    { p: 0.35, ojo: [11.0, 2.5, 1.2], ojoV: [13, 2.9, 1.3], desvio: [0.46, 0], desvioV: [0.04, 0.42] },
    { p: 0.7, ojo: [10.1, 2.1, 0.5], ojoV: [12, 2.4, 1.0], desvio: [0.48, 0], desvioV: [0, 0.42] },
    { p: 1, ojo: [8.8, 1.7, 0], ojoV: [11, 2, 0.8], desvio: [0.46, 0], desvioV: [0, 0.42] },
  ],
  preparar(k) {
    for (const pieza of [mundo, sistema, canales]) pieza.preparar(k);
  },
  adelantar: mundo.adelantar,
  listo: mundo.listo,
  dibujar(k, { p, t, calidad, vertical }) {
    const c = cuadro({
      p: 0.9, t, calidad, vertical, gente: 1, desborde: 0, temblor: 0, nube: 0, cae: 1, estrella: 1, jupiter: 0, carriles: 1,
      choque: 1, llega: 1, luna: 1, fusion: 0, velo: 0, lluvia: 0, vida: 1, ciudades: 1, fluye: 1, fin: 0, falta: [0, 0, 0],
    });
    sistema.cuerpos(k, c);
    mundo.dibujar(k, c);
    canales.dibujar(k, c, tramo(-0.35, 0.85, p));
  },
};
