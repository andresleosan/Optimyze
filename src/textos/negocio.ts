// Datos del negocio y precios. Solo los confirma el dueño; mientras `confirmado` sea false, producción no se publica.
import type { Idioma } from './tipos';

export const negocio = {
  nombre: 'Optimyze',
  correo: 'optimyze.je@gmail.com',
  identidad: {
    nombreLegal: 'Optimyze',
    forma: { en: 'Sole trader', es: 'Autónomo' },
    calle: '42 Bath Street',
    localidad: 'St Helier',
    codigoPostal: 'JE2 4ST',
    pais: 'JE',
    direccion: '42 Bath Street, St Helier, JE2 4ST, Jersey',
  },
  registroPrivacidad: '104243',
  /** Interruptor único de los textos de los dos idiomas: borrador hasta que el dueño los apruebe. */
  textos: { confirmado: false },
  avisoPrivacidad: { confirmado: false },
  /** Perfiles profesionales enlazados (LinkedIn…). Sin ninguno también vale, pero lo confirma el dueño. */
  perfiles: { confirmado: false, enlaces: [] as { nombre: string; url: string }[] },
};

/** Libras. Paquetes: aprobados por el dueño el 23-dic-2026. */
export const precios = {
  primero: { unico: 1950 },
  segundo: { arranque: 2940, mes: 895, meses: 6 },
} as const;
export const libras = (n: number, idioma: Idioma) => `£${n.toLocaleString(idioma === 'es' ? 'de' : 'en-GB')}`; // 'de': punto de millar también con cuatro cifras
