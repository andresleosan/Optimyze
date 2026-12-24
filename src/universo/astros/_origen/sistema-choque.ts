// El gran choque: un cuerpo como Marte roza el mundo, la roca fundida se abre en un brazo que da la vuelta, se cierra en anillo y se recoge en la Luna.
// Procedencia: escrito para este proyecto. Órbitas keplerianas y enfriamiento de cuerpo negro son física de dominio público.
import type { Malla, Pincel, Programa } from '../../nucleo/pincel';
import { cruz, por, punto, suma, unidad, type V3 } from '../../nucleo/mate';
import { GLSL, GOLPE, R, datos, tramo, type Cuadro } from './comun';

/** Hacia dónde sale lo arrancado: rasante, en el sentido en que girará la Luna. */
const RASANTE = unidad(cruz(GOLPE, unidad([0.16, 1, -0.10])));
/** El cuerpo que llega: su sitio y su tamaño, hasta que se hunde del todo. */
export function intruso(c: Cuadro): { en: V3; rad: number; calor: number } | null {
  const l = 1 - c.llega, k = tramo(0, 0.16, c.choque);
  if (c.llega <= 0 || k >= 1) return null;
  const lejos = suma(por(RASANTE, -19 * l), suma(por(GOLPE, 6.5 * l * l), [0, 9 * l * l, 0])), roce = por(GOLPE, R + 0.74);
  return { en: suma(suma(roce, lejos), suma(por(GOLPE, -1.35 * k), por(RASANTE, 1.15 * k))), rad: 0.8 * (1 - 0.55 * k) * tramo(0, 0.45, c.llega), calor: 0.32 + 0.4 * c.llega ** 2 + 1.1 * k };
}

// Camino de cada trozo, igual para chispas y rocas. Unos caen; los demás entran en órbita, cada uno a su altura y a su ritmo.
const CAMINO = GLSL + `uniform float uK, uAL, uA0, uF0; uniform vec3 uL1, uL2, uSol;
vec3 calor(float T){ T = clamp(T, 0.0, 1.0); return mix(mix(vec3(0.30,0.022,0.004), vec3(1.0,0.21,0.028), smoothstep(0.0, 0.45, T)), vec3(1.0,0.63,0.29), smoothstep(0.42, 1.0, T))*(0.04+T*T*2.3); }
vec3 camino(vec3 h, vec3 g, float k, out float vive){
  vec3 z = h3(uint(h.z*22.0)+77u); h.y = 0.5+(z.x-0.5)*0.9+(h.y-0.5)*0.35; g.z = 0.5+(z.y-0.5)*0.85+(g.z-0.5)*0.30;    // salen en haces, no en bloque
  float re = 0.02+0.10*z.z*z.z+0.05*fract(h.z*22.0), k0 = max(k-re, 0.0), rf = mix(2.35, 5.7, pow(g.y, 0.85)), a, r, f; vive = step(1e-4, k0);
  if(h.x < 0.34){                                                                       // cae: sube en cortina y vuelve
    float u = k0/(0.10+0.24*g.y); vive *= smoothstep(1.0, 0.93, u); r = R*0.98+(0.5+3.4*g.y)*u*(1.0-u)*2.0; a = uA0+(h.y-0.5)*0.30+u*(0.25+1.25*g.x)*(0.5+g.y); f = uF0+(g.z-0.5)*(0.25+1.5*u); }
  else {
    float ju = smoothstep(0.50, 0.93, k-0.06*g.z), om = 8.2*pow(rf/4.6, -1.5), ex = 1.0-exp(-k0*mix(6.0, 14.0, fract(h.z*151.0))); r = mix(R*0.98, rf, ex);
    r *= 1.0+0.16*(g.z-0.5)*sin(k0*om+h.y*6.0)*exp(-k0*3.0); float ini = uA0+(h.y-0.5)*0.5, ks = 0.50+0.06*g.z, as = ini+(ks-re)*om; a = ini+k0*om+uT*0.03*om/8.0;
    if(ju > 0.0){ float d = as-uAL; d -= TAU*floor(d/TAU+0.5); a = uAL+(d+a-as)*(1.0-ju); r = mix(r, 4.6+(g.x-0.5)*0.5, ju); }
    f = (uF0*cos(a-uA0)+(g.z-0.5)*2.0*sin(a-uA0+0.30))*exp(-k0*5.5)+(g.x-0.5)*0.05; vive *= 1.0-smoothstep(0.90, 0.99, k-0.06*g.z); }
  return ((uL1*cos(a)+uL2*sin(a))*cos(f)-cross(uL1,uL2)*sin(f))*r; }
float alSol(vec3 P){ float b = dot(P, uSol); return b > 0.0 ? 1.0 : mix(0.25, 1.0, smoothstep(R*0.72, R*1.22, length(P-uSol*b))); }
`;
const VS_RESTOS = CAMINO + `uniform float uEstrella; out vec2 vQ; out float vLen; out vec3 vCol;
void main(){
  uint id = uint(gl_InstanceID)+1u; vec3 h = h3(id*7u), g = h3(id*13u+5u); float v, w0; vec3 P = camino(h, g, uK, v), Q = camino(h, g, max(uK-0.010-0.012*exp(-uK*7.0), 0.0), w0);
  vec4 A = proyectar(P), B = proyectar(Q); if(v <= 0.0 || A.w < 0.3 || B.w < 0.3){ gl_Position = vec4(2,2,2,1); return; }
  float m = h1(id*19u), tam = 0.008+0.042*pow(m, 9.0), asp = uRes.x/uRes.y, px = 1.3/uRes.y, wq = tam/(A.w*uFov), w = max(wq, px), T = exp(-max(uK-0.05*h.z, 0.0)*mix(2.6, 0.9, m))*(0.45+0.50*g.x*g.x);
  vec2 pa = A.xy/A.w*vec2(asp,1), pb = B.xy/B.w*vec2(asp,1), d = pa-pb; float len = min(length(d), 0.16); vec2 dir = len > 1e-5 ? normalize(d) : vec2(1,0), nr = vec2(-dir.y, dir.x), e = esquina();
  float s = mix(-w*2.4, len+w*2.4, e.x*0.5+0.5); vec2 pos = pa-dir*(len-s)+nr*e.y*w*2.4; vQ = vec2(s, e.y*w*2.4)/w; vLen = len/w;
  vCol = (calor(T)*0.85+vec3(0.50,0.38,0.29)*(m > 0.6 ? 0.50 : 0.12)*uEstrella*alSol(P)*(1.0-0.8*T))*v*(1.0-0.70*smoothstep(0.55, 0.95, uK))*min(wq/px, 1.0)/(1.0+0.035*vLen)*smoothstep(0.0, 0.02, uK);
  gl_Position = vec4(pos.x/asp, pos.y, A.z/A.w, 1.0);
}`;
const FS_RESTOS = `in vec2 vQ; in float vLen; in vec3 vCol; out vec4 o;
void main(){ float dx = vQ.x-clamp(vQ.x, 0.0, vLen); o = vec4(vCol*exp(-(dx*dx+vQ.y*vQ.y)*1.1)*mix(0.15, 1.0, clamp(vQ.x/max(vLen,1e-4), 0.0, 1.0)), 0.0); }`;
// Trozos grandes de verdad: roca con cara de día y cara de noche, y grietas que se apagan.
const VS_ROCAS = CAMINO + `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; out vec3 vN, vP, vO; out float vT;
void main(){ uint id = uint(gl_InstanceID)+9001u; vec3 h = h3(id*7u), g = h3(id*13u+5u); h.x = 0.2+0.8*h.x; float v; vec3 C = camino(h, g, uK, v), ej = enEsfera(id*3u); float a = uK*(9.0+14.0*g.x)+uT*0.3*g.z+h.y*6.0, m = h1(id*19u);
  float tam = (0.022+0.115*pow(m, 3.0))*v*smoothstep(0.0, 0.06, uK); vec3 est = mix(vec3(0.65), vec3(1.25), h3(id*23u)); vO = aPos+g*20.0; vN = girarEje(normalize(aNor/est), ej, a); vP = C+girarEje(aPos*est, ej, a)*tam;
  vT = exp(-uK*mix(4.2, 2.2, m)); gl_Position = v <= 0.0 ? vec4(2,2,2,1) : proyectar(vP); }`;
const FS_ROCAS = CAMINO + `uniform float uEstrella; in vec3 vN, vP, vO; in float vT; out vec4 o;
void main(){ vec3 n = normalize(vN+(ruido4(vO*4.0).xyz-0.5)*0.9); float g = crestas(vO*2.3, 3); vec3 c = vec3(0.23,0.185,0.155)*(0.6+0.8*ruido(vO*6.0))*(vec3(1.0,0.86,0.68)*3.2*uEstrella*max(dot(n,uSol),0.0)*alSol(vP)+vec3(0.10,0.045,0.02)*vT+0.02);
  o = vec4(c+calor(vT*(0.35+0.95*g))*(0.25+1.6*g*g), 1.0); }`;
// La lámina de roca fundida: un brazo que avanza desde el golpe, se cierra en anillo, se enfría y se recoge.
const VS_LAMINA = `uniform float uTam; uniform vec3 uL1, uL2; void main(){ vec2 e = esquina()*uTam; gl_Position = proyectar(uL1*e.x+uL2*e.y); }`;
const FS_LAMINA = CAMINO + `uniform sampler2D uGas; uniform float uEstrella; out vec4 o;
void main(){ vec3 rd = rayo(gl_FragCoord.xy), n = -cross(uL1,uL2); float dn = dot(rd,n), t = -dot(uOjo,n)/dn; if(t < 0.0 || abs(dn) < 1e-3) discard; vec3 P = uOjo+rd*t; float r = length(P); if(r < R || r > 6.4) discard;
  float a = atan(dot(P,uL2), dot(P,uL1)), om = 8.2*pow(r/4.6, -1.5), d = a-uA0; d -= TAU*floor(d/TAU); float cab = uK*om*0.96, cu = 0.0;
  for(int i=0;i<3;i++) { float x = d+TAU*float(i); cu += smoothstep(0.0, 0.9, cab-x)*smoothstep(0.0, 1.1, x); } cu = 1.4*(1.0-exp(-cu));
  float av = R+(4.6)*(1.0-exp(-uK*9.0)), gi = (a-uK*om*0.8)/TAU; vec4 G = textureLod(uGas, vec2(gi, 0.06+(r-R)*0.050), 0.0), H = textureLod(uGas, vec2(gi*2.0+0.3, 0.42+(r-R)*0.11), 0.0);
  float junta = smoothstep(0.50, 0.95, uK), den = cu*smoothstep(av, av-1.3, r+(G.a-0.5)*0.8)*smoothstep(R*1.02, R*1.35, r)*(0.10+1.3*G.r*H.g)*smoothstep(0.02, 0.16, uK)*exp(-cuad((r-mix(3.7,4.6,junta))/mix(1.7,0.45,junta)))*(1.0-smoothstep(0.72, 0.98, uK));
  float T = exp(-uK*1.15)*(0.42+0.75*H.r*G.r+0.2*H.g)*mix(1.2, 0.85, (r-R)/4.0), al = 1.0-exp(-den*0.9/max(abs(dn), 0.25));
  o = vec4((calor(T)*1.25+vec3(0.30,0.20,0.14)*uEstrella*0.22*alSol(P))*al, al*0.8); }`;
const VS_VAPOR = `uniform vec3 uPos; uniform float uTam; out vec2 vQ; void main(){ vec2 e = esquina(); vQ = e; gl_Position = proyectar(uPos+(uBase[0]*e.x+uBase[1]*e.y)*uTam-uBase[2]*0.6); }`;
const FS_VAPOR = `uniform float uK; in vec2 vQ; out vec4 o; void main(){ float d = length(vQ), n = fbm(torcer(vec3(vQ*2.2, uK*4.0), 0.7), 4), f = smoothstep(0.30, 0.75, n+0.35*(1.0-d))*smoothstep(1.0, 0.15, d);
  float T = exp(-uK*7.0); o = vec4(mix(vec3(0.75,0.10,0.02), vec3(1.0,0.55,0.22), T*(1.2-d))*f*0.8*T*T, f*0.25*T); }`;

let restos: Programa, rocas: Programa, lamina: Programa, vapor: Programa, piedra: Malla;
export function prepararChoque(k: Pincel) {
  restos = k.programa('origen-restos', VS_RESTOS, FS_RESTOS);
  rocas = k.programa('origen-rocas', VS_ROCAS, FS_ROCAS);
  lamina = k.programa('origen-lamina', VS_LAMINA, FS_LAMINA);
  vapor = k.programa('origen-vapor', VS_VAPOR, FS_VAPOR);
  piedra = k.icosfera(1, (d) => 0.82 + 0.2 * Math.sin(d[0] * 3.1 + 1.3) * Math.cos(d[1] * 2.7 + d[2] * 2) + 0.13 * Math.sin(d[1] * 6.3 + d[0] * 4.1) * Math.cos(d[2] * 5.7));
}
const suyos = (c: Cuadro) => ({ ...datos(c), uK: c.choque, uAL: c.lunaAng, uA0: Math.atan2(punto(GOLPE, c.l2), punto(GOLPE, c.l1)), uF0: Math.asin(-punto(GOLPE, cruz(c.l1, c.l2))) });
const hay = (c: Cuadro) => c.choque > 0 && c.choque < 1;
export function dibujarRocas(k: Pincel, c: Cuadro) {
  if (hay(c)) k.mallas(rocas, suyos(c), piedra, c.calidad === 0 ? 16 : 90);
}
export function dibujarRestos(k: Pincel, c: Cuadro, gas: WebGLTexture | null) {
  if (!hay(c)) return;
  const d = suyos(c), kv = c.choque;
  if (gas) k.sellos(lamina, { ...d, uGas: gas, uTam: Math.min(6.4, R + 0.9 + 4.6 * (1 - Math.exp(-kv * 9))) }, 1, 'tapa');
  k.sellos(restos, d, c.calidad === 0 ? 600 : c.calidad === 1 ? 3400 : 5200);
  if (kv < 0.4) k.sellos(vapor, { uK: kv, uPos: suma(por(GOLPE, R * 1.02), por(RASANTE, 0.8 * tramo(0, 0.4, kv))), uTam: 0.5 + 3.2 * (1 - Math.exp(-kv * 7)) }, 1, 'tapa');
}
