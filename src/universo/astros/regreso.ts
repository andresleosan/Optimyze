// La misma lluvia del principio, con la empresa ordenada: cada consulta entra en su carril, da la vuelta y sale atendida.
import type { Astro } from '../nucleo/motor';
import { crearEscena, tramo } from './_demanda-comun';

const escena = crearEscena();
export const astro: Astro = {
  id: 'regreso',
  radio: 48,
  tono: [[0.30, 0.34, 0.80], [0.18, 0.50, 0.48]],
  tomas: [
    { p: 0, ojo: [-3.0, 5.1, 21.4], desvio: [0.34, -0.04], desvioV: [0.1, 0.36] },
    { p: 0.35, ojo: [-1.0, 5.2, 19], desvio: [0.46, -0.02], desvioV: [0.08, 0.38] },
    { p: 0.7, ojo: [1.6, 4.8, 17], desvio: [0.48, 0], desvioV: [0.04, 0.4] },
    { p: 1, ojo: [3.6, 4.2, 15], desvio: [0.46, 0], desvioV: [0, 0.4] },
  ],
  preparar: escena.preparar,
  dibujar(k, { p, t, calidad, vertical }) {
    escena.dibujar(k, {
      anillos: 5,
      caos: 0,
      tau: 0,
      atasco: 0,
      caudales: [{ sentido: 1, cantidad: 0.22 + 0.4 * tramo(0, 0.5, p), orden: 1 }],
      pelicula: p * 0.4,
      cura: 0,
      guia: 0,
      rutas: 0.02 + 0.98 * tramo(-0.1, 0.4, p),
      caudalRutas: tramo(0.2, 0.5, p),
      solo: (((t * 0.13 + p * 1.2) % 1) + 1) % 1 * 3,
      nucleo: 1,
      fogonazo: 0,
      fuente: tramo(-1, -0.8, p),
    }, t, calidad, vertical);
  },
};
