// Forma del contenido. Un archivo por idioma (`es.ts`, `en.ts`) la cumple con `satisfies Contenido`:
// si a un idioma le falta o le sobra una clave, `pnpm check` falla.
// Secciones, pilares, muestras y preguntas son listas: de ellas salen el menú y las paradas del viaje.

export type Idioma = 'en' | 'es';

/** Texto con énfasis permitido (`<strong>`). Es contenido propio, no entrada de usuarios. */
export type Html = string;

/** Palabras de un título que van en peso fuerte; el resto va en fino. Deben aparecer tal cual en ese título. */
export type Realce = string[];

export interface Pilar {
  ancla: string;
  nombre: string;
  realce: Realce;
  pregunta: string;
  ayuda: Html;
}

export interface Muestra {
  titulo: string;
  texto: string;
  /** Texto alternativo de la imagen, cuando exista. */
  alt: string;
  /** Ruta de la imagen en `public/`, o null mientras no haya pieza autorizada. */
  imagen: string | null;
  /** false = pendiente de permiso del cliente: la compilación estricta falla. */
  aprobada: boolean;
}

export interface Pregunta {
  pregunta: string;
  respuesta: string;
}

export interface Servicio {
  /** Igual en los dos idiomas: empareja las rutas. */
  id: string;
  /** Segmento de ruta en este idioma. */
  slug: string;
  /** Índice en `servicios.pilares` (0..3). */
  pilar: number;
  /** Migas, tarjetas, pie y serviceType. */
  nombre: string;
  /** Etiqueta `<title>`. */
  titulo: string;
  /** Meta description y Service.description. */
  descripcion: string;
  h1: string;
  realce: Realce;
  /** Párrafo bajo el H1. */
  entrada: string;
  /** 1–2 frases para la tarjeta del hub. */
  resumen: string;
  /** H3 de «Qué hacemos». */
  partes: { nombre: string; texto: string; ancla?: string }[];
  paraQuien: string;
  como: string;
  preguntas: Pregunta[];
  /** Ids de servicios relacionados. */
  afines: string[];
}

export interface ContenidoServicios {
  /** false = borrador sin visto bueno: main lleva data-pendiente="texto" y --strict falla. */
  revisado: boolean;
  hub: { slug: string; nombre: string; titulo: string; descripcion: string; h1: string; realce: Realce; entrada: string; preguntas: Pregunta[] };
  rotulos: {
    inicio: string;
    que: string;
    paraQuien: string;
    como: string;
    preguntas: string;
    afines: string;
    todos: string;
    migas: string;
  };
  lista: Servicio[];
}

export interface Contenido {
  /** revisado = false mientras el dueño no apruebe el texto de este idioma: la compilación estricta falla. */
  meta: { titulo: string; descripcion: string; imagenSocialAlt: string; revisado: boolean };
  ui: {
    saltar: string;
    marcaVolver: string;
    menu: string;
    secciones: string;
    /** «de» en «Servicios · 2 de 6». */
    de: string;
    pausar: string;
    otroIdioma: string;
    pendienteImagen: string;
    correoPendiente: string;
    identidadPendiente: string;
    registroPendiente: string;
    etiquetaRegistro: string;
    perfilesPendientes: string;
    noEncontrada: string;
    volverInicio: string;
  };
  inicio: {
    ancla: string;
    menu: string;
    titular: string;
    realce: Realce;
    texto: string;
    accionPrincipal: string;
    accionContacto: string;
  };
  servicios: {
    ancla: string;
    menu: string;
    titulo: string;
    realce: Realce;
    pilares: Pilar[];
    conexion: { ancla: string; titulo: string; texto: string; nota: string };
    apoyo: { rotulo: string; titulo: string; texto: string };
  };
  trabajo: { ancla: string; menu: string; titulo: string; realce: Realce; muestras: Muestra[] };
  equipo: { ancla: string; menu: string; titulo: string; realce: Realce; texto: string };
  preguntas: { ancla: string; menu: string; titulo: string; realce: Realce; lista: Pregunta[] };
  aviso: {
    titulo: string;
    descripcion: string;
    borrador: string;
    responsable: string;
    correoPendiente: string;
    representantePendiente: string;
    fecha: string;
    idiomaAlterno: string;
    queja: string;
    secciones: { titulo: string; parrafos: string[] }[];
  };
  contacto: {
    ancla: string;
    menu: string;
    titulo: string;
    realce: Realce;
    texto: string;
    accion: string;
    /** Asunto prellenado de los enlaces mailto. */
    asunto: string;
  };
}
