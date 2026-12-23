import { montarViaje } from './viaje';

// Botón de pausa: vale aunque no haya WebGL. Guarda la preferencia y avisa a la escena.
const raiz = document.documentElement;
const boton = document.querySelector<HTMLButtonElement>('#pausa');
if (boton) {
  const rotular = () => {
    const si = raiz.hasAttribute('data-pausa');
    boton.setAttribute('aria-pressed', String(si));
    boton.title = boton.dataset[si ? 'reanudar' : 'pausar'] ?? '';
  };
  boton.hidden = false;
  rotular();
  boton.addEventListener('click', () => {
    const si = raiz.toggleAttribute('data-pausa');
    rotular();
    try {
      localStorage.setItem('viaje-pausa', si ? '1' : '0');
    } catch {
      /* sin almacenamiento: vale para esta visita */
    }
    document.dispatchEvent(new CustomEvent<boolean>('viaje-pausa', { detail: si }));
  });
}

// La escena no compite con el primer pintado: se monta con el texto ya en pantalla.
const canvas = document.querySelector<HTMLCanvasElement>('#universo');
if (canvas) (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1)))(() => montarViaje(canvas), { timeout: 800 });
