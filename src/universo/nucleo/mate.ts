// Matemática de cámara: vectores, base y curvas. Sin DOM ni WebGL; se prueba en Node.
export type V3 = readonly [number, number, number];

export const suma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const por = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const largo = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unidad = (a: V3): V3 => por(a, 1 / (largo(a) || 1));
export const mezcla = (a: V3, b: V3, t: number): V3 => suma(por(a, 1 - t), por(b, t));

/** Postura de cámara. `desvio` corre el centro óptico en pantalla (y en [-1,1], x en [-aspecto, aspecto]) para dejar sitio al texto. */
export interface Pose {
  ojo: V3;
  mira: V3;
  fov: number; // tan(fov/2)
  giro: number; // rad
  desvio: readonly [number, number];
}

/** Ejes de la cámara en el mundo: derecha, arriba, adelante. */
export function ejes(pose: Pose): [V3, V3, V3] {
  const f = unidad(resta(pose.mira, pose.ojo));
  const alto: V3 = Math.abs(f[1]) > 0.999 ? [0, 0, 1] : [0, 1, 0];
  const d = unidad(cruz(f, alto));
  const a = cruz(d, f);
  const c = Math.cos(pose.giro), s = Math.sin(pose.giro);
  return [suma(por(d, c), por(a, s)), suma(por(a, c), por(d, -s)), f];
}

/** Curva suave que pasa por los nudos (Hermite con pendientes finitas, nudos no uniformes). */
export function curva(ps: number[], vs: number[][], p: number): number[] {
  const n = ps.length;
  if (n === 1 || p <= ps[0]!) return vs[0]!;
  if (p >= ps[n - 1]!) return vs[n - 1]!;
  let i = 0;
  while (p > ps[i + 1]!) i++;
  const h = ps[i + 1]! - ps[i]!, t = (p - ps[i]!) / h;
  const pend = (k: number, c: number) => {
    const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1);
    return (vs[b]![c]! - vs[a]![c]!) / (ps[b]! - ps[a]!);
  };
  const t2 = t * t, t3 = t2 * t;
  return vs[i]!.map((v0, c) => (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * h * pend(i, c) + (3 * t2 - 2 * t3) * vs[i + 1]![c]! + (t3 - t2) * h * pend(i + 1, c));
}

/** Como curva(), de un solo valor y sin pasarse nunca de los puntos: entre dos claves sube o baja, no rebota (Fritsch–Butland). */
export function monotona(ps: readonly number[], vs: readonly number[], p: number): number {
  const n = ps.length;
  if (p <= ps[0]!) return vs[0]!;
  if (p >= ps[n - 1]!) return vs[n - 1]!;
  let i = 0;
  while (p > ps[i + 1]!) i++;
  const cuesta = (k: number) => (vs[k + 1]! - vs[k]!) / (ps[k + 1]! - ps[k]!);
  const pend = (k: number) => {
    if (k === 0 || k === n - 1) return cuesta(k && k - 1);
    const a = cuesta(k - 1), b = cuesta(k);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = ps[i + 1]! - ps[i]!, t = (p - ps[i]!) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * vs[i]! + (t3 - 2 * t2 + t) * h * pend(i) + (3 * t2 - 2 * t3) * vs[i + 1]! + (t3 - t2) * h * pend(i + 1);
}
