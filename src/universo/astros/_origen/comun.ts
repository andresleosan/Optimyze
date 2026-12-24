// El origen de un mundo: lo que comparten `demanda` (cómo nace) y `regreso` (cómo recibe a todos).
// `guion` convierte el avance de la escena en el estado de cada pieza; las piezas solo dibujan ese estado.
import type { Datos } from '../../nucleo/pincel';
import { cruz, por, suma, unidad, type V3 } from '../../nucleo/mate';
import { clamp, mix, smooth } from '../../nucleo/tiempo';

export const R = 1.6; // radio del mundo, que está en el origen
export const S: V3 = [-9, 2.2, -19]; // la estrella
export const N: V3 = unidad([0.10, 1, 0.13]); // normal del plano del sistema
export const RJ = 32, AJ = 2.84, TJ = 4.2; // Júpiter: órbita, ángulo y tamaño
export const RL = 4.6, TL = 0.52; // Luna: órbita y tamaño
export const E1 = unidad(cruz([0, 0, 1], N)), E2 = cruz(N, E1);
export const GOLPE: V3 = unidad([0.62, 0.38, 0.72]), P_GOLPE = 0.655; // el gran choque: por dónde llega y cuándo
export const FARO: V3 = unidad([-0.74, 0.42, 0.18]); // de dónde viene la campaña: el faro de la escena anterior
export const CAIDA: V3 = unidad([0.42, 0.30, 0.86]), P_CAIDA = 0.062; // la primera roca: dónde cae y cuándo
const v3 = (v: V3) => `vec3(${v.map((x) => x.toFixed(5))})`;
/** Constantes para los sombreadores. */
export const GLSL = `const float R = ${R.toFixed(2)}, RJ = ${RJ.toFixed(1)}, RL = ${RL.toFixed(2)}; const vec3 S = ${v3(S)}, N = ${v3(N)}, E1 = ${v3(E1)}, E2 = ${v3(E2)}, FARO = ${v3(FARO)};\n`;
export const tramo = (a: number, b: number, x: number) => smooth(clamp((x - a) / (b - a)));
/** Punto del plano del sistema a distancia r de la estrella. */
export const enPlano = (r: number, a: number): V3 => suma(S, suma(por(E1, r * Math.cos(a)), por(E2, r * Math.sin(a))));

/** Todo de 0 a 1 salvo lo que se indica. */
export interface Cuadro {
  p: number; t: number; calidad: 0 | 1 | 2; vertical: boolean;
  /** Rocas que llegan: cada una es un cliente. */
  gente: number;
  /** Cuánto se pasa la demanda de lo que el mundo puede atender. */
  desborde: number;
  /** Temblor del eje. */
  temblor: number;
  /** Nube de la que nace la estrella, y cuánto se ha hundido hacia el centro. */
  nube: number; cae: number;
  /** Condición 1, valores y objetivos: la estrella encendida. */
  estrella: number;
  /** Condición 2, estrategia: Júpiter, y los carriles que abre. */
  jupiter: number; carriles: number;
  /** Condición 3, infraestructura: el choque (0 contacto, 1 restos recogidos) y la Luna ya formada. */
  choque: number; llega: number; luna: number;
  /** Roca fundida; mares, nubes y tierra viva; ciudades encendidas. */
  fusion: number; vida: number; ciudades: number;
  /** Vapor que tapa el mundo y no lo deja enfriarse; lluvia en la que se convierte cuando el ritmo baja. */
  velo: number; lluvia: number;
  /** Los clientes entran en espiral tranquila y cada uno enciende una luz. */
  fluye: number;
  /** La cámara se aleja y aparecen los demás sistemas. */
  fin: number;
  /** Lo que el visitante quita al final: estrella, Júpiter, Luna. */
  falta: readonly [number, number, number];
  // Derivados
  eje: V3; mundo: number[]; sol: V3; lunaEn: V3; lunaAng: number; l1: V3; l2: V3; jupiterEn: V3;
}

/** Eje del mundo. Al tambalearse, su punta dibuja un aro, como una peonza; con temblor 0 queda quieto, inclinado como el de la Tierra. */
const EJE = unidad([0.25, 0.92, 0.31]), EJE1 = unidad(cruz(EJE, [0, 0, 1])), EJE2 = cruz(EJE, EJE1);
export function ejeEn(p: number, t: number, temblor: number): V3 {
  const a = t * 1.25 + p * 22, r = temblor * (0.5 + 0.09 * Math.sin(a * 0.37 + 1));
  return unidad(suma(EJE, suma(por(EJE1, r * Math.cos(a)), por(EJE2, r * Math.sin(a)))));
}

type Entrada = Omit<Cuadro, 'eje' | 'mundo' | 'sol' | 'lunaEn' | 'lunaAng' | 'l1' | 'l2' | 'jupiterEn'>;
export function cuadro(e: Entrada): Cuadro {
  const { p, t, vertical } = e, eje = ejeEn(p, t, e.temblor);
  const g = t * 0.05 + p * 5, u1 = unidad(cruz(eje, [0.2, 0.1, 1])), u2 = cruz(eje, u1), c = Math.cos(g), s = Math.sin(g);
  const el = unidad([0.16, 1, -0.10] as V3), l1 = unidad(cruz(el, [0, 0, 1])), l2 = cruz(l1, el), lunaAng = (vertical ? 2.36 : 2.16) + 0.08 * Math.sin(t * 0.05) + (p - 0.85) * (vertical && p < 0.85 ? -3.6 : 1.6); // en vertical nace más atrás, para que quepa
  return {
    ...e, eje, l1, l2, lunaAng, sol: unidad(S),
    mundo: [...suma(por(u1, c), por(u2, s)), ...eje, ...suma(por(u1, -s), por(u2, c))], // columnas: ejes propios del mundo
    lunaEn: suma(por(l1, RL * Math.cos(lunaAng)), por(l2, RL * Math.sin(lunaAng))),
    jupiterEn: enPlano(RJ, AJ - (1 - Math.max(e.jupiter, 1 - e.falta[1])) * 0.8 * (1 - e.fin)),
  };
}

/** La película de `demanda`. */
export function guion(p: number, t: number, calidad: 0 | 1 | 2, vertical: boolean, falta: readonly [number, number, number]): Cuadro {
  const [f1, f2, f3] = falta, choque = clamp((p - P_GOLPE) / 0.078);
  return cuadro({
    p, t, calidad, vertical, falta,
    gente: 0.02 + 0.05 * tramo(0.05, 0.1, p) + 0.93 * tramo(0.15, 0.32, p),
    desborde: Math.max(tramo(0.22, 0.33, p) * (1 - tramo(0.69, 0.78, p)), f3 * 0.9, f2 * 0.6),
    temblor: Math.max(mix(0.12, 1, tramo(0.2, 0.33, p)) * (1 - tramo(0.67, 0.76, p)), f3),
    nube: tramo(-0.3, -0.02, p) * (1 - tramo(0.56, 0.68, p)),
    cae: tramo(0.39, 0.51, p),
    estrella: tramo(0.44, 0.52, p) * (1 - 0.96 * f1),
    jupiter: tramo(0.55, 0.63, p) * (1 - f2),
    carriles: tramo(0.50, 0.65, p) * (1 - f2),
    llega: clamp((p - P_GOLPE + 0.04) / 0.04), choque,
    luna: tramo(0.60, 0.97, choque) * (1 - f3),
    fusion: Math.max(mix(0.10, 1, tramo(0.2, 0.34, p)) * (1 - 0.35 * tramo(0.44, 0.6, p)) * (1 - tramo(0.73, 0.80, p)) + 0.4 * tramo(0, 0.1, choque) * (1 - tramo(0.2, 0.9, choque)), 0),
    velo: Math.max(tramo(0.25, 0.37, p) * (1 - 0.35 * tramo(0.46, 0.56, p)) * (1 - tramo(0.02, 0.30, choque)), tramo(0.70, 0.728, p) * (1 - tramo(0.75, 0.792, p))), lluvia: tramo(0.745, 0.765, p) * (1 - tramo(0.805, 0.84, p)),
    vida: tramo(0.745, 0.815, p),
    ciudades: tramo(0.79, 0.86, p),
    fluye: tramo(0.77, 0.84, p) * (1 - f3) * (1 - 0.8 * f2),
    fin: tramo(0.965, 1, p),
  });
}

/** El cuadro, listo para cualquier sombreador: cada uno declara los uniformes que use. */
export const datos = (c: Cuadro): Datos => ({
  uGente: c.gente, uDesborde: c.desborde, uTemblor: c.temblor, uNube: c.nube, uCae: c.cae, uEstrella: c.estrella, uJupiter: c.jupiter, uCarriles: c.carriles,
  uChoque: c.choque, uLuna: c.luna, uFusion: c.fusion, uVida: c.vida, uCiudades: c.ciudades, uVelo: c.velo, uLluvia: c.lluvia, uFluye: c.fluye, uFin: c.fin, uFalta: c.falta,
  uEje: c.eje, uMundo: c.mundo, uSol: c.sol, uGolpe: GOLPE, uLunaEn: c.lunaEn, uLunaAng: c.lunaAng, uL1: c.l1, uL2: c.l2, uJupiterEn: c.jupiterEn,
});
