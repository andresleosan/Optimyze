// Un mundo joven recibe más de lo que puede atender. Llegan una a una las condiciones (centro, camino, estabilidad),
// la misma avalancha entra en calma y el mundo se enciende. Al final el visitante puede quitar una y ver qué pasa.
import type { Astro } from '../nucleo/motor';
import type { Toma } from '../nucleo/recorrido';
import { monotona } from '../nucleo/mate';
import { smooth } from '../nucleo/tiempo';
import { guion } from './_origen/comun';
import * as agua from './_origen/agua';
import * as cosmos from './_origen/cosmos';
import * as gente from './_origen/gente';
import * as golpes from './_origen/golpes';
import * as mundo from './_origen/mundo';
import * as roca from './_origen/roca';
import * as sistema from './_origen/sistema';
import { calentar, gasHorneado } from './_origen/sistema-cielo';

// Del scroll a la película: la primera roca, los botones y el plano final duran más que lo que tardan en pasar.
const ROLLO = [0, 0.094, 0.1795, 0.436, 0.479, 0.551, 0.6325, 0.6966, 0.7778, 0.8462, 0.9487, 1], PELICULA = [0, 0.065, 0.15, 0.42, 0.455, 0.552, 0.672, 0.742, 0.815, 0.868, 0.957, 1];
export const aPelicula = (p: number) => (p <= 0 || p >= 1 ? p : monotona(ROLLO, PELICULA, p));
/** En qué punto del scroll cae un momento de la película: las tomas se escriben con los tiempos de `guion`. */
export function aRollo(f: number) {
  let a = 0, b = 1;
  if (f <= 0 || f >= 1) return f;
  for (let i = 0; i < 30; i++) aPelicula((a + b) / 2) < f ? (a = (a + b) / 2) : (b = (a + b) / 2);
  return a;
}

export const astro: Astro = {
  id: 'demanda',
  radio: 480,
  prisa: 0.045,
  tono: [[0.34, 0.30, 0.62], [0.62, 0.34, 0.30]],
  tomas: ([
    { p: 0, ...roca.TOMA },
    { p: 0.066, ojo: [1.5, 1.3, 7.4], desvio: [0.12, 0.12], ojoV: [1.2, 1.7, 11.5], desvioV: [0.04, 0.16] },
    { p: 0.14, ojo: [0.6, 1.2, 8.6], ojoV: [0.8, 1.7, 14], desvioV: [0, 0.2] },
    { p: 0.21, ojo: [2.3, 0.9, 5.6], mira: [-0.6, 0.4, 0], ojoV: [2.6, 1.3, 9.5], miraV: [-0.3, 0.3, 0], desvioV: [0, 0.2] },
    { p: 0.29, ojo: [2.9, 0.15, 3.1], mira: [-0.9, 0.75, -0.4], ojoV: [3.2, 0.5, 6.0], miraV: [-0.4, 0.5, 0], desvioV: [0, 0.2] },
    { p: 0.36, ojo: [1.6, 1.1, 5.0], mira: [-0.3, 0.2, 0], ojoV: [1.6, 1.6, 9.5], desvioV: [0, 0.2] },
    { p: 0.42, ojo: [0.5, 1.6, 9.8], ojoV: [0.5, 2.0, 15], desvioV: [0, 0.2] },
    { p: 0.50, ojo: [1.6, 2.0, 13.0], mira: [-3.0, 0.9, -5], desvio: [0.38, 0.05], ojoV: [3.4, 2.2, 16], miraV: [-2.4, 0.8, -5], desvioV: [0, 0.25] },
    { p: 0.61, ojo: [0.5, 9.5, 24], mira: [5.5, -2.5, -11], desvio: [0.06, 0.1], ojoV: [-10, 7, 15], miraV: [7, -1, -4], desvioV: [0, 0.25] },
    { p: 0.70, ojo: [5.6, 2.6, 9.4], desvio: [0.30, 0.04], ojoV: [7, 3.4, 12], desvioV: [0.3, 0.25] },
    { p: 0.726, ojo: [5.9, 2.3, 5.6], desvio: [0.28, 0.04], ojoV: [8.0, 3.1, 7.8], desvioV: [0.3, 0.25] },
    { p: 0.755, ojo: [4.5, 1.9, 2.0], mira: [0, 0.2, -0.5], desvio: [0.2, 0.04], ojoV: [6.1, 2.6, 3.0], miraV: [0, 0.15, -0.4], desvioV: [0.24, 0.24] },
    { p: 0.787, ojo: [2.09, 1.17, -0.13], mira: [0.24, 0.88, -2.16], ojoV: [3.0, 1.7, -0.15], miraV: [-0.1, 0.55, -1.5], desvioV: [0, 0.2] },
    { p: 0.81, ojo: [2.9, 1.15, -0.5], mira: [0.1, 0.45, -1.3], ojoV: [4.0, 1.5, -0.6], miraV: [0.1, 0.35, -1.1], desvioV: [0, 0.25] },
    { p: 0.85, ojo: [5.9, 1.2, -0.5], desvio: [0.34, 0.02], ojoV: [8.8, 1.9, -0.7], desvioV: [0, 0.4] },
    { p: 0.90, ojo: [6.4, 1.4, -0.4], desvio: [0.34, 0.02], ojoV: [9.3, 2.0, -0.6], desvioV: [0, 0.48] },
    { p: 0.955, ojo: [6.8, 1.7, 0.1], desvio: [0.34, 0.02], ojoV: [9.8, 2.3, 0.1], desvioV: [0, 0.48] },
    { p: 0.968, ojo: [8.6, 3.6, 3.0], mira: [-0.4, 0, -0.8], desvio: [0.31, 0.02], ojoV: [12, 5, 4], miraV: [-0.4, 0, -0.8], desvioV: [0, 0.38] },
    { p: 0.982, ojo: [17, 19, 24], mira: [-4, 0, -9], desvio: [0.14, 0.01], ojoV: [23, 25, 32], miraV: [-4, 0, -9], desvioV: [0, 0.24] },
    { p: 1, ojo: [40, 60, 90], mira: [-9, 0, -19], ojoV: [52, 78, 116], miraV: [-9, 0, -19], desvioV: [0, 0.1] },
  ] satisfies Toma[]).map((toma) => ({ ...toma, p: aRollo(toma.p) })),
  preparar(k) {
    for (const pieza of [mundo, roca, golpes, gente, agua, sistema, cosmos]) pieza.preparar(k);
  },
  adelantar: (k, calidad) => mundo.adelantar(k, calidad) && !!gasHorneado(k) && calentar(k),
  listo: mundo.listo,
  dibujar(k, { p: rollo, t, calidad, vertical }) {
    const p = (k.comunes.uP = aPelicula(rollo));
    const foco = k.comunes.uFoco as number, cuanto = p > 0.8 && p < 1 ? smooth(k.comunes.uFocoK as number) : 0;
    const c = guion(p, t, calidad, vertical, [0, 1, 2].map((i) => (i === foco ? cuanto : 0)) as [number, number, number]);
    sistema.fondo(k, c);
    cosmos.dibujar(k, c);
    sistema.cuerpos(k, c);
    mundo.dibujar(k, c);
    roca.cuerpo(k, c);
    sistema.luces(k, c);
    golpes.dibujar(k, c);
    agua.dibujar(k, c);
    gente.dibujar(k, c);
    roca.luz(k, c);
  },
};
