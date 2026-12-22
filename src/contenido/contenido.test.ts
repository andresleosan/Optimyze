import { describe, expect, it } from 'vitest';
import { contenidos, realzar, rutaHub, rutaServicio, secciones, servicios } from './index';

const { en, es } = contenidos;

describe('contenido', () => {
  it('los dos idiomas tienen las mismas listas', () => {
    expect(en.servicios.pilares).toHaveLength(es.servicios.pilares.length);
    expect(en.trabajo.muestras).toHaveLength(es.trabajo.muestras.length);
    expect(en.preguntas.lista).toHaveLength(es.preguntas.lista.length);
    expect(secciones(en)).toHaveLength(secciones(es).length);
  });
  it('las anclas no se repiten dentro de un idioma', () => {
    for (const c of [en, es]) {
      const anclas = [...secciones(c).map((s) => s.ancla), ...c.servicios.pilares.map((p) => p.ancla)];
      expect(new Set(anclas).size).toBe(anclas.length);
    }
  });
  it('el visitante puede localizar fotografía, vídeo, SEO y redes: van resaltados en los pilares', () => {
    const resaltados = (c: typeof es) => c.servicios.pilares.flatMap((p) => p.ayuda.match(/<strong>.*?<\/strong>/g) ?? []);
    expect(resaltados(es)).toHaveLength(4);
    expect(resaltados(en)).toHaveLength(4);
  });
  it('las palabras realzadas salen del propio título: el peso cambia, el texto no', () => {
    for (const i of ['en', 'es'] as const) {
      const c = contenidos[i];
      const titulos: [string, string[]][] = [
        [c.inicio.titular, c.inicio.realce],
        ...[c.servicios, c.trabajo, c.equipo, c.preguntas, c.contacto].map((s): [string, string[]] => [s.titulo, s.realce]),
        ...c.servicios.pilares.map((p): [string, string[]] => [p.nombre, p.realce]),
        ...[servicios[i].hub, ...servicios[i].lista].map((s): [string, string[]] => [s.h1, s.realce]),
      ];
      for (const [titulo, realce] of titulos) {
        const html = realzar(titulo, realce);
        expect(html.match(/<strong>/g) ?? [], titulo).toHaveLength(realce.length);
        expect(html.replace(/<\/?strong>/g, '')).toBe(titulo);
      }
    }
  });
  it('sin muestras, «Nuestro trabajo» sale del menú', () => {
    const sin = { ...es, trabajo: { ...es.trabajo, muestras: [] } };
    expect(secciones(sin)).toHaveLength(secciones(es).length - 1);
  });

  describe('servicios', () => {
    const idiomas = ['en', 'es'] as const;
    it('los dos idiomas tienen los mismos id en el mismo orden y el mismo número de partes y preguntas', () => {
      expect(servicios.es.lista.map((s) => s.id)).toEqual(servicios.en.lista.map((s) => s.id));
      servicios.en.lista.forEach((s, i) => {
        expect(servicios.es.lista[i].partes).toHaveLength(s.partes.length);
        expect(servicios.es.lista[i].preguntas).toHaveLength(s.preguntas.length);
        expect(servicios.es.lista[i].afines).toEqual(s.afines);
        expect(servicios.es.lista[i].pilar).toBe(s.pilar);
      });
      expect(servicios.es.hub.preguntas).toHaveLength(servicios.en.hub.preguntas.length);
    });
    it('los slugs son únicos, en minúsculas ASCII con guiones', () => {
      for (const i of idiomas) {
        const slugs = [servicios[i].hub.slug, ...servicios[i].lista.map((s) => s.slug)];
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      }
    });
    it('afines y pilar apuntan a algo que existe', () => {
      for (const i of idiomas) {
        const ids = servicios[i].lista.map((s) => s.id);
        for (const s of servicios[i].lista) {
          expect(s.pilar).toBeGreaterThanOrEqual(0);
          expect(s.pilar).toBeLessThan(contenidos[i].servicios.pilares.length);
          for (const a of s.afines) {
            expect(ids).toContain(a);
            expect(a).not.toBe(s.id);
          }
        }
      }
    });
    it('los títulos no se repiten entre el hub y los servicios de un idioma', () => {
      for (const i of idiomas) {
        const titulos = [servicios[i].hub.titulo, ...servicios[i].lista.map((s) => s.titulo)];
        expect(new Set(titulos).size).toBe(titulos.length);
      }
    });
    it('el texto sigue como borrador hasta que lo apruebe el dueño', () => {
      expect(servicios.en.revisado).toBe(false);
      expect(servicios.es.revisado).toBe(false);
    });
    it('las rutas llevan barra final y salen de la tabla de slugs', () => {
      expect(rutaHub('en')).toBe('/services/');
      expect(rutaHub('es')).toBe('/es/servicios/');
      expect(rutaServicio('en', 'redes')).toBe('/services/social-media-and-ads/');
      expect(rutaServicio('es', 'redes')).toBe('/es/servicios/redes-sociales-y-anuncios/');
      expect(() => rutaServicio('en', 'no-existe')).toThrow();
    });
  });
});
