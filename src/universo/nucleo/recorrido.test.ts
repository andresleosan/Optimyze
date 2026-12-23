import { describe, expect, it } from 'vitest';
import { escenas } from '../../textos/escenas';
import { rutaFicha, rutas } from '../../textos/rutas';
import { distancia, avance, lugarDesdeScroll, lugarEn, poseEn, progresoDe, sitio, type Toma } from './recorrido';
import { ejes, largo, monotona, punto } from './mate';

const tramos = [[0, 1000], [2000, 5000], [6000, 6000], [7000, 9000]] as const;
const tomas: Toma[] = [{ p: 0, ojo: [0, 2, 30], desvio: [0.4, 0] }, { p: 0.5, ojo: [8, 1, 18] }, { p: 1, ojo: [12, 0, 6] }];
const viaje = Array.from({ length: 4 }, () => ({ tomas }));

describe('del scroll al avance', () => {
  it('crece siempre, sin saltos, y empieza y acaba en los extremos', () => {
    let antes = -1;
    for (let y = -50; y <= 9500; y += 10) {
      const u = avance(lugarDesdeScroll(tramos, y));
      expect(u).toBeGreaterThanOrEqual(antes < 0 ? 0 : antes);
      expect(u - Math.max(0, antes)).toBeLessThan(1.02); // un tramo sin alto (6000) se cruza de una vez
      antes = u;
    }
    expect(avance(lugarDesdeScroll(tramos, -50))).toBe(0);
    expect(antes).toBe(7);
  });
  it('lugarEn deshace avance y progresoDe da 0..1 dentro de la escena', () => {
    for (const u of [0, 0.4, 1, 1.5, 2, 4.7, 7]) expect(avance(lugarEn(u, 4))).toBeCloseTo(u);
    expect(progresoDe(1, 2.5)).toBe(0.5);
    expect(progresoDe(2, 3.5)).toBe(-0.5);
  });
});

describe('cámara', () => {
  it('es continua en todo el recorrido, también al enlazar escena y viaje', () => {
    for (const aspecto of [1.78, 0.46]) {
      let a = poseEn(viaje, 0, aspecto);
      for (let u = 0.002; u <= 7; u += 0.002) {
        const b = poseEn(viaje, u, aspecto);
        expect(distancia(a.ojo, b.ojo)).toBeLessThan(4);
        expect(punto(ejes(a)[2], ejes(b)[2])).toBeGreaterThan(0.99); // no gira de golpe
        a = b;
      }
    }
  });
  it('los ejes son ortonormales y cada astro queda a la vista al llegar', () => {
    for (let i = 0; i < 4; i++) {
      const pose = poseEn(viaje, 2 * i, 1.78), [d, r, f] = ejes(pose);
      expect(largo(d)).toBeCloseTo(1);
      expect(punto(d, r)).toBeCloseTo(0);
      const s = sitio(i);
      expect(punto([s[0] - pose.ojo[0], s[1] - pose.ojo[1], s[2] - pose.ojo[2]], f)).toBeGreaterThan(0);
    }
  });
});

describe('servicios del viaje', () => {
  it('cada servicio del catálogo sale una vez en el viaje y tiene página en los dos idiomas', () => {
    const enViaje = escenas.flatMap((e) => ('fichas' in e ? [...e.fichas] : []));
    expect([...enViaje].sort()).toEqual(rutas.flatMap((r) => r.fichas.map((f) => f.id)).sort());
    for (const id of enViaje) for (const l of ['en', 'es'] as const) expect(rutaFicha(id, l)).toMatch(/^\/.+\/(#.+)?$/);
  });
  it('una intención de búsqueda por página: ni títulos ni URL repetidos, y títulos que caben en Google', () => {
    for (const l of ['en', 'es'] as const) {
      expect(new Set(rutas.map((r) => r.titulo[l])).size).toBe(rutas.length);
      expect(new Set(rutas.map((r) => r.url[l])).size).toBe(rutas.length);
      for (const r of rutas) expect(r.titulo[l].length).toBeLessThanOrEqual(60);
    }
  });
});

it('la curva monótona pasa por sus puntos y no rebota entre ellos', () => {
  const ps = [0, 0.5, 0.64, 0.7, 0.785, 0.85, 1], vs = [0, 0.5, 0.585, 0.532, 0.5, 0.15, 0.15];
  ps.forEach((p, i) => expect(monotona(ps, vs, p)).toBeCloseTo(vs[i]!));
  let previo = monotona(ps, vs, 0.64);
  for (let p = 0.64; p <= 1; p += 0.001) {
    const v = monotona(ps, vs, p);
    expect(v).toBeLessThanOrEqual(previo + 1e-12);
    previo = v;
  }
});
