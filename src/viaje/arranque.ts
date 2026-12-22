import { montarViaje } from './control';
import { enlazarPausa, seguirSecciones, vigilarCarrera } from './pagina';

enlazarPausa();
seguirSecciones();
vigilarCarrera();
// La escena no compite con el primer pintado: se monta en reposo, con el texto ya en pantalla.
const canvas = document.querySelector<HTMLCanvasElement>('#viaje');
if (canvas) (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1)))(() => montarViaje(canvas), { timeout: 1500 });
