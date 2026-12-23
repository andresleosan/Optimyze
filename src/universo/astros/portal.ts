// La «O» de Optimyze: un agujero negro visto casi de frente. Al avanzar se aleja hasta ser un punto de luz y se apaga.
import { smooth, clamp } from '../nucleo/tiempo';
import type { Astro } from '../nucleo/motor';
import type { Programa } from '../nucleo/pincel';
import { B_CRITICO, GLSL_AGUJERO, baseDisco, tabla } from './_agujero-comun';

/** Radio aparente del anillo de fotones en unidades del astro, mientras el agujero no ha empezado a alejarse (p ≤ 0,3). */
export const RADIO_ANILLO = B_CRITICO;
const LENTE = 14; // hasta dónde se dobla el cielo, en radios de Schwarzschild

/** Tamaño del agujero según p: 1 = el de la letra; después huye más deprisa que la cámara, como algo que se aleja de verdad. */
export const tamano = (p: number) => Math.exp(-6 * clamp((p - 0.3) / 0.7, 0, 2) ** 1.35);

const FS = `
uniform float uVida; out vec4 o;
${GLSL_AGUJERO}
void main(){
  vec3 rd = rayo(gl_FragCoord.xy); Lente l = lente(rd);
  if(l.b > ${LENTE}.0){ o = vec4(0.0); return; }
  float k = smoothstep(${LENTE}.0, 5.0, l.b), sb = sombra(l), nitidez = smoothstep(0.05, 0.9, l.b-BC);
  vec4 s = discoYAnillo(l);
  // El cielo ya está pintado sin curvar: se suma la diferencia con el curvado, así los títulos de detrás siguen viéndose.
#ifdef BAJA
  const vec3 dif = vec3(0.0);                                                  // en calidad baja, sin lente sobre las estrellas
#else
  vec3 dif = cielo(curvado(l, k))*nitidez - cielo(rd);
#endif
  vec3 c = s.rgb + (1.0-s.a)*(1.0-sb)*dif + halo(l)*k + negro(sb);
  o = vec4(c, s.a + (1.0-s.a)*sb)*uVida;
}`;
// Cuando ya no se distingue el anillo queda una chispa: mismo color, brillo que se apaga con la distancia.
const VS_CHISPA = `
uniform float uEscala, uVida; out vec2 vQ; out float vL;
void main(){ vec4 c = proyectar(vec3(0.0)); float px = uEscala*3.4*pxPorUnidad(vec3(0.0)); vQ = esquina()*4.0;
  vL = uVida*smoothstep(9.0, 2.0, px)*smoothstep(0.02, 0.5, px); c.xy += esquina()*vec2(uRes.y/uRes.x, 1.0)*26.0/uRes.y*c.w; gl_Position = c; }`;
const FS_CHISPA = `
in vec2 vQ; in float vL; out vec4 o;
void main(){ float d = dot(vQ, vQ); o = vec4(vec3(1.0,0.78,0.48)*vL*(4.5*exp(-d*7.0)+0.22*exp(-d*0.8)), 0.0); }`;

let agujero: Programa, barato: Programa, chispa: Programa;

export const astro: Astro = {
  id: 'portal',
  radio: LENTE,
  tono: [[0.16, 0.20, 0.42], [0.34, 0.20, 0.40]],
  tomas: [
    { p: 0, ojo: [0, 0, 30], fov: 0.42, desvioV: [0, 0.2] },
    { p: 1, ojo: [0, 0, 22], fov: 0.5, desvioV: [0, 0.2] },
  ],
  preparar(k) {
    agujero = k.programa('portal', null, FS);
    barato = k.programa('portal-baja', null, '#define BAJA\n' + FS);
    chispa = k.programa('portal-chispa', VS_CHISPA, FS_CHISPA);
    tabla(k);
  },
  dibujar(k, { p, calidad }) {
    const s = tamano(p), vida = 1 - smooth(clamp((p - 0.86) / 0.12));
    if (vida <= 0) return;
    const d = { uTabla: tabla(k), uEscala: s, uVida: vida, uDisco: baseDisco([0.34, 0.30, 0.90]), uRadios: [2.5, 7.6], uCalor: [4700, 0.6, 4.2, 3.0] };
    k.cuerpo(calidad ? agujero : barato, d, LENTE * s, [0, 0, 0], 'libre');
    k.sellos(chispa, d, 1, 'libre');
  },
};
