// Botón de pausa: no depende de WebGL. Alterna html[data-pausa], guarda la preferencia y avisa a la escena.
export function enlazarPausa(): void {
  const boton = document.querySelector<HTMLButtonElement>('#pausa');
  if (!boton) return;
  const raiz = document.documentElement;
  boton.hidden = false;
  boton.setAttribute('aria-pressed', String(raiz.hasAttribute('data-pausa')));
  boton.addEventListener('click', () => {
    const si = !raiz.hasAttribute('data-pausa');
    raiz.toggleAttribute('data-pausa', si);
    boton.setAttribute('aria-pressed', String(si));
    try {
      localStorage.setItem('viaje-pausa', si ? '1' : '0');
    } catch {
      /* sin almacenamiento: la pausa vale para esta visita */
    }
    document.dispatchEvent(new CustomEvent<boolean>('viaje-pausa', { detail: si }));
  });
}

/** Pantallas por segundo a partir de las que los letreros pasarían por delante como destellos (WCAG 2.3.1: máximo tres por segundo). */
const CARRERA = 2;

// Mientras se baja muy deprisa, html[data-carrera] apaga los letreros (animaciones.css). No depende de WebGL.
export function vigilarCarrera(): void {
  const raiz = document.documentElement;
  let y = scrollY;
  let t = performance.now();
  let fin = 0;
  addEventListener(
    'scroll',
    () => {
      const ahora = performance.now();
      if (ahora - t < 80) return; // ventana mínima: entre dos eventos seguidos la velocidad es ruido
      const v = Math.abs(scrollY - y) / innerHeight / ((ahora - t) / 1000);
      y = scrollY;
      t = ahora;
      if (v < CARRERA) return;
      raiz.dataset.carrera = '';
      clearTimeout(fin);
      fin = window.setTimeout(() => delete raiz.dataset.carrera, 300);
    },
    { passive: true },
  );
}

// Progreso («Servicios · 2 de 6») y enlace activo del menú. No depende de WebGL.
export function seguirSecciones(): void {
  const secciones = [...document.querySelectorAll<HTMLElement>('main > section[id]')];
  const progreso = document.querySelector<HTMLElement>('#progreso');
  const enlaces = [...document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]')];
  if (!secciones.length) return;
  const de = progreso?.dataset.de ?? '/';
  let actual = -1;
  let pendiente = false;

  const idioma = document.querySelector<HTMLAnchorElement>('#idioma');
  const portada = idioma?.getAttribute('href') ?? '';

  function indice() {
    const raiz = document.documentElement;
    const linea = scrollY + innerHeight * 0.4;
    let i = 0;
    secciones.forEach((s, k) => {
      if (s.getBoundingClientRect().top + scrollY <= linea) i = k;
    });
    if (scrollY + innerHeight >= raiz.scrollHeight - 2) i = secciones.length - 1; // fin de página = última sección
    return i;
  }

  // El conmutador lleva a la sección equivalente; sin ella (Inicio) o sin JavaScript, a la portada.
  function enlazarIdioma(i: number) {
    const otra = secciones[i]!.dataset.otra;
    idioma?.setAttribute('href', otra ? `${portada}#${otra}` : portada);
  }
  // Se recalcula al pulsar: el scroll de un enlace directo puede llegar después del último avance.
  idioma?.addEventListener('click', () => enlazarIdioma(indice()));

  function actualizar() {
    pendiente = false;
    const i = indice();
    enlazarIdioma(i);
    if (i === actual) return;
    actual = i;
    const s = secciones[i]!;
    if (progreso) progreso.textContent = `${s.dataset.nombre} · ${i + 1} ${de} ${secciones.length}`;
    for (const a of enlaces) {
      if (a.hash === `#${s.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }
  addEventListener(
    'scroll',
    () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizar);
      }
    },
    { passive: true },
  );
  addEventListener('resize', actualizar);
  actualizar();
}
