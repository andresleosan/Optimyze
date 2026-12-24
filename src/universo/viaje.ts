// Une la página (scroll, enlaces, foco, preferencias) con el motor del universo.
// Regla de oro: el contenido se ve aunque este bucle no corra nunca.
import * as T from './nucleo/tiempo';
import { ejes, largo, por, resta, suma, type V3 } from './nucleo/mate';
import { Motor, type Astro } from './nucleo/motor';
import { avance, lugarDesdeScroll, poseEn, type Toma } from './nucleo/recorrido';

const modulos = import.meta.glob<{ astro: Astro; RADIO_ANILLO?: number }>(['./astros/*.ts', '!./astros/_*.ts']);

/** Fotogramas quietos de cada escena (movimiento reducido o pausa). Por defecto, el centro. */
const QUIETOS: Record<string, number[]> = { portal: [0], horizonte: [0.6], demanda: [0.015, 0.075, 0.14, 0.215, 0.27, 0.35, 0.42, 0.472, 0.527, 0.585, 0.677, 0.745, 0.81, 0.885, 0.99], agujero: [0.5, 1], regreso: [0.6] };
const TOPE_POLVO = 9; // unidades de mundo por fotograma: por encima, la estela no crece más
const LEJOS: readonly Toma[] = [{ p: 0, ojo: [0, 0, 60] }];

interface Parada {
  el: HTMLElement;
  id: string;
  astro: Astro | null;
  tomas: readonly Toma[];
  servicios: HTMLElement[];
  anillo: HTMLElement | null;
  /** Bloque cuyos botones cambian la escena, y entre qué avances se ve. */
  mando: { el: HTMLElement; de: number; a: number } | null;
}

export function montarViaje(canvas: HTMLCanvasElement): void {
  const raiz = document.documentElement;
  const consulta = new URLSearchParams(location.search);
  // Ayudas de prueba sin GPU: `?software` permite el dibujo por software; `?directo` va al fotograma exacto del scroll, sin inercia.
  const directo = consulta.has('directo');
  const software = directo || consulta.has('software');
  const mandoDe = (el: HTMLElement | null) => el && { el, de: Number(el.style.getPropertyValue('--de')), a: Number(el.style.getPropertyValue('--a')) };
  const paradas: Parada[] = [...document.querySelectorAll<HTMLElement>('[data-parada]')].map((el) => ({
    el, id: el.dataset.parada!, astro: null, tomas: LEJOS, servicios: [...el.querySelectorAll<HTMLElement>('[data-foco]:not(canvas)')], anillo: el.querySelector<HTMLElement>('[data-anillo]'), mando: mandoDe(el.querySelector<HTMLElement>('[data-mando]')),
  }));
  if (!paradas.length) return;
  let motor: Motor;
  try {
    motor = new Motor(canvas, software);
  } catch {
    raiz.dataset.viaje = 'no'; // sin WebGL2 útil: página en flujo normal con el fondo en CSS
    return;
  }

  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  let pausa = raiz.hasAttribute('data-pausa');
  const fija = () => pausa || reducido.matches;
  const focoFijo = Number(canvas.dataset.foco ?? -1);

  let tramos: [number, number][] = [];
  let u = 0, vel = 0, luz = 0, reloj = 0, foco = -1, focoK = 0, senalado = -1, fijado = -1, encendido = -1, mandoVisto = false, tocado = false;
  let polvo: V3 = [0, 0, 0];
  let ojoAntes: V3 | null = null;
  let ultimo: number | null = null, raf = 0, sucio = true, vivo = false;
  let ultimaActividad = performance.now();
  let ritmo: T.RitmoDibujo | null = null;
  const gob: T.EstadoGobernador = {};
  let salto: { t0: number; destino: HTMLElement; movido: boolean } | null = null;
  let seguro = 0, quieto = -1;
  let radioAnillo = 0;
  let porCargar = false, finCarrera = 0, ritmoMedio = 0;

  // --- astros: se cargan los de alrededor y se compilan antes de que hagan falta ---
  const pedidos = new Set<number>();
  async function cargar(i: number) {
    const p = paradas[i];
    if (!p || pedidos.has(i)) return;
    pedidos.add(i);
    try {
      const m = await modulos[`./astros/${p.id}.ts`]?.();
      if (!m) return;
      if (m.RADIO_ANILLO) radioAnillo = m.RADIO_ANILLO;
      p.astro = m.astro;
      p.tomas = m.astro.tomas;
      motor.preparar(m.astro);
      colocarAnillo();
      ojoAntes = null; // la cámara pasa de provisional a definitiva: eso no es movimiento
      sucio = true;
    } catch {
      pedidos.delete(i); // sin red: se volverá a intentar al pasar por aquí
    }
  }

  // --- la «O» del nombre es el agujero negro: su anillo cae exactamente sobre la letra ---
  function colocarAnillo() {
    const p = paradas.find((x) => x.anillo && x.astro);
    if (!p || !radioAnillo) return;
    // La letra tal como está al empezar la escena, sea cual sea el punto del viaje en que se mida.
    const antes = p.el.style.getPropertyValue('--p');
    p.el.style.setProperty('--p', '0');
    const r = p.anillo!.getBoundingClientRect(), fondo = p.anillo!.closest('.fondo')!;
    const y = r.top - (getComputedStyle(fondo).position === 'sticky' ? fondo : p.el).getBoundingClientRect().top;
    p.el.style.setProperty('--p', antes || '0');
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const base = p.astro!.tomas[0]!, fov = (base.fov ?? 0.5) * (w < h ? 1.35 : 1);
    const dist = (radioAnillo * h) / (2 * fov * (r.width / 2));
    const desvio: [number, number] = [(r.left + r.width / 2) / (w / 2) - 1, 1 - (y + r.height / 2 + 0.021 * parseFloat(getComputedStyle(p.anillo!).fontSize)) / (h / 2)]; // la O no está centrada en su caja
    p.tomas = [{ ...base, ojo: por(base.ojo, dist / largo(base.ojo)), desvio, desvioV: desvio }, ...p.astro!.tomas.slice(1)];
  }

  function medir() {
    const y = scrollY;
    tramos = paradas.map(({ el }) => {
      const r = el.getBoundingClientRect(), a = Math.max(0, r.top + y);
      return [a, Math.max(a, r.bottom + y - innerHeight)];
    });
    if (paradas.length === 1) tramos = [[0, Math.max(1, raiz.scrollHeight - innerHeight)]];
    motor.redimensionar(canvas.clientWidth, canvas.clientHeight, devicePixelRatio);
    colocarAnillo();
    ritmo = null; // el lienzo recién ajustado está en blanco: se pinta en este mismo fotograma
    ojoAntes = null;
    sucio = true;
  }

  // --- salto de hipervelocidad desde un enlace de la página ---
  function moverScroll() {
    if (!salto || salto.movido) return;
    salto.movido = true;
    salto.destino.scrollIntoView({ behavior: 'instant', block: 'start' });
    const h = salto.destino.querySelector<HTMLElement>('h1,h2,h3') ?? salto.destino;
    h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
    u = avance(lugarDesdeScroll(tramos, scrollY)); // la cámara reaparece ya en el destino, con la luz apagada
    ojoAntes = null;
  }
  function terminarSalto() {
    if (!salto) return;
    moverScroll();
    salto = null;
    clearTimeout(seguro);
    sucio = true;
  }
  document.addEventListener('click', (ev) => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || fija() || !raf) return;
    const a = (ev.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]:not([data-directo])');
    const destino = a && document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!a || !destino?.closest('[data-parada]')) return;
    ev.preventDefault();
    terminarSalto();
    history.pushState(null, '', a.hash);
    salto = { t0: performance.now(), destino, movido: false };
    void cargar(paradas.findIndex((p) => p.el === destino.closest('[data-parada]')));
    seguro = window.setTimeout(terminarSalto, 1500); // aunque el bucle no corra, se llega
  });
  for (const tipo of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) addEventListener(tipo, () => salto && terminarSalto(), { passive: true });
  addEventListener('scroll', () => { ultimaActividad = performance.now(); }, { passive: true });

  // --- señalar un servicio de la lista enciende su elemento en la escena ---
  for (const p of paradas) {
    const boton = p.mando?.el.querySelector<HTMLAnchorElement>('.boton'), sinNada = boton?.href;
    p.servicios.forEach((s, k) => {
      const entrar = (ev: Event) => {
        if (p.mando && (ev as PointerEvent).pointerType === 'touch') return; // con el dedo se pulsa: rozarlo al desplazarse no cambia nada
        senalado = k; sucio = true; ultimaActividad = performance.now();
        tocado ||= !!p.mando;
      };
      const salir = () => { if (senalado === k) senalado = -1; sucio = true; };
      s.addEventListener('pointerenter', entrar);
      s.addEventListener('focusin', entrar);
      s.addEventListener('pointerleave', salir);
      s.addEventListener('focusout', salir);
      if (p.mando) s.addEventListener('click', () => {
        const quitar = fijado !== k;
        tocado = true;
        soltar();
        if (quitar) {
          fijado = k;
          s.setAttribute('aria-pressed', 'true');
        }
        if (boton) boton.href = quitar ? s.dataset.correo! : sinNada!; // el correo empieza por lo que ha quitado
        sucio = true;
        ultimaActividad = performance.now();
      });
    });
  }
  function soltar() {
    if (fijado >= 0) for (const s of paradas[activa]!.servicios) s.setAttribute('aria-pressed', 'false');
    fijado = senalado = -1;
  }
  // Los botones solo se ven en su momento: si el tabulador llega antes o después, la página va hasta él.
  paradas.forEach(({ mando }, i) => mando?.el.addEventListener('focusin', () => {
    if (mandoVisto || getComputedStyle(mando.el).position !== 'absolute') return;
    const [a, b] = tramos[i]!;
    scrollTo({ top: a + ((b - a) * (mando.de + mando.a)) / 2, behavior: 'instant' });
  }));

  let activa = -1;
  function repartir(lugar: number, dt: number) {
    const i = Math.min(paradas.length - 1, Math.floor(lugar / 2 + 0.25)); // la escena cuyo texto manda
    for (const j of [i - 1, i, i + 1]) paradas[j]?.el.style.setProperty('--p', (lugar - 2 * j).toFixed(4));
    const { mando, servicios } = paradas[i]!, k = lugar - 2 * i;
    // Fuera de su momento los botones no se pueden pulsar, y lo que se quitó vuelve.
    const ver = (si: boolean) => {
      if (si === mandoVisto) return;
      paradas[activa]!.mando!.el.toggleAttribute('data-ve', si);
      if (!si) soltar();
      mandoVisto = si;
    };
    if (i !== activa) {
      ver(false);
      if (activa >= 0) {
        delete paradas[activa]!.el.dataset.activa;
        paradas[activa]!.servicios.forEach((s) => s.removeAttribute('data-encendido'));
      }
      activa = i;
      paradas[i]!.el.dataset.activa = '';
      raiz.dataset.escena = paradas[i]!.id;
      if (!mando) senalado = -1; // al mando se llega con el foco ya puesto en un botón
      foco = encendido = -1;
      focoK = 0;
      porCargar = true;
    }
    if (mando) ver(k > mando.de + 0.007 && k < mando.a - 0.007);
    // Sin cursor, el recorrido va señalando los servicios uno a uno.
    const n = servicios.length;
    // Con mando, y hasta que alguien lo toca, enseña una vez qué pasa si falta la última.
    const auto = mando ? (!tocado && k > mando.de + 0.045 && k < mando.a - 0.012 ? n - 1 : -1) : n && k > 0.12 && k < 0.92 ? Math.min(n - 1, Math.floor(((k - 0.12) / 0.8) * n)) : -1;
    const nuevo = focoFijo >= 0 ? focoFijo : senalado >= 0 ? senalado : fijado >= 0 ? fijado : auto;
    if (nuevo !== encendido) {
      servicios.forEach((s, j) => s.toggleAttribute('data-encendido', j === nuevo));
      encendido = nuevo;
    }
    // Con mando cambia el mundo entero: primero se apaga lo anterior y luego entra lo nuevo (quieto, dt = 1, de una vez).
    if (nuevo !== foco && !(mando && focoK > 0.02 && dt < 1)) {
      if (focoK > 0.05 && nuevo >= 0) focoK *= 0.35;
      foco = nuevo;
    }
    const pide = foco >= 0 && foco === nuevo ? 1 : 0;
    focoK = mando && dt < 1 ? focoK + T.clamp(pide - focoK, -1.6 * dt, 0.9 * dt) : T.seguir(focoK, pide, dt, 5); // con mando, a ritmo constante: da tiempo a ver qué pasa
  }

  function paso(ahora: number) {
    const dt = ultimo == null ? 1 / 60 : Math.min(0.1, Math.max(0.001, (ahora - ultimo) / 1000));
    ultimo = ahora;
    const lugar = lugarDesdeScroll(tramos, scrollY);
    let objetivo = avance(lugar), env = 0, rapidez = 0, rastro = 0; // rapidez: unidades de avance por segundo (2 = una escena)
    if (fija()) {
      const i = lugar.i + (lugar.viaje && lugar.k > 0.5 ? 1 : 0), k = lugar.viaje ? (lugar.k > 0.5 ? 0 : 1) : lugar.k;
      const q = QUIETOS[paradas[i]!.id] ?? [0.5];
      // Donde el texto va por momentos, el fotograma más cercano: es el que casa con lo que se lee.
      const nueva = 2 * i + (paradas[i]!.mando ? q.reduce((m, x) => (Math.abs(x - k) < Math.abs(m - k) ? x : m)) : q[Math.min(q.length - 1, Math.floor(k * q.length))]!);
      const antes = foco;
      repartir(2 * i + k, 1);
      if (nueva === u && foco === antes && !sucio && motor.listo) return;
      u = nueva;
      vel = 0;
      luz = 1;
      focoK = foco >= 0 ? 1 : 0;
      ojoAntes = null;
    } else {
      if (salto) {
        const k = (ahora - salto.t0) / 1100;
        if (k >= 0.5) moverScroll();
        env = T.envolventeSalto(k);
        if (salto.movido) objetivo = avance(lugarDesdeScroll(tramos, scrollY));
        else objetivo = u + dt * 0.5;
        if (k >= 1) terminarSalto();
      }
      const antes = u;
      u = Math.abs(objetivo - u) > 3 ? objetivo : T.seguir(u, objetivo, dt, 7); // un salto enorme (tecla Fin) no recorre todo el universo
      if (Math.abs(u - objetivo) < 1e-4) u = objetivo;
      if (!directo) rapidez = Math.abs(u - antes) / dt;
      luz = T.seguirLuz(luz, 1 - 0.97 * Math.max(env, T.smooth(T.clamp((rapidez - 5) / 5))), dt);
      ritmoMedio = T.seguir(ritmoMedio, Math.min(rapidez, 2), dt, 4);
      const prisa = paradas[activa]?.astro?.prisa, apuro = prisa ? T.smooth(T.clamp(ritmoMedio / prisa - 1)) : 0;
      rastro = apuro > 0 ? Math.exp(-dt / (0.18 * apuro)) : 0;
      reloj += dt;
      if (directo) {
        if (objetivo === quieto && !sucio && motor.listo) return; // sólo se dibuja cuando algo cambia
        quieto = objetivo;
        u = objetivo;
        luz = 1;
        reloj = 4;
        ojoAntes = null; // saltar de un punto a otro no es viajar deprisa: sin estelas
      }
      repartir(u, directo ? 1 : dt);
    }
    // Al cruzar media web de golpe no se carga lo que solo se ve pasar.
    if (porCargar && rapidez < 5) {
      porCargar = false;
      for (const j of [activa, activa + 1, activa - 1]) void cargar(j);
    }
    if (rapidez > 4.5) finCarrera = ahora + 400;
    raiz.toggleAttribute('data-carrera', ahora < finCarrera);
    const pose = poseEn(paradas, u, canvas.width / canvas.height);
    const delta = ojoAntes ? resta(pose.ojo, ojoAntes) : ([0, 0, 0] as V3);
    ojoAntes = pose.ojo;
    const d = largo(delta), corta = d > 1e-6 ? (TOPE_POLVO * Math.tanh(d / TOPE_POLVO)) / d : 0;
    let desp = por(delta, corta);
    if (env > 0) desp = suma(desp, por(ejes(pose)[2], 7 * env));
    else if (!fija()) desp = suma(desp, por(ejes(pose)[2], 0.5 * dt)); // en reposo se sigue flotando hacia delante
    polvo = suma(polvo, desp);
    vel = T.seguir(vel, Math.max(env, T.smooth(T.clamp((d / dt - 60) / 700))), dt, 9);
    sucio = false;
    motor.dibujar(paradas.map((p) => p.astro), paradas, { u, t: reloj, vel: fija() ? 0 : vel, desplazamiento: fija() ? [0, 0, 0] : desp, polvo, foco, focoK, luz, rastro });
    if (motor.roto) {
      parar();
      cambiar('no');
      return;
    }
    if (!vivo && motor.listo && paradas[activa]?.astro) {
      vivo = true;
      raiz.dataset.viaje = 'vivo';
    }
    raiz.toggleAttribute('data-listo', motor.listo && !!paradas[activa]?.astro); // lo esperan las pruebas
    if (!motor.listo) sucio = true;
  }

  /** Pasa de capas fijas a flujo normal, o al revés, sin perder el sitio. */
  function cambiar(modo: 'no' | 'espera') {
    vivo = false;
    raiz.dataset.viaje = modo;
    if (activa > 0) paradas[activa]!.el.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  const bucle = (ahora: number) => {
    raf = requestAnimationFrame(bucle);
    if (fija()) {
      ritmo = null;
      paso(ahora);
      return;
    }
    if (salto) ultimaActividad = ahora;
    const previo = ritmo, sig = T.programarDibujo(ahora, ultimaActividad, previo);
    if (!sig) return;
    // El nivel se cambia antes de pintar: ajustar el lienzo lo borra.
    if (previo && !previo.enReposo && !sig.enReposo) {
      const g = motor.nivel + T.gobernador(gob, ahora - previo.anterior);
      if (g !== motor.nivel && g >= 0 && g <= 2) {
        motor.nivel = g as 0 | 1 | 2;
        medir();
      }
    }
    ritmo = sig;
    paso(ahora);
  };
  const arrancar = () => {
    if (raf || document.hidden || motor.roto || motor.gl.isContextLost()) return;
    ultimo = null;
    ritmo = null;
    ultimaActividad = performance.now();
    raf = requestAnimationFrame(bucle);
  };
  const parar = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    terminarSalto();
  };
  document.addEventListener('viaje-pausa', (ev) => {
    pausa = (ev as CustomEvent<boolean>).detail;
    terminarSalto();
    sucio = true;
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? parar() : arrancar()));
  reducido.addEventListener('change', () => { terminarSalto(); sucio = true; });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    parar();
    cambiar('no'); // sin dibujo, todo el texto a la vista
  });
  canvas.addEventListener('webglcontextrestored', () => {
    const nivel = motor.nivel;
    motor = new Motor(canvas, software);
    motor.nivel = nivel;
    cambiar('espera');
    for (const p of paradas.slice(Math.max(0, activa - 1), activa + 2)) if (p.astro) motor.preparar(p.astro); // los demás, al volver a verlos
    medir();
    arrancar();
  });
  let espera = 0;
  addEventListener('resize', () => {
    clearTimeout(espera);
    espera = window.setTimeout(medir, 120);
  });
  addEventListener('load', medir);
  document.fonts?.ready.then(medir);

  motor.nivel = (Number(consulta.get('nivel') ?? 1) | 0) as 0 | 1 | 2;
  medir();
  u = avance(lugarDesdeScroll(tramos, scrollY)); // al recargar a media página no se cruza todo el universo
  arrancar();
}
