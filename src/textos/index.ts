import type { Idioma, TextoComun, TextoInicio, TextoPaginas, TextoPrivacidad, TextoServicio } from './tipos';

const archivos = import.meta.glob<{ default: unknown }>('./{en,es}/*.ts', { eager: true });
const leer = <T>(idioma: Idioma, nombre: string): T => {
  const m = archivos[`./${idioma}/${nombre}.ts`];
  if (!m) throw new Error(`Falta el texto src/textos/${idioma}/${nombre}.ts`);
  return m.default as T;
};
export const comun = (i: Idioma) => leer<TextoComun>(i, '_comun');
export const inicio = (i: Idioma) => leer<TextoInicio>(i, '_inicio');
export const paginas = (i: Idioma) => leer<TextoPaginas>(i, '_paginas');
export const privacidad = (i: Idioma) => leer<TextoPrivacidad>(i, '_privacidad');
export const servicio = (i: Idioma, id: string) => leer<TextoServicio>(i, id);
export const idiomas = { en: { html: 'en-GB', hreflang: 'en' }, es: { html: 'es', hreflang: 'es' } } as const;
