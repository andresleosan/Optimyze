// La primera roca: se la sigue de cerca hasta que arde y cae. Trae hielo, y con él, el agua. Es un cliente: las luces de después son esto mismo.
import type { Pincel } from '../../nucleo/pincel';
import { cruz, ejes, mezcla, por, punto, resta, suma, unidad, type V3 } from '../../nucleo/mate';
import { clamp, mix } from '../../nucleo/tiempo';
import { CAIDA, FARO, P_CAIDA, R, tramo, type Cuadro } from './comun';
import { dibujarPiedra, hornear, prepararForma, type Piedra } from './roca-forma';
import { CAE, dibujarDestello, dibujarFuego, dibujarGolpe, dibujarVapor, prepararFuego } from './roca-fuego';

/** Primera toma de `demanda`: el camino de la roca se cuelga de ella. */
export const TOMA = { ojo: [1.0, 1.4, 10.6] as V3, ojoV: [0.8, 1.7, 13.5] as V3, desvio: [0.34, 0.16] as [number, number], desvioV: [0.16, 0.10] as [number, number] };
const P_SUELTA = 0.010, P_FIN = 0.112;
const girar = (v: V3, e: V3, a: number): V3 => suma(suma(por(v, Math.cos(a)), por(cruz(e, v), Math.sin(a))), por(e, punto(e, v) * (1 - Math.cos(a))));

export function preparar(k: Pincel) {
  prepararForma(k);
  prepararFuego(k);
}

/** Dónde está y cómo, en función solo de p (y de la cámara, que también sale de p). */
function estado(k: Pincel, c: Cuadro) {
  const { p, t, vertical } = c, asp = k.ancho / k.alto, s = clamp((p - P_SUELTA) / (P_CAIDA - P_SUELTA));
  // Al llegar, la cámara la alcanza: se la ve lejos y acaba en primer término, en su tercio de la pantalla
  const falta = 1 - tramo(-0.30, -0.05, p), z = (vertical ? 0.80 : 0.75) * Math.exp(3.4 * falta), sx = mix(vertical ? -0.30 : -0.44, -0.10, falta), sy = mix(vertical ? 0.52 : 0.16, 0.2, falta);
  const enCamara = (ojo: V3, [d, a, f]: readonly [V3, V3, V3], fov: number, dx: number, dy: number) => suma(ojo, suma(suma(por(d, (sx * asp - dx) * z * fov), por(a, (sy - dy) * z * fov)), por(f, z)));
  const ojo0 = vertical ? TOMA.ojoV : TOMA.ojo, de = vertical ? TOMA.desvioV : TOMA.desvio;
  const A0 = enCamara(ojo0, ejes({ ojo: ojo0, mira: [0, 0, 0], fov: 1, giro: 0, desvio: [0, 0] }), vertical ? 0.675 : 0.5, de[0] * asp, de[1]);
  const v = k.vista, A = p < 0 ? enCamara(v.ojo, v.ejes, v.fov, v.desvio[0], v.desvio[1]) : suma(A0, por(resta(v.ojo, ojo0), 1 - tramo(0.3, 1, s)));
  const B = por(CAIDA, R), C = suma(B, por(unidad(suma(por(CAIDA, 0.55), [-0.80, 0.34, 0.1])), 3.4)), f = s ** CAE;
  const centro = mezcla(mezcla(A, C, f), mezcla(C, B, f), f), rumbo = unidad(resta(mezcla(C, B, f), mezcla(A, C, f)));
  const eje = unidad([0.35, 0.85, -0.4]), giro = 0.9 + t * 0.045 + p * 5 + 2.2 * s * s, col = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((e) => girar(girar(e, [0, 0, 1], 0.5), eje, giro));
  const x: Piedra = {
    uCentro: centro, uRumbo: rumbo, uGiro: col.flat(), uTam: mix(vertical ? 0.165 : 0.17, 0.085, tramo(0.4, 1, s)), uArde: tramo(0.28, 0.72, s), uLlama: tramo(0.26, 0.6, s),
    uLuzDe: unidad(suma(FARO, [0, 0, -0.25])), // un poco más a contraluz que la del mundo: manda el contorno
  };
  return { s, x, camino: { uA: A, uC: C, uB: B, uS: s } };
}

const fuera = (c: Cuadro) => c.p > 0.125 || c.p < -0.3;
/** La roca: escribe profundidad. */
export function cuerpo(k: Pincel, c: Cuadro) {
  hornear(k, !fuera(c)); // unas capas por fotograma desde que la escena asoma; si ya hace falta, todas
  if (!fuera(c) && c.p < P_CAIDA) dibujarPiedra(k, estado(k, c).x);
}
/** Su fuego, su estela y lo que levanta al caer. */
export function luz(k: Pincel, c: Cuadro) {
  if (fuera(c)) return;
  if (c.p < P_CAIDA) {
    const { s, x, camino } = estado(k, c);
    dibujarVapor(k, c, x, 1 - tramo(0.25, 0.7, s));
    if (x.uArde > 0) dibujarFuego(k, c, x, camino);
    dibujarDestello(k, x.uCentro, 0.9, 0.85 * tramo(0.55, 0.95, s));
    return;
  }
  const kk = (c.p - P_CAIDA) / (P_FIN - P_CAIDA), aqui = girar(CAIDA, c.eje, 5 * (c.p - P_CAIDA)), t1 = unidad(cruz(c.eje, aqui)), t2 = cruz(aqui, t1);
  if (kk < 1) dibujarGolpe(k, c, kk, aqui, t1, t2, unidad(suma(por(t1, 0.9), por(t2, 0.45))));
  dibujarDestello(k, por(aqui, R * 1.02), 0.9 + 0.9 * kk, 0.9 * Math.exp(-kk * 7));
}
