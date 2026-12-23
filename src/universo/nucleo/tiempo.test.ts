import { describe, expect, it } from 'vitest';
import * as T from './tiempo';

describe('salto', () => {
  it('su envolvente sube y baja una sola vez', () => {
    let cambios = 0;
    let previo = 0;
    let subiendo = true;
    for (let k = 0; k <= 1.0001; k += 0.01) {
      const e = T.envolventeSalto(k);
      if (subiendo && e < previo) {
        subiendo = false;
        cambios++;
      } else if (!subiendo && e > previo) cambios++;
      previo = e;
    }
    expect(cambios).toBe(1);
    expect(T.envolventeSalto(0)).toBe(0);
    expect(T.envolventeSalto(1)).toBe(0);
  });
  it('la luz se apaga rápido y se recupera despacio', () => {
    expect(T.seguirLuz(1, 0, 0.1)).toBeLessThan(0.4);
    expect(T.seguirLuz(0, 1, 0.1)).toBeCloseTo(0.05);
  });
});

describe('ritmo de dibujo', () => {
  it.each([60, 90, 120, 144])('dibuja 60 fotogramas por segundo con un refresco de %i Hz', (hz) => {
    let previo: T.RitmoDibujo | null = null;
    let dibujos = 0;
    for (let i = 0; i < hz; i++) {
      const ahora = i * 1000 / hz;
      const ritmo = T.programarDibujo(ahora, 0, previo);
      if (!ritmo) continue;
      previo = ritmo;
      dibujos++;
    }
    expect(dibujos).toBe(60);
  });

  it('reduce a 30 dibujos por segundo en reposo y recupera el ritmo con el scroll', () => {
    let previo = T.programarDibujo(3000, 0, null);
    expect(previo?.enReposo).toBe(true);
    let dibujos = 0;
    for (let ahora = 3000 + 1000 / 120; ahora < 4000; ahora += 1000 / 120) {
      const ritmo = T.programarDibujo(ahora, 0, previo);
      if (!ritmo) continue;
      previo = ritmo;
      dibujos++;
    }
    expect(dibujos).toBe(29);
    const reanudado = T.programarDibujo(4000, 4000, previo);
    expect(reanudado?.enReposo).toBe(false);
    expect(T.programarDibujo(4000 + 1000 / 60, 4000, reanudado)).not.toBeNull();
  });
});

describe('calidad', () => {
  const correr = (e: T.EstadoGobernador, ms: number, dt: number) => {
    const ordenes: number[] = [];
    for (let t = 0; t < ms; t += dt) {
      const g = T.gobernador(e, dt);
      if (g) ordenes.push(g);
    }
    return ordenes;
  };
  it('a 60 Hz estables no baja de nivel, y un tirón suelto no cuenta', () => {
    const e: T.EstadoGobernador = {};
    expect(T.gobernador(e, 400)).toBe(0); // compilación de shaders al arrancar
    expect(correr(e, 4000, 16.7).filter((g) => g < 0)).toHaveLength(0);
  });
  it('baja si los fotogramas son lentos de forma sostenida', () => {
    expect(correr({}, 3000, 40)).toContain(-1);
  });
  it('baja también si no llega ni a 10 fotogramas por segundo', () => {
    expect(correr({}, 6000, 130)).toContain(-1);
  });
  it('sube a prueba; si no aguanta, vuelve atrás y no lo reintenta', () => {
    const e: T.EstadoGobernador = {};
    expect(correr(e, 7000, 16.7)).toEqual([1]);
    expect(correr(e, 1500, 40)).toEqual([-1]); // al subir no aguanta
    expect(correr(e, 20000, 16.7)).toEqual([]);
  });
});
