// Llega la demanda, no cabe, rompe la empresa; el tiempo retrocede mientras la cámara avanza y aparece el orden que faltaba.
import { clamp } from '../nucleo/tiempo';
import { monotona } from '../nucleo/mate';
import type { Astro } from '../nucleo/motor';
import { crearEscena, tramo } from './_demanda-comun';

// Tiempo de película: avanza con p, se queda quieto en la calma y vuelve hasta el último momento en que se podía intervenir.
const P = [0, 0.5, 0.58, 0.62, 0.68, 0.725, 0.765, 0.855, 1], H = [0, 0.5, 0.58, 0.585, 0.532, 0.514, 0.5, 0.15, 0.15];
const pelicula = (p: number) => monotona(P, H, p); // sin rebotes: la explosión no se repite a la vuelta

const escena = crearEscena();
export const astro: Astro = {
  id: 'demanda',
  radio: 48,
  prisa: 0.045,
  tono: [[0.30, 0.34, 0.80], [0.62, 0.36, 0.42]],
  tomas: [
    { p: 0, ojo: [-3.4, 5.2, 22], desvio: [0.06, -0.06], desvioV: [0.1, 0.36] },
    { p: 0.2, ojo: [-1.6, 5.0, 19.6], desvio: [0.06, -0.06], desvioV: [0.1, 0.36] },
    { p: 0.4, ojo: [0.6, 4.6, 17.4], desvio: [0.05, -0.05], desvioV: [0.05, 0.36] },
    { p: 0.52, ojo: [2.2, 4.3, 16], desvio: [0.03, -0.04], desvioV: [0, 0.36] },
    { p: 0.62, ojo: [3.2, 4.1, 14.9], desvio: [0.02, -0.04], desvioV: [0, 0.36] },
    { p: 0.8, ojo: [2.5, 3.8, 13.6], desvio: [-0.08, -0.02], desvioV: [0, 0.38] },
    { p: 0.9, ojo: [2.0, 3.8, 13.6], desvio: [-0.4, 0], desvioV: [0, 0.4] },
    { p: 1, ojo: [1.2, 3.7, 12.9], desvio: [-0.42, 0], desvioV: [0, 0.38] },
  ],
  preparar: escena.preparar,
  dibujar(k, { p, t, calidad, vertical }) {
    const h = pelicula(p), giro = tramo(0.59, 0.64, p);
    const caos = tramo(0.36, 0.5, h), tau = Math.max(0, (h - 0.503) / 0.077);
    const gente = 0.05 + 0.10 * tramo(0, 0.18, h) + 0.85 * tramo(0.17, 0.46, h);
    const orden = tramo(0.85, 0.9, p), final = tramo(0.96, 1.1, p);
    escena.dibujar(k, {
      anillos: 4,
      caos,
      tau,
      atasco: tramo(0.16, 0.49, h),
      caudales: [
        { sentido: 1, cantidad: gente * (1 - giro), orden: 0 },
        { sentido: -1, cantidad: gente * giro * (1 - tramo(0.83, 0.86, p)), orden: 0 }, // de vuelta a la fuente
        { sentido: 1, cantidad: 0.25 * final, orden: 1 },
      ],
      pelicula: h + Math.max(0, p - 0.85),
      cura: tramo(0.62, 0.76, p),
      guia: tramo(0.6, 0.68, p) * (1 - tramo(0.82, 0.88, p)),
      rutas: clamp((p - 0.84) / 0.1),
      caudalRutas: tramo(0.93, 1, p),
      solo: p > 0.862 ? Math.min(3, ((p - 0.862) / 0.138) * 2.75) : -1,
      nucleo: 1 - tramo(0, 0.25, tau),
      fogonazo: Math.exp(-(((h - 0.518) / 0.016) ** 2)) * (1 - 0.75 * giro),
      fuente: tramo(-1, -0.8, p) * (1 + 0.15 * orden),
    }, t, calidad, vertical);
  },
};
