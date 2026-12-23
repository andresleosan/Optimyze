// Lo que comparten las páginas de contenido: escena que acompaña a cada ruta, títulos en dos pesos y enlaces de contacto.
import { escenas } from '../textos/escenas';
import { negocio } from '../textos/negocio';
import { ruta, rutas } from '../textos/rutas';
import type { Idioma, Ruta } from '../textos/tipos';

/** Todavía no está en rutas.ts: el aviso no compite por ninguna búsqueda. */
export const urlPrivacidad = { en: '/privacy/', es: '/es/privacidad/' };

export const correo = (asunto: string) => `mailto:${negocio.correo}?subject=${encodeURIComponent(asunto)}`;

const conServicios = escenas.filter((e) => 'fichas' in e);

/** Escena de una página de área o servicio: la suya, la de su área o la que contenga su primera ficha. */
export function escenaDe(r: Ruta) {
  const primera = r.fichas[0]!.id;
  const contiene = (e: (typeof conServicios)[number]) => (e.fichas as readonly string[]).includes(primera);
  const e = conServicios.find((e) => e.pagina === r.id) ?? conServicios.find((e) => e.pagina === r.area) ?? conServicios.find(contiene)!;
  return { id: e.id, lado: e.lado, foco: (e.fichas as readonly string[]).indexOf(primera), pagina: e.pagina };
}

/** Parada de la portada a la que se vuelve. El id de la sección es el último tramo de la URL (ver Viaje.astro). */
export const vuelta = (r: Ruta, idioma: Idioma) => `${ruta('inicio').url[idioma]}#${ruta(escenaDe(r).pagina).url[idioma].split('/').at(-2)}`;

/** Parte un título en palabras fuertes y resto fino, sin cambiar ni una letra. */
export function partir(titulo: string): [string, string] {
  for (const re of [/:|(?= (?:in|en) Jersey)/, /(?= (?:for|para|about|antes) )/]) {
    const m = re.exec(titulo);
    const i = m ? m.index + m[0].length : -1;
    if (i > 0 && i <= 36) return [titulo.slice(0, i), titulo.slice(i)];
  }
  return [titulo, ''];
}
/** Letras de la palabra más larga: con eso el título llena su columna sin salirse. */
export const letras = (texto: string) => Math.max(...texto.split(/[\s-]+/).map((p) => p.length));

/** Trozos de un texto; los impares son importes. */
export const cifras = (texto: string) => texto.split(/(£[\d.,]*\d)/);

/** Páginas de un área, con la del área primero. */
export const paginasDe = (area: string) => rutas.filter((r) => r.area === area);
export const areas = rutas.filter((r) => r.tipo === 'area');
