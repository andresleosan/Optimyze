// La avalancha, de cerca: rocas grandes que arden y caen, la corona de material que levantan y lo que se escapa al espacio.
// Cada caída acaba en una de las heridas del suelo (`mundo.ts`): primero se ve venir la roca y luego se abre la herida.
import type { Malla, Pincel, Programa } from '../../nucleo/pincel';
import { por, punto, suma, unidad, type V3 } from '../../nucleo/mate';
import { FARO, GLSL, R, datos, tramo, type Cuadro } from './comun';
import { heridas } from './mundo';

const CAE = 0.70; // fracción de la vida de cada herida en que empieza a verse venir la roca siguiente
const LEJOS = 8;

const VS_ROCA = GLSL + `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; uniform vec4 uCaen[8]; uniform vec3 uVienen[8]; uniform float uHay[8];
out vec3 vN, vO, vP, vV; out float vS;
void main(){ int i = gl_InstanceID; vec4 c = uCaen[i]; vec3 g = h3(uint(i)*11u+3u); float a = c.w*5.0+g.y*6.0, tam = (0.055+0.070*g.x)*step(1e-3, c.w)*(1.0-0.35*c.w)*uHay[i]; vec3 e = enEsfera(uint(i)*5u+2u), est = mix(vec3(0.75), vec3(1.25), g);
  vO = aPos*1.7+g*20.0; vN = girarEje(normalize(aNor/est), e, a); vP = c.xyz+girarEje(aPos*est, e, a)*tam; vV = -uVienen[i]; vS = c.w; gl_Position = tam <= 0.0 ? vec4(2,2,2,1) : proyectar(vP); }`;
export const FS_ROCA_VIVA = GLSL + `uniform vec3 uSol; uniform float uEstrella; in vec3 vN, vO, vP, vV; in float vS; out vec4 o;
void main(){ vec4 r = ruido4(vO*3.1); vec3 n = normalize(vN+(r.xyz-0.5)*1.1), l = normalize(mix(FARO, uSol, uEstrella)); float g = crestas(vO*1.4, 3), hielo = smoothstep(0.60, 0.72, ruido(vO*1.1+5.0));
  vec3 c = mix(vec3(0.085,0.068,0.058)*(0.5+1.1*r.w), vec3(0.62,0.70,0.80), hielo*0.85)*(vec3(1.0,0.74,0.48)*3.4*max(dot(n,l), 0.0)+vec3(0.030,0.026,0.045)+vec3(0.30,0.085,0.02)*max(-dot(n, normalize(vP)), 0.0));
  float q = vS*vS*clamp(0.35+0.9*dot(n, vV)+0.7*(g-0.5), 0.0, 1.4);                                      // se pone al rojo por delante, y por las grietas
  o = vec4(c*(1.0-0.8*min(q, 1.0))+mix(vec3(0.9,0.10,0.012), vec3(1.0,0.66,0.28), clamp(q*0.95, 0.0, 1.0))*q*q*3.2, 1.0); }`;

// La cola de fuego: una cinta que se deshace hacia atrás
const VS_COLA = GLSL + `uniform vec4 uCaen[8]; uniform vec3 uVienen[8]; uniform float uHay[8]; out vec2 vU; out float vF; out float vI;
void main(){ int i = gl_InstanceID; vec4 c = uCaen[i]; float u = float(gl_VertexID>>1)/28.0, v = float(gl_VertexID&1)*2.0-1.0, g = h1(uint(i)*11u+3u), s = c.w, an = (0.085+0.10*g)*(1.0-0.70*u)*(0.35+0.65*smoothstep(0.0, 0.06, u))*(0.6+0.6*s);
  vec3 P = c.xyz+uVienen[i]*(u*(0.5+4.2*s*s)-0.07), l = normalize(cross(uVienen[i], P-uOjo)+1e-6); vU = vec2(u, v); vI = float(i); vF = step(1e-3, s)*smoothstep(0.0, 0.25, s)*(0.22+1.5*s*s)*uHay[i]; gl_Position = proyectar(P+l*v*an); }`;
const FS_COLA = `in vec2 vU; in float vF, vI; out vec4 o;
void main(){ float u = vU.x, n = ruido(vec3(u*7.0+vI*9.0-uT*2.6-uP*160.0, vU.y*1.6, vI))*0.6+ruido(vec3(u*17.0-uT*4.0-uP*240.0, vU.y*3.5, vI+7.0))*0.4, b = 1.0-vU.y*vU.y;
  float f = pow(b, 1.0+3.0*u)*exp(-u*3.1)*mix(1.0, smoothstep(0.25, 0.80, n)*1.6, smoothstep(0.02, 0.35, u)); f *= smoothstep(0.0, 0.03, u);
  o = vec4(mix(vec3(1.0,0.20,0.035), vec3(1.0,0.70,0.34), clamp(f*1.5, 0.0, 1.0))*f*vF*1.9, 0.0); }`;

// La corona: hebras de roca fundida que saltan en arco y vuelven a caer; unas pocas ya no vuelven
const VS_CORONA = GLSL + `uniform vec4 uHeridas[8]; uniform float uHay[8]; out vec2 vQ; out float vLen; out vec3 vCol;
vec3 salto(vec3 n, vec3 u, vec3 w, vec3 h, vec3 g, float k, out float vive){
  float ray = floor(h.x*17.0), an = (ray+0.5+(g.x-0.5)*0.35)/17.0*TAU, huye = step(0.88, g.z), alto = (0.08+0.62*h.y*h.y)*(0.45+1.1*fract(ray*0.618)), dura = 0.10+0.22*sqrt(alto), x = k/dura;
  vive = huye > 0.5 ? smoothstep(0.62, 0.10, k) : smoothstep(1.0, 0.86, x); float r = R+(huye > 0.5 ? (1.0-exp(-k*2.2))*(3.0+5.0*h.y) : alto*4.0*x*(1.0-x)), d = (0.05+(0.20+0.38*h.y)*min(x, huye > 0.5 ? 2.5 : 1.0))*(0.7+0.6*h.z);
  return normalize(n*cos(d)+(u*cos(an)+w*sin(an))*sin(d))*r; }
void main(){
  int i = gl_InstanceID&7; uint id = uint(gl_InstanceID)*3u+101u; vec3 h = h3(id), g = h3(id+90000u), n = uHeridas[i].xyz; float k = uHeridas[i].w-0.012*h.z, v, v0;
  if(k <= 0.0 || k > 0.62){ gl_Position = vec4(2,2,2,1); return; }
  vec3 u = normalize(cross(n, vec3(0.13,1.0,0.21))), w = cross(n, u), P = salto(n, u, w, h, g, k, v), Q = salto(n, u, w, h, g, max(k-0.011, 0.0), v0);
  vec4 A = proyectar(P), B = proyectar(Q); float asp = uRes.x/uRes.y, px = 1.4/uRes.y, m = h1(id+7u), w0 = (0.0065+0.016*m*m*m*m)/(A.w*uFov), an = clamp(w0, px, 0.012);
  if(A.w < 0.4 || B.w < 0.4 || v <= 0.0){ gl_Position = vec4(2,2,2,1); return; }
  vec2 pa = A.xy/A.w*vec2(asp,1), d = pa-B.xy/B.w*vec2(asp,1), e = esquina(); float len = min(length(d), 0.22); vec2 dir = len > 1e-5 ? normalize(d) : vec2(0,1), nr = vec2(-dir.y, dir.x); float s = mix(-an*2.2, len+an*2.2, e.x*0.5+0.5);
  vec2 pos = pa-dir*(len-s)+nr*e.y*an*2.2; vQ = vec2(s, e.y*an*2.2)/an; vLen = len/an; float T = exp(-k*mix(9.0, 4.0, m));
  vCol = mix(vec3(0.90,0.075,0.018), mix(vec3(1.0,0.34,0.06), vec3(1.0,0.72,0.38), smoothstep(0.45, 1.0, T)), smoothstep(0.05, 0.45, T))*(0.20+0.70*T)*v*uHay[i]*smoothstep(0.0, 0.03, k)*(0.45+1.1*fract(floor(h.x*17.0)*0.618))*clamp(w0/an, 0.3, 1.0)/(1.0+0.04*vLen);
  gl_Position = vec4(pos.x/asp, pos.y, A.z/A.w, 1.0); }`;
const FS_CORONA = `in vec2 vQ; in float vLen; in vec3 vCol; out vec4 o; void main(){ float x = vQ.x-clamp(vQ.x, 0.0, vLen); o = vec4(vCol*exp(-(x*x+vQ.y*vQ.y)*1.2)*mix(0.12, 1.0, clamp(vQ.x/max(vLen,1e-4), 0.0, 1.0)), 0.0); }`;

let roca: Programa, cola: Programa, corona: Programa, piedra: Malla;
export function preparar(k: Pincel) {
  roca = k.programa('origen-caida', VS_ROCA, FS_ROCA_VIVA);
  cola = k.programa('origen-cola', VS_COLA, FS_COLA);
  corona = k.programa('origen-corona', VS_CORONA, FS_CORONA);
  piedra = k.icosfera(2, (d) => 0.80 + 0.24 * Math.sin(d[0] * 2.7 + 1.3) * Math.cos(d[1] * 2.3 + d[2] * 1.7) + 0.12 * Math.sin(d[1] * 5.9 + d[0] * 4.3) * Math.cos(d[2] * 5.1));
}
/** Cuánto se ve la roca `i`: las tres primeras ya caen antes de la avalancha. */
const cuanto = (p: number, i: number) => (i < 3 ? tramo(0.082, 0.10, p) : tramo(0.185, 0.23, p)) * (1 - tramo(0.415, 0.46, p));
/** De dónde viene la roca que cae en `en`: del lado de la campaña, sin atravesar el mundo. */
function rumbo(en: V3): V3 { const w = suma(por(FARO, 0.9), por(en, 0.5)), d = punto(unidad(w), en); return unidad(suma(w, por(en, Math.max(0, 0.45 - d) * 2.4))); }
export function dibujar(k: Pincel, c: Cuadro) {
  if (cuanto(c.p, 0) <= 0) return;
  const todas = heridas(c).map(({ en, sig, edad }) => {
    const s = Math.max(0, (edad - CAE) / (1 - CAE)), viene = rumbo(sig);
    return { herida: [...en, edad], cae: [...suma(por(sig, R), por(viene, LEJOS * (1 - s * s))), s], viene };
  });
  const d = { ...datos(c), uHeridas: todas.flatMap((x) => x.herida), uCaen: todas.flatMap((x) => x.cae), uVienen: todas.flatMap((x) => x.viene), uHay: todas.map((_, i) => cuanto(c.p, i)) };
  k.mallas(roca, d, piedra, 8);
  k.cintas(cola, d, 28, 8);
  k.sellos(corona, d, 8 * [60, 150, 260][c.calidad]!);
}
