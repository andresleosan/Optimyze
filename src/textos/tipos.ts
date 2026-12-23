// Forma de todos los textos de la web. Un juego por idioma; si falta una clave, `pnpm check` falla.
// Las rutas, títulos y palabras clave viven en rutas.ts; el orden del viaje, en escenas.ts.
export type Idioma = 'en' | 'es';
export type EnIdiomas<T> = Record<Idioma, T>;

export interface Ruta {
  id: string;
  tipo: 'inicio' | 'catalogo' | 'area' | 'servicio' | 'paquetes' | 'preguntas' | 'nosotros' | 'contacto';
  area?: string;
  url: EnIdiomas<string>;
  /** Etiqueta <title>. */
  titulo: EnIdiomas<string>;
  h1: EnIdiomas<string>;
  descripcion: EnIdiomas<string>;
  /** Servicios que explica la página, cada uno con su ancla. */
  fichas: { id: string; ancla: EnIdiomas<string> }[];
  enlaces: string[];
}

export interface Pregunta {
  p: string;
  r: string;
}

/** Un servicio del catálogo. */
export interface Ficha {
  /** De una a tres palabras: rótulo en la escena. */
  corto: string;
  /** Encabezado de su apartado. */
  nombre: string;
  problema: string;
  hacemos: string;
  /** Qué recibe el cliente: de dos a cuatro cosas concretas. */
  recibes: string[];
  /** Cómo se comprueba que ha funcionado. */
  medimos: string;
  /** Límites, quién decide, qué hace falta. */
  nota?: string;
  /** Se explica sin invitar a contratar. */
  enDesarrollo?: true;
}

/** Texto de una página de área o de servicio. La clave es el id de su ruta. */
export interface TextoServicio {
  /** Nombre corto: migas, menús y enlaces. */
  menu: string;
  /** Respuesta directa bajo el H1: 40 a 60 palabras; qué es, para quién y dónde. */
  respuesta: string;
  /** Una o dos frases para tarjetas y listados. */
  resumen: string;
  fichas: Record<string, Ficha>;
  precio: { titulo: string; parrafos: string[] };
  como: { titulo: string; pasos: { nombre: string; texto: string }[] };
  /** Siempre se presenta como ejemplo, nunca como caso real. */
  ejemplo: { titulo: string; parrafos: string[] };
  preguntas: Pregunta[];
  /** Botón, en primera persona del visitante. */
  accion: string;
  /** Asunto del correo que abre ese botón. */
  asunto: string;
}

/** Una escena del viaje con servicios. */
export interface TextoEscena {
  /** Una o dos palabras gigantes, detrás del astro. */
  titular: string;
  /** Línea fina que lo acompaña. */
  linea: string;
  /** Como mucho 30 palabras. */
  texto: string;
}

export interface TextoPaquete {
  /** Nombre propio. */
  nombre: string;
  /** Qué es, en palabras corrientes. */
  descriptivo: string;
  paraQuien: string;
  incluye: string[];
  noIncluye: string[];
  /** Condiciones que van junto al precio. */
  condiciones: string[];
  accion: string;
  asunto: string;
}

export interface TextoComun {
  ui: {
    saltar: string;
    inicio: string;
    menu: string;
    abrirMenu: string;
    cerrarMenu: string;
    recorrido: string;
    pausar: string;
    reanudar: string;
    otroIdioma: string;
    migas: string;
    servicios: string;
    paquetes: string;
    nosotros: string;
    preguntas: string;
    contacto: string;
    privacidad: string;
    problema: string;
    hacemos: string;
    recibes: string;
    medimos: string;
    ejemplo: string;
    notaEjemplo: string;
    enDesarrollo: string;
    tambien: string;
    volverViaje: string;
    verServicio: string;
    verTodos: string;
    escribir: string;
    registro: string;
    noEncontrada: string;
    noEncontradaTexto: string;
    volverInicio: string;
    alMes: string;
    unPago: string;
    puestaEnMarcha: string;
    /** «mínimo 6 meses»: va siempre junto al precio mensual. */
    minimo: string;
    aConvenir: string;
    incluye: string;
    noIncluye: string;
    condiciones: string;
  };
  /** Frase de identidad: la misma en la web, en Google y en directorios. */
  identidad: string;
}

export interface TextoInicio {
  portada: { texto: string; accion: string; bajar: string };
  horizonte: { titular: string };
  demanda: {
    /** Rótulos sueltos sobre las partículas. */
    llegan: [string, string, string];
    saturan: [string, string, string];
    orden: string;
    /** H2 y párrafo que cuentan la escena a quien no la ve. */
    titulo: string;
    texto: string;
  };
  /** Clave: id de la escena. */
  escenas: Record<'gigante' | 'binaria' | 'magnetar' | 'galaxia' | 'nebulosa' | 'regreso' | 'cometa', TextoEscena>;
  forja: TextoEscena & { posibilidades: { nombre: string; texto: string }[] };
  paquetes: { titular: string; linea: string; texto: string; comparar: string };
  final: { titular: string; linea: string; texto: string; accion: string; asunto: string };
}

/** Aviso de privacidad. Mientras negocio.avisoPrivacidad.confirmado sea false se muestra como borrador. */
export interface TextoPrivacidad {
  titulo: string;
  descripcion: string;
  borrador: string;
  responsable: string;
  representantePendiente: string;
  fecha: string;
  queja: string;
  secciones: { titulo: string; parrafos: string[] }[];
}

export interface TextoPaginas {
  catalogo: { respuesta: string; areas: Record<string, string>; preguntas: Pregunta[] };
  paquetes: {
    respuesta: string;
    lista: Record<'primero' | 'segundo' | 'integral', TextoPaquete>;
    /** Tarifas sueltas con las que se compara. */
    suelto: { titulo: string; texto: string; filas: { concepto: string; precio: string }[] };
    empezar: { titulo: string; texto: string };
    impuestos: string;
    preguntas: Pregunta[];
  };
  preguntas: { respuesta: string; grupos: { titulo: string; lista: Pregunta[] }[] };
  nosotros: { respuesta: string; apartados: { titulo: string; parrafos: string[] }[]; investigacion: { titulo: string; texto: string } };
  contacto: { respuesta: string; que: { titulo: string; lista: string[] }; despues: { titulo: string; pasos: string[] }; asunto: string };
}
