// Lógica pura del viaje (sin DOM ni WebGL): se prueba en Node sin GPU.

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Seguidor exponencial independiente de los fps. */
export const seguir = (actual: number, objetivo: number, dt: number, rapidez = 9) =>
  actual + (objetivo - actual) * (1 - Math.exp(-dt * rapidez));

/** Envolvente del salto: una sola subida y una sola bajada. */
export const envolventeSalto = (k: number) => (k <= 0 || k >= 1 ? 0 : Math.pow(Math.sin(Math.PI * k), 1.5));

/** Luz de la escena (1 = normal): se apaga rápido al coger velocidad y se recupera despacio, sin fogonazo. */
export function seguirLuz(previa: number, objetivo: number, dt: number, bajada = 12, subidaMax = 0.5): number {
  return objetivo < previa ? seguir(previa, objetivo, dt, bajada) : Math.min(objetivo, previa + subidaMax * dt);
}

const INTERVALO_ACTIVO = 1000 / 60;
const INTERVALO_REPOSO = 1000 / 30;
const REPOSO_TRAS_MS = 3000;
const TOLERANCIA_RELOJ = 0.25;

export interface RitmoDibujo {
  anterior: number;
  siguiente: number;
  enReposo: boolean;
}

/** Programa como máximo un dibujo por llamada, sin recuperar los fotogramas perdidos. */
export function programarDibujo(ahora: number, ultimaActividad: number, previo: RitmoDibujo | null): RitmoDibujo | null {
  const enReposo = ahora - ultimaActividad >= REPOSO_TRAS_MS;
  const intervalo = enReposo ? INTERVALO_REPOSO : INTERVALO_ACTIVO;
  const vencimiento = previo?.enReposo === enReposo ? previo.siguiente : (previo?.anterior ?? -Infinity) + intervalo;
  if (ahora + TOLERANCIA_RELOJ < vencimiento) return null;
  // Conserva la cadencia en pantallas cuyo refresco no es múltiplo de 60 Hz.
  const base = ahora - vencimiento >= intervalo ? ahora : vencimiento;
  return { anterior: ahora, siguiente: base + intervalo, enReposo };
}

/**
 * Gobernador de calidad. Devuelve -1 (bajar), 0 o +1 (subir un nivel a prueba).
 * - Un tirón suelto (más de 100 ms: compilación, cambio de pestaña) no cuenta; cuatro seguidos, sí.
 * - Tras arrancar o cambiar de nivel hay un segundo de calentamiento.
 * - Sube si aguanta 60 fps durante 5 s; si al subir no aguanta, vuelve atrás y ya no lo intenta más.
 */
export interface EstadoGobernador {
  ema?: number | null;
  t?: number;
  subio?: boolean;
  lentos?: number;
  tope?: boolean;
}
export function gobernador(e: EstadoGobernador, dtMs: number): -1 | 0 | 1 {
  if (dtMs > 100) {
    e.lentos = (e.lentos ?? 0) + 1;
    if (e.lentos < 4) return 0;
    dtMs = 100;
  } else e.lentos = 0;
  e.t = (e.t ?? 0) + dtMs;
  if (e.t < 1000) return 0;
  e.ema = e.ema == null ? dtMs : e.ema * 0.9 + dtMs * 0.1;
  if (e.ema > 24 && e.t > 1600) {
    if (e.subio) e.tope = true;
    e.subio = false;
    e.t = 0;
    e.ema = null;
    return -1;
  }
  if (!e.tope && e.ema < 18 && e.t > 5000) {
    e.subio = true;
    e.t = 0;
    e.ema = null;
    return 1;
  }
  return 0;
}
