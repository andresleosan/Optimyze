// Del scroll a la cámara. Lógica pura: qué escena toca, en qué punto y desde dónde se mira.
import { clamp, mix, smooth } from './tiempo';
import { curva, largo, mezcla, resta, suma, unidad, type Pose, type V3 } from './mate';

/** Toma de cámara de una escena, en coordenadas del astro (el astro está en el origen). p: 0 = llegada, 1 = salida. */
export interface Toma {
  p: number;
  ojo: V3;
  mira?: V3; // por defecto, el centro del astro
  fov?: number; // tan(fov/2); por defecto 0.5
  giro?: number;
  desvio?: readonly [number, number]; // pantalla ancha: x en fracción de [-1,1] del ancho, y en [-1,1] del alto
  desvioV?: readonly [number, number]; // pantalla vertical; por defecto [0, 0.35]
  /** Cámara propia para pantalla vertical, si la ancha no encuadra bien. */
  ojoV?: V3;
  miraV?: V3;
  fovV?: number;
}

/** Dónde está el visitante: en la escena i (viaje = false) o entre la i y la i+1 (viaje = true). k en [0,1]. */
export interface Lugar {
  i: number;
  viaje: boolean;
  k: number;
}

/** Tramos de scroll [desde, hasta] en que cada escena está quieta en pantalla. Entre tramos se viaja. */
export function lugarDesdeScroll(tramos: readonly (readonly [number, number])[], y: number): Lugar {
  const n = tramos.length;
  for (let i = 0; i < n; i++) {
    const [a, b] = tramos[i]!;
    if (y < a) {
      if (i === 0) return { i: 0, viaje: false, k: 0 };
      const fin = tramos[i - 1]![1];
      return { i: i - 1, viaje: true, k: clamp((y - fin) / Math.max(1, a - fin)) };
    }
    if (y <= b) return { i, viaje: false, k: b > a ? (y - a) / (b - a) : 1 };
  }
  return { i: n - 1, viaje: false, k: 1 };
}

/** Avance global: 2i..2i+1 en la escena i, 2i+1..2i+2 viajando a la siguiente. Es lo que se suaviza. */
export const avance = (l: Lugar) => 2 * l.i + (l.viaje ? 1 : 0) + l.k;
export function lugarEn(u: number, n: number): Lugar {
  const v = clamp(u, 0, 2 * n - 1);
  const e = Math.min(Math.floor(v), 2 * n - 2);
  return { i: e >> 1, viaje: (e & 1) === 1, k: v - e };
}

/** Progreso p de la escena j: 0..1 dentro, -1..0 mientras se llega, 1..2 al irse. Fuera de [-1,2] no se dibuja. */
export const progresoDe = (j: number, u: number) => u - 2 * j;

/** Separación entre astros. El siguiente se ve a lo lejos como un punto de luz antes de viajar a él. */
export const PASO = 600;
export const sitio = (i: number): V3 => [Math.sin(i * 1.9) * 150, Math.sin(i * 1.13 + 1) * 70, -i * PASO];

export function poseDe(tomas: readonly Toma[], p: number, aspecto: number): Pose {
  const vert = aspecto < 1;
  const v = curva(
    tomas.map((t) => t.p),
    tomas.map((t) => {
      const d = vert ? (t.desvioV ?? [0, 0.35]) : (t.desvio ?? [0, 0]);
      // En vertical se abre el campo para que el astro quepa a lo ancho.
      const ojo = (vert && t.ojoV) || t.ojo, mira = (vert && t.miraV) || t.mira || [0, 0, 0];
      return [...ojo, ...mira, (vert && t.fovV) || (t.fov ?? 0.5) * (vert ? 1.35 : 1), t.giro ?? 0, d[0] * aspecto, d[1]];
    }),
    p,
  );
  return { ojo: [v[0]!, v[1]!, v[2]!], mira: [v[3]!, v[4]!, v[5]!], fov: v[6]!, giro: v[7]!, desvio: [v[8]!, v[9]!] };
}

const enMundo = (q: Pose, s: V3): Pose => ({ ...q, ojo: suma(q.ojo, s), mira: suma(q.mira, s) });

/** Cámara en el mundo para un avance global u. */
export function poseEn(escenas: readonly { tomas: readonly Toma[] }[], u: number, aspecto: number): Pose {
  const { i, viaje, k } = lugarEn(u, escenas.length);
  const a = enMundo(poseDe(escenas[i]!.tomas, viaje ? 1 : k, aspecto), sitio(i));
  if (!viaje) return a;
  const b = enMundo(poseDe(escenas[i + 1]!.tomas, 0, aspecto), sitio(i + 1));
  const e = k * k * k * (k * (6 * k - 15) + 10); // arranca y frena suave; en medio, velocidad máxima
  const ojo = mezcla(a.ojo, b.ojo, e);
  const dirA = unidad(resta(a.mira, a.ojo)), dirB = unidad(resta(b.mira, ojo));
  const dir = unidad(mezcla(dirA, dirB, smooth(clamp(k / 0.55))));
  return {
    ojo,
    mira: suma(ojo, dir),
    fov: mix(a.fov, b.fov, e) * (1 + 0.45 * Math.sin(Math.PI * k) ** 2), // el campo se abre al coger velocidad
    giro: mix(a.giro, b.giro, e),
    desvio: [mix(a.desvio[0], b.desvio[0], e), mix(a.desvio[1], b.desvio[1], e)],
  };
}

export const distancia = (a: V3, b: V3) => largo(resta(a, b));
