import { en } from './en';
import { es } from './es';
import { servicios as serviciosEn } from './servicios.en';
import { servicios as serviciosEs } from './servicios.es';
import type { Contenido, ContenidoServicios, Idioma } from './tipos';

export const contenidos: Record<Idioma, Contenido> = { en, es };

/** Etiqueta `lang` del HTML, código hreflang y ruta de la portada de cada idioma. */
export const idiomas: Record<Idioma, { html: string; hreflang: string; ruta: string }> = {
  en: { html: 'en-GB', hreflang: 'en', ruta: '/' },
  es: { html: 'es', hreflang: 'es', ruta: '/es/' },
};

export const servicios: Record<Idioma, ContenidoServicios> = { en: serviciosEn, es: serviciosEs };

const baseServicios: Record<Idioma, string> = { en: '/services/', es: '/es/servicios/' };

/** Ruta del hub de servicios, con barra final. */
export function rutaHub(idioma: Idioma): string {
  return baseServicios[idioma];
}

/** Ruta de una página de servicio por su id, con barra final. */
export function rutaServicio(idioma: Idioma, id: string): string {
  const servicio = servicios[idioma].lista.find((s) => s.id === id);
  if (!servicio) throw new Error(`Servicio desconocido: ${id}`);
  return `${baseServicios[idioma]}${servicio.slug}/`;
}

export const rutasPrivacidad = { en: '/privacy/', es: '/es/privacidad/' };

interface Identidad {
  nombreLegal: string;
  forma: Record<Idioma, string>;
  direccion: string;
  calle: string;
  localidad: string;
  codigoPostal: string;
  /** Código ISO 3166-1 alfa-2. */
  pais: string;
  numeroRegistro?: string;
}

interface Perfil {
  nombre: string;
  url: string;
}

/**
 * Datos del negocio que solo puede confirmar el dueño. Mientras `confirmado` sea false,
 * `pnpm check:release --strict` falla y la web no puede ir a producción.
 */
export const negocio = {
  nombre: 'Optimyze',
  correo: { direccion: 'optimyze.je@gmail.com', confirmado: true },
  identidad: {
    datos: {
      nombreLegal: 'Optimyze',
      forma: { en: 'Sole trader', es: 'Autónomo' },
      direccion: '42 Bath Street, St Helier, JE2 4ST, Jersey',
      calle: '42 Bath Street',
      localidad: 'St Helier',
      codigoPostal: 'JE2 4ST',
      pais: 'JE',
    } as Identidad | null,
    confirmado: true,
  },
  registroPrivacidad: { numero: '104243', confirmado: true },
  avisoPrivacidad: { confirmado: false },
  perfiles: { enlaces: [] as Perfil[], confirmado: false },
};

const datosIdentidad = negocio.identidad.datos;
export const identidadPublica = negocio.identidad.confirmado
  && datosIdentidad?.nombreLegal.trim() && datosIdentidad.forma.en.trim() && datosIdentidad.forma.es.trim() && datosIdentidad.direccion.trim()
  ? datosIdentidad : null;
export const correoPublico = negocio.correo.confirmado ? negocio.correo.direccion.trim() : '';

/** Marca con <strong> las palabras de `realce`: un mismo título en dos pesos, sin escribir el texto dos veces. */
export const realzar = (texto: string, realce: string[]) =>
  realce.reduce((t, palabra) => t.replace(palabra, `<strong>${palabra}</strong>`), texto);

/** Secciones de primer nivel, en orden. De aquí salen el menú y el contador «2 de 6». */
export function secciones(c: Contenido) {
  const lista = [c.inicio, c.servicios, c.trabajo, c.equipo, c.preguntas, c.contacto];
  // Sin ninguna muestra, la sección «Nuestro trabajo» y su enlace no se muestran.
  return lista.filter((s) => s !== c.trabajo || c.trabajo.muestras.length > 0);
}
