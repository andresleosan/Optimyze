// Los clientes de `regreso`: el mundo ya preparado recibe cinco ríos a la vez, uno por canal. Giran en el mismo sentido, se
// ciñen al mundo y se posan en la cara de noche sin separarse.
import type { Pincel, Programa } from '../../nucleo/pincel';
import { datos, type Cuadro } from './comun';
import { COMUN, FS_CHISPA, FS_GAS } from './gente';

const CANAL = COMUN + `
uniform float uCrece;
const vec3 CARA = vec3(0.9391,0.1500,0.3091), DER = normalize(cross(vec3(0,1,0), CARA)), ALTO = cross(CARA, DER);  // la cara que ve la cámara, y su derecha y su arriba
// Campañas, buscadores, IA, redes y correo: oro, marfil, cobre claro, miel y ámbar
const vec3 TINTE[5] = vec3[5](vec3(1.0,0.52,0.13), vec3(1.0,0.69,0.43), vec3(1.0,0.40,0.18), vec3(1.0,0.64,0.27), vec3(1.0,0.36,0.065));
const float ATRAS[5] = float[5](1.95,1.75,2.05,1.80,1.95);               // cuánto viene cada uno desde el fondo
// Un río alrededor del eje de la mirada. s: 0 lejos, 1 en el suelo; j: sitio dentro del cauce; mas: giro de más; caida: dónde se posa (0 = centro de la cara)
vec3 brazo(int k, float s, vec2 j, float mas, float caida){
  float rumbo = -1.85+0.70*float(k)+(uRes.x < uRes.y ? 0.75 : 0.0), cae = max(1.0, 1.94/(2.75-rumbo));   // rumbo: por dónde entra en cuadro (a 4 del centro); el que pasa junto a la Luna se ciñe antes
  float antes = 1.363/cae, fin = antes+2.75+mas, a = fin*(0.40*s+0.60*pow(s, 1.7)), r = 1.74+9.0*exp(-cae*a);
  float an = (0.055+0.15*(r-1.74))*mix(0.50, 1.0, uCrece), baja = smoothstep(0.52, 1.0, s);
  r = mix(r, R*1.012, smoothstep(0.62, 1.0, s))+j.x*an*(1.0-smoothstep(0.75, 1.0, s));
  float te = mix(mix(1.42, ATRAS[k], smoothstep(2.0, 9.0, r)), caida, baja)+j.y*an/r*(1.0-baja), w = rumbo-antes+a;
  return r*(CARA*cos(te)+(DER*cos(w)+ALTO*sin(w))*sin(te));
}
// El texto va a la izquierda en pantalla ancha y abajo en vertical: allí las corrientes casi se apagan
float aire(vec3 p){ vec4 c = proyectar(p); vec2 q = c.xy/max(c.w, 0.1); return uRes.x < uRes.y ? smoothstep(-0.03, 0.20, q.y) : 0.03+0.97*smoothstep(0.02, 0.20, q.x); }
float peso(int k){ return uFoco < 0.0 ? 1.0 : mix(1.0, abs(float(k)-uFoco) < 0.5 ? 1.7 : 0.42, uFocoK); }
float frente(int k, float s){ return smoothstep(0.0, 0.16, uCrece*1.5-0.05*float(k)-s); }
`;
const VS_CANALES = CANAL + `
vec3 donde(uint id, vec3 h, vec3 g, float t){
  int k = int(id%5u); float seg = 22.0/(0.9+0.2*fract(h.x*13.0)), f = fract(h.x*7.0+t/seg+uP*0.55), s = min(f/0.86, 1.0), l = clamp((f-0.86)/0.14, 0.0, 1.0);
  float hebra = floor(g.z*5.0), th = g.y < 0.70 ? hebra*TAU/5.0+(g.x-0.5)*0.7 : g.z*TAU; th += s*7.0+0.4*sin(s*11.0+hebra);        // hebras que se trenzan, como en la campaña
  vec2 j = vec2(cos(th), sin(th))*(g.y < 0.70 ? 0.15+0.75*fract(hebra*0.618+0.3) : 0.10+1.15*g.x);
  vec3 p = brazo(k, s, j, (h.z-0.5)*0.9, 0.12+0.88*sqrt(h.y));
  tinta = TINTE[k]*(0.8+0.4*g.y); tam = 0.8+1.2*g.x*g.x; posada = 0.0; estela = mix(1.0, 0.5, smoothstep(0.7, 1.0, s)); vida = smoothstep(0.02, 0.22, s)*frente(k, s*0.86);
  if(l > 0.0){ p = luz(normalize(p), l, seg*0.14); tinta = mix(tinta, vec3(1.0,0.70,0.34), 0.5); tam = 0.62+0.9*exp(-l*9.0); vida *= (1.0-smoothstep(0.1, 0.4+0.6*step(0.65, g.x), l))*(0.35+0.75*exp(-l*12.0)); }                                              // al posarse, un destello breve; solo algunas se quedan un rato
  vida *= peso(k)*aire(p); return p;
}
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*3u+1u), g = h3(id*5u+7919u);
  if(float(id)/uN > mix(0.30, 1.0, uCrece)){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vec3 b = donde(id, h, g, uT-0.16), a = donde(id, h, g, uT); float m = h1(id+90001u); trazo(a, b, 1.55*mix(0.4+2.2*m*m*m*m, 1.0, posada));
}`;
const VS_CAUCES = CANAL.replace('out vec2 vQ; out float vLen; out vec3 vCol;', 'vec2 vQ; float vLen; vec3 vCol;') + `
out vec2 vU; out float vF; out vec3 vC;
void main(){
  int k = gl_InstanceID; float u = float(gl_VertexID>>1)/80.0, v = float(gl_VertexID&1)*2.0-1.0; vec3 a = brazo(k, u, vec2(0), 0.0, 0.6), b = brazo(k, u+0.004, vec2(0), 0.0, 0.6);
  vU = vec2(u+float(k)*3.7, v); vC = TINTE[k]; vF = 1.05*frente(k, u*0.86)*smoothstep(0.05, 0.25, u)*smoothstep(0.92, 0.62, u)*min(peso(k), 1.25)*smoothstep(1.0, 4.0, dot(a-uOjo, uBase[2]))*mix(0.6, 1.0, uCrece)*aire(a);
  gl_Position = proyectar(a+normalize(cross(b-a, a-uOjo)+1e-6)*v*(0.08+0.20*(length(a)-1.7))*mix(0.50, 1.0, uCrece));
}`;

let canales: Programa, cauces: Programa;
export const preparar = (k: Pincel) => { canales = k.programa('origen-canales', VS_CANALES, FS_CHISPA); cauces = k.programa('origen-cauces', VS_CAUCES, FS_GAS); };
/** crece: de 0 (empiezan a llegar) a 1 (los cinco canales llenos). */
export function dibujar(k: Pincel, c: Cuadro, crece: number) {
  const n = [1450, 4000, 6000][c.calidad]!, d = { ...datos(c), uLejos: 1, uN: n, uCrece: crece };
  k.cintas(cauces, d, 80, 5);
  k.sellos(canales, d, n);
}
