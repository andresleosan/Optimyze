// Constelaciones: los tres paquetes. Estrellas sueltas en profundidad que, vistas desde el sitio justo, forman tres figuras:
// (0) un triángulo, (1) una ruta de siete que sube y (2) la red que une a todas alrededor de un hueco que ya curva la luz.
// Cada figura se define en pantalla (vista desde la última toma) y cada estrella se aleja o acerca por su rayo: solo desde
// allí encajan. Procedencia: todo propio; lente de masa puntual (óptica gravitatoria elemental).
import { poseDe, type Toma } from '../nucleo/recorrido';
import { ejes, por, resta, largo, suma, type V3 } from '../nucleo/mate';
import type { Astro } from '../nucleo/motor';
import type { Programa } from '../nucleo/pincel';

// --- Figuras, en unidades de su propio radio ---
type Punto = readonly [x: number, y: number, hondo: number, talla: number];
const TRIO: Punto[] = [[0.02, 0.66, 0.9, 1.15], [-0.62, -0.46, -0.8, 1], [0.66, -0.30, 0.1, 0.9]];
const RUTA: Punto[] = [[-1.0, -0.86, -0.5, 0.8], [-0.66, -0.42, 0.8, 0.75], [-0.30, -0.54, -0.9, 0.85], [-0.02, -0.08, 0.5, 0.8], [0.36, 0.02, -0.6, 0.9], [0.56, 0.48, 1.0, 0.85], [1.0, 0.86, -0.3, 1.3]];
const polar = (grados: number, r: number, hondo: number, talla: number): Punto => [Math.cos((grados * Math.PI) / 180) * r, Math.sin((grados * Math.PI) / 180) * r, hondo, talla];
const RED: Punto[] = [
  polar(18, 0.66, 0.5, 0.75), polar(66, 0.60, -0.8, 0.6), polar(124, 0.68, 0.7, 0.85), polar(171, 0.60, -0.4, 0.6), polar(221, 0.70, 0.9, 0.7), polar(276, 0.61, -0.9, 0.8), polar(325, 0.69, 0.3, 0.6),
  polar(2, 1.16, -0.7, 0.55), polar(43, 1.04, 0.9, 0.9), polar(88, 1.02, 0.2, 0.55), polar(139, 1.14, -0.9, 0.6), polar(184, 1.12, 0.6, 0.95), polar(214, 1.24, -0.5, 0.5), polar(251, 1.05, 0.4, 0.6), polar(300, 1.08, -0.3, 0.95), polar(338, 1.10, 0.8, 0.5),
];
const N = TRIO.length + RUTA.length + RED.length, R = 3, D = 10, E = 17; // primer índice de ruta, red interior y red exterior

// --- Trazos: [de, a, figura, curva, empieza, acaba] dentro del tiempo de su figura ---
const TRAZOS: number[][] = [
  [0, 1, 0, 0, 0, 0.36], [1, 2, 0, 0, 0.34, 0.70], [2, 0, 0, 0, 0.66, 1],
  ...[0, 1, 2, 3, 4, 5].map((i) => [R + i, R + i + 1, 1, 0, i / 6, (i + 1) / 6]),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => [D + i, D + ((i + 1) % 7), 2, 0, i * 0.055, 0.14 + i * 0.055]),
  ...([[0, 7], [0, 8], [1, 9], [2, 10], [3, 11], [4, 12], [5, 13], [5, 14], [6, 15]] as const).map(([a, b], i) => [D + a, D + b, 2, 0, 0.30 + i * 0.03, 0.46 + i * 0.03]),
  ...([[8, 9], [10, 11], [11, 12], [14, 15], [15, 7]] as const).map(([a, b], i) => [D + a, D + b, 2, 0, 0.5 + i * 0.03, 0.64 + i * 0.03]),
  // los enlaces largos: la tercera figura recoge a las otras dos
  [E + 3, R + 6, 2, 0.10, 0.50, 0.74], [E + 4, R + 4, 2, -0.10, 0.55, 0.80], [E + 5, R + 2, 2, -0.16, 0.60, 0.88],
  [R + 3, 0, 2, 0.12, 0.70, 0.95], [R + 1, 2, 2, 0.08, 0.74, 0.97], [R + 0, 1, 2, -0.12, 0.76, 1],
];

const COMUN = `
const vec3 ORO = vec3(1.0,0.56,0.15), LILA = vec3(0.40,0.39,1.0);
uniform vec3 uFig;                                                // 0..1: cuánto se ha dibujado de cada figura
uniform vec4 uHueco;                                              // centro y radio de Einstein (0 = aún no hay)
float esc(){ return uRes.x < uRes.y ? uRes.x/430.0 : uRes.y/540.0; }             // px por «px de diseño»
// x: encendida en oro; y: atenuada. Con el foco en la tercera se encienden todas.
vec2 foco(float fig){ if(uFoco < -0.5) return vec2(0.0); float si = abs(uFoco-fig) < 0.5 ? 1.0 : uFoco > 1.5 ? 0.8 : 0.0; return uFocoK*vec2(si, 1.0-step(0.5,si)); }
float pulsoRuta(){ return fract(uT/8.0)*8.5-0.6; }                // estrella de la ruta por la que va el pulso
`;

// --- Vía láctea con cuerpo: dos cáscaras de nubes a distinta hondura, para que se deslicen una sobre otra ---
const NUBES = `
vec3 nubes(vec3 ro, vec3 rd){
  vec3 c = vec3(0.0); float L = length(ro);
  for(int i=0;i<2;i++){
    vec3 q = ro + rd*(i==0 ? L+34.0 : max(L-4.0, 8.0));
    float lat = dot(q, normalize(vec3(-0.34,0.90,0.22)))+3.0, lejos = exp(-dot(q,q)/6200.0);
    vec3 x = q*(i==0 ? 0.036 : 0.058) + float(i)*7.3; vec4 w = ruido4(x*0.8+3.0); x += (w.xyz-0.5)*1.1; x += (ruido4(x*2.3+9.0).xyz-0.5)*0.5;
    float n = fbm(x*1.5, 4)/0.94, v = fbm(x*2.1+5.0, 3)/0.875;
    float banda = exp(-lat*lat/(i==0 ? 330.0 : 170.0)), cuerpo = smoothstep(0.32,0.80,n)*(0.16+0.84*banda);
    float polvo = smoothstep(0.44,0.62,v)*banda;                  // vetas oscuras que muerden la banda
    vec3 t = mix(vec3(0.07,0.12,0.50), vec3(0.52,0.40,0.46), smoothstep(0.38,1.0,banda*n*1.45));
    t = mix(t, vec3(0.36,0.08,0.44), smoothstep(0.50,0.78,w.w)*0.42);
    c += t*cuerpo*(0.55+0.9*ruido(q*(i==0 ? 0.30 : 0.55)))*(1.0-0.92*polvo)*lejos*(i==0 ? 0.27 : 0.15);
  }
  return c;
}`;
// Son suaves: se calculan en los vértices de una rejilla (una cinta por fila) y se interpolan. Unas 20 veces más barato que por píxel.
const VS_NUBES = `${COMUN}${NUBES} uniform vec2 uRejilla; out vec3 vC;
void main(){ vec2 e = vec2(float(gl_VertexID>>1), float(gl_InstanceID)+float(gl_VertexID&1))/uRejilla;
  vC = nubes(uOjo, rayo(e*uRes)); gl_Position = vec4(e*2.0-1.0, 0.0, 1.0); }`;
const FS_NUBES = `in vec3 vC; out vec4 o; void main(){ o = vec4(vC, 0.0); }`;

// --- El hueco: repinta el cielo y las nubes de detrás con el rayo ya desviado ---
const FS_HUECO = `${COMUN}${NUBES} out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), a = uHueco.xyz-uOjo; float L = length(a); a /= L;
  float co = dot(rd,a); if(co < 0.05) discard;
  vec3 v = rd/co-a; float b = length(v), e = uHueco.w/L, x = b/e; if(x > 3.4) discard;
  float px = 2.0*uFov/uRes.y/e, w = 1.0-cuad(x/3.4); w *= w;
  vec3 d = normalize(a + v*(1.0 - w/max(x*x,0.02)));              // lente de masa puntual que se apaga en el borde
  float sombra = smoothstep(0.66-px, 0.70+px, x), au = 1.0+1.6*exp(-cuad((x-1.0)/0.22));
  vec3 c = (cielo(d)+nubes(uOjo,d))*au*mix(1.0, sombra, 1.0)*mix(0.62,1.0,smoothstep(0.7,2.4,x));
  float ang = atan(dot(v,uBase[1]), dot(v,uBase[0])), g = max(0.035, 0.8*px);
  c += mix(LILA, vec3(1.0,0.80,0.55), 0.5+0.5*cos(ang-0.9))*(0.55*exp(-cuad((x-0.80)/g)) + 0.05*exp(-abs(x-0.80)*5.0)*sombra)*(0.45+0.55*cuad(0.5+0.5*cos(ang-0.9)));
  o = vec4(c, 1.0);
}`;

// --- Campo de estrellas: tandas de TANDA cuadrados en una sola tira (6 vértices cada uno, los repetidos los separan) ---
const TANDA = 100;
const VS_CAMPO = `${COMUN} out vec2 vE; out vec3 vC; out float vR;
void main(){
  int j = gl_VertexID%6; vec2 esq = vec2(float(clamp(j-1,0,3)&1), float(clamp(j-1,0,3)>>1))*2.0-1.0;
  uint id = uint(gl_InstanceID*${TANDA}+gl_VertexID/6)*5u+901u; vec3 h = h3(id), g = h3(id+1u), f = h3(id+2u);
  vec3 q = enEsfera(id+3u)*92.0*pow(h.x, 0.45);
  if(h.y < 0.5){ vec3 n = normalize(vec3(-0.34,0.90,0.22)); q -= n*(dot(q,n)+3.0)*(1.0-0.16*(0.4+f.x)); }   // la mitad, en el plano de la vía láctea
  float z = dot(q-uOjo, uBase[2]);
  if(z < 1.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vec4 c0 = proyectar(q); if(max(abs(c0.x),abs(c0.y)) > c0.w*1.05){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  if(uHueco.w > 0.0){                                             // las de detrás se apartan del hueco
    vec3 a = uHueco.xyz-uOjo; float L = length(a); a /= L; float D = dot(q-uOjo,a);
    vec3 v = (q-uOjo)/D-a; float b = max(length(v),1e-5);
    if(D > 0.0 && D <= L && b < uHueco.w/L){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }   // ninguna delante del hueco
    if(D > L){ float e = uHueco.w/L*sqrt(1.0-L/D); q = uOjo + (a + v/b*(b+sqrt(b*b+4.0*e*e))*0.5)*D; }
  }
  float lum = 0.026*pow(max(g.x,0.0004), -1.05);                   // muchas débiles, pocas brillantes
  vec3 tinte = mix(mix(vec3(1.0,0.60,0.32), vec3(1.0,0.90,0.78), smoothstep(0.0,0.35,g.y)), vec3(0.58,0.74,1.0), smoothstep(0.45,0.95,g.y+0.1*lum));   // de naranja a azul
  float flujo = lum*cuad(46.0/z), E = esc();
  float amp = min(flujo, 1.0+0.35*log(1.0+flujo)), r = E*(0.60+0.28*min(sqrt(flujo),4.0));
  float tit = 1.0+0.16*sin(uT*(0.8+1.6*f.y)+f.z*TAU);
  vC = tinte*amp*tit*0.95*smoothstep(1.0,7.0,z)*(1.0-0.15*uFocoK*step(-0.5,uFoco));
  vR = r; vE = esq*r*3.0; vec4 c = proyectar(q); c.xy += vE*2.0/uRes*c.w; gl_Position = c;
}`;
const FS_CAMPO = `in vec2 vE; in vec3 vC; in float vR; out vec4 o;
void main(){ float d = dot(vE,vE)/(vR*vR); if(d > 9.0) discard; o = vec4(vC*(exp(-d*1.5)+0.05*exp(-d*0.4)-0.0014), 0.0); }`;

// --- Trazos entre estrellas ---
const VS_TRAZO = `${COMUN} uniform vec4 uEst[${N}], uTr[${TRAZOS.length}]; uniform vec2 uCuando[${TRAZOS.length}]; uniform float uTramos;
out vec4 vQ; out vec4 vL; out vec3 vK;
void main(){
  vec4 s = uTr[gl_InstanceID]; vec2 w = uCuando[gl_InstanceID]; int fig = int(s.z);
  float hecho = clamp((uFig[fig]-w.x)/(w.y-w.x), 0.0, 1.0);
  vec3 a = uEst[int(s.x)].xyz, b = uEst[int(s.y)].xyz, m = (a+b)*0.5 + normalize(cross(b-a, uBase[2]))*length(b-a)*s.w;
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0;
  vec3 p = mix(mix(a,m,u), mix(m,b,u), u), q = p + (mix(m-a, b-m, u))*0.01;
  vec4 c = proyectar(p), n = proyectar(q);
  if(hecho <= 0.0 || c.w < 1.0 || n.w < 1.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); vQ = vec4(0.0); vL = vec4(0.0); vK = vec3(0.0); return; }
  vec2 dir = normalize((n.xy/n.w-c.xy/c.w)*uRes+1e-6), nor = vec2(-dir.y,dir.x);
  float E = esc(), an = 7.0*E;
  vec2 pa = proyectar(a).xy/max(proyectar(a).w,1.0), pb = proyectar(b).xy/max(proyectar(b).w,1.0), pc = c.xy/c.w;
  vL = vec4(length((pc-pa)*uRes)*0.5/E, length((pc-pb)*uRes)*0.5/E, smoothstep(3.0,14.0,c.w), length((pb-pa)*uRes)*0.5/E);
  vQ = vec4(u, lado*an, hecho, float(fig)); vK = vec3(foco(float(fig)), float(gl_InstanceID));
  c.xy += nor*lado*an*2.0/uRes*c.w; gl_Position = c;
}`;
const FS_TRAZO = `${COMUN} in vec4 vQ; in vec4 vL; in vec3 vK; out vec4 o;
void main(){
  float E = esc(), d = abs(vQ.y), u = vQ.x, largoPx = max(vL.w,1.0);
  float fino = exp(-cuad(d/max(0.62*E,0.60))), halo = exp(-d/(1.7*E))*smoothstep(7.0*E,3.0*E,d);
  float libre = smoothstep(4.0,4.0+min(10.0,0.16*largoPx),vL.x)*smoothstep(4.0,4.0+min(10.0,0.16*largoPx),vL.y);  // no toca las estrellas
  float ido = (vQ.z-u)*largoPx, hecho = vQ.z > 0.9995 ? 1.0 : smoothstep(0.0,2.0,ido);
  float cabeza = vQ.z > 0.9995 ? 0.0 : exp(-max(ido,0.0)/16.0)*hecho;
  bool larga = vK.z > ${TRAZOS.length - 6.5};
  float vida = 0.72+0.56*ruido(vec3(u*largoPx*0.022-uT*0.35, vK.z*3.7, uT*0.10));
  vec3 base = mix(LILA*0.9+0.16, LILA*0.75, vK.y), col = mix(base, ORO*2.1, vK.x);
  float f = (larga ? 0.20 : 0.62)*(1.0-0.66*vK.y)*(1.0+0.35*vK.x);
  vec3 c = col*f*vida*(fino+0.13*halo*(1.0+1.2*vK.x));
  c += mix(ORO*2.6+0.3, LILA, vK.y)*cabeza*(fino+0.35*halo);
  if(vQ.w > 0.5 && vQ.w < 1.5 && uFig.y >= 1.0){                 // pulso dorado: de la primera luz a la venta
    float x = (pulsoRuta()-(vK.z-3.0)-u)*largoPx;
    float pul = x > 0.0 ? exp(-x/24.0) : exp(-x*x/5.0), fin = smoothstep(6.0,5.7,pulsoRuta());
    c += (ORO*3.4+0.4)*pul*fin*(1.0+0.9*vK.x)*(fino+0.32*halo)*(1.0-0.7*vK.y);
  }
  o = vec4(c*libre*hecho*vL.z, 0.0);
}`;

// --- Carta celeste: arcos graduados, apenas insinuados. uCar: centro (en la base de la última toma), radio; uCar2: inicio, barrido, marcas, figura ---
const VS_CARTA = `${COMUN} uniform vec4 uCar[9], uCar2[9]; uniform vec3 uEje[2]; uniform float uTramos; out vec4 vQ; out vec2 vK;
void main(){
  vec4 a = uCar[gl_InstanceID], b = uCar2[gl_InstanceID]; float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0;
  float an = b.x+b.y*u, fig = b.w, vis = fig < 2.5 ? smoothstep(0.0,0.7,uFig[int(min(fig,2.0))]) : smoothstep(-0.05,0.35,uP);
  vec3 r = uEje[0]*cos(an)+uEje[1]*sin(an), p = a.xyz+r*a.w; vec4 c = proyectar(p), n = proyectar(p+r*0.05*a.w);
  if(c.w < 1.0 || vis <= 0.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vec2 dir = normalize((n.xy/n.w-c.xy/c.w)*uRes+1e-6); float E = esc(), w = 5.0*E;
  vQ = vec4(u, lado*w, b.z, vis*smoothstep(4.0,16.0,c.w)); if(fig > 2.5) vQ.w *= 0.55; vK = vec2(fig < 2.5 ? foco(fig).x : 0.0, abs(b.y)*a.w*pxPorUnidad(p));
  c.xy += dir*lado*w*2.0/uRes*c.w; gl_Position = c;
}`;
const FS_CARTA = `${COMUN} in vec4 vQ; in vec2 vK; out vec4 o;
void main(){
  float E = esc(), g = max(0.55*E,0.55), linea = exp(-cuad(vQ.y/g));
  float k = vQ.x*vQ.z, i = floor(k+0.5), alto = mod(i,5.0) < 0.5 ? 4.2 : 2.2;   // marca larga cada cinco
  float marca = exp(-cuad((k-i)/vQ.z*vK.y/g))*smoothstep(-0.5*E,0.3*E,vQ.y)*smoothstep(alto*E,(alto-0.8)*E,vQ.y);
  float puntas = smoothstep(0.0,0.12,vQ.x)*smoothstep(1.0,0.88,vQ.x);
  o = vec4(mix(LILA*0.8+0.12, ORO*1.5, vK.x)*(0.10*linea+0.14*marca)*puntas*vQ.w*(1.0+0.8*vK.x), 0.0);
}`;

// --- Estrellas principales ---
const VS_ESTRELLA = `${COMUN} uniform vec4 uEst[${N}]; out vec2 vE; out vec4 vK; out vec3 vC;
void main(){
  vec4 s = uEst[gl_InstanceID]; float i = float(gl_InstanceID), fig = i < 2.5 ? 0.0 : i < 9.5 ? 1.0 : 2.0;
  float en = fig < 0.5 ? smoothstep(0.0,0.2,uFig.x-i*0.3) : fig < 1.5 ? smoothstep(-0.02,0.08,uFig.y-(i-3.0)/6.0) : smoothstep(0.0,0.15,uFig.z-(i-10.0)*0.035);
  if(uFig[int(fig)] >= 1.0) en = 1.0;
  float lle = fig > 0.5 && fig < 1.5 ? exp(-cuad((pulsoRuta()-(i-3.0))*2.6))*step(1.0,uFig.y) : 0.0;   // el pulso pasa por ella
  vec2 f = foco(fig); float z = dot(s.xyz-uOjo,uBase[2]);
  if(z < 1.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vK = vec4(en, max(f.x, lle*0.8), f.y, s.w); vC = cuerpoNegro(5200.0+7000.0*h1(uint(gl_InstanceID)+40u));
  float r = 34.0*esc()*(0.55+0.45*s.w); vE = esquina()*r; vC *= smoothstep(1.0,10.0,z)*min(1.0,cuad(75.0/z))*(1.0+0.08*sin(uT*1.3+i*2.1));
  vec4 c = proyectar(s.xyz); c.xy += vE*2.0/uRes*c.w; gl_Position = c;
}`;
const FS_ESTRELLA = `${COMUN} in vec2 vE; in vec4 vK; in vec3 vC; out vec4 o;
void main(){
  float E = esc(), R = 34.0*(0.55+0.45*vK.w), d = length(vE)/E; if(d > R) discard;
  float s = vK.w*(1.0+0.25*vK.y), borde = cuad(1.0-d/R);
  float nuc = exp(-cuad(d/(1.35*s))), halo = borde*(0.20/(1.0+cuad(d/(2.6*s)))+0.018);
  vec2 q = abs(vE)/E; float g = max(0.42, 0.5/E);                // destello de cuatro puntas, fino y corto
  float cruz = (exp(-cuad(q.y/g))*exp(-q.x/(4.6*s)) + exp(-cuad(q.x/g))*exp(-q.y/(6.4*s)))*borde;
  vec3 frio = mix(vC, vec3(1.0), 0.35), tinte = mix(mix(frio, LILA+0.12, 0.45*vK.x+0.35*vK.z), ORO*1.9, vK.y);
  float br = mix(0.62, 1.0, vK.x)*(1.0-0.62*vK.z);
  o = vec4((mix(frio,vec3(1.0,0.86,0.62),vK.y)*nuc*3.4 + tinte*(halo*(0.8+1.6*vK.x+1.2*vK.y) + cruz*(0.25+0.55*vK.x+0.5*vK.y)))*br, 0.0);
}`;

const tomas: Toma[] = [
  { p: 0, ojo: [-30, 10, 54], desvio: [0, 0.05], desvioV: [0, 0.46] },
  { p: 0.3, ojo: [-13, 4.6, 48], desvio: [0, 0.05], desvioV: [0, 0.46] },
  { p: 0.62, ojo: [-3.6, 1.3, 44], desvio: [0, 0.05], desvioV: [0, 0.46] },
  { p: 1, ojo: [0, 0, 42], desvio: [0, 0.15], desvioV: [0, 0.46] },
];

/** Coloca las figuras para que encajen en pantalla desde la última toma, sea cual sea la proporción de la ventana. */
function colocar(aspecto: number) {
  const pose = poseDe(tomas, 1, aspecto), b = ejes(pose), z0 = largo(resta(pose.mira, pose.ojo)), vert = aspecto < 1;
  const enPantalla = (x: number, y: number, z: number): V3 =>
    suma(pose.ojo, suma(suma(por(b[0], (x - pose.desvio[0]) * pose.fov * z), por(b[1], (y - pose.desvio[1]) * pose.fov * z)), por(b[2], z)));
  const col = 0.6 * Math.min(aspecto, 2), y0 = pose.desvio[1], r = Math.min(0.255, aspecto * 0.27), hondo = vert ? 0.17 : 0.30;
  const est: number[] = [];
  const figura = (ps: Punto[], x: number, rx: number, ry: number, h: number) => {
    for (const [px, py, d, talla] of ps) est.push(...enPantalla(x + px * rx, y0 + py * ry, z0 * (1 + d * h)), talla);
  };
  figura(TRIO, -col, r * 0.8, r * 0.8, hondo * 0.8);
  figura(RUTA, 0, vert ? r : r * 1.25, r * 1.05, hondo);
  figura(RED, col, r, r, hondo * 0.8);
  const u = pose.fov * z0, c0 = enPantalla(-col, y0 - 0.02 * r, z0), c2 = enPantalla(col, y0, z0), g = Math.PI / 180;
  const arcos: [V3, number, number, number, number, number][] = [
    [c0, 1.12 * r, 100, 95, 24, 0], [c0, 1.12 * r, -75, 80, 20, 0],
    [enPantalla(-0.5 * r, y0 + 1.5 * r, z0), 2.35 * r, -105, 62, 30, 1], [enPantalla(0.5 * r, y0 - 1.5 * r, z0), 2.35 * r, 75, 62, 30, 1],
    [c2, 1.34 * r, 20, 110, 30, 2], [c2, 1.34 * r, 200, 95, 25, 2], [c2, 0.47 * r, -40, 150, 20, 2],
    [enPantalla(0, y0 - 2.6, z0 * 1.2), 2.75, 40, 100, 90, 3], [enPantalla(0.4, y0 + 3.4, z0 * 1.35), 3.75, -125, 70, 70, 3],
  ];
  return {
    uEst: est,
    hueco: c2, einstein: 0.30 * r * u,
    uCar: arcos.flatMap(([c, rad]) => [...c, rad * u]),
    uCar2: arcos.flatMap(([, , a, barrido, marcas, fig]) => [a * g, barrido * g, marcas, fig]),
    uEje: [...b[0], ...b[1]],
  };
}

let nubes: Programa, hueco: Programa, campo: Programa, trazo: Programa, carta: Programa, estrella: Programa;
let sitio: ReturnType<typeof colocar>, aspectoSitio = 0;
const uTr = TRAZOS.flatMap((s) => s.slice(0, 4)), uCuando = TRAZOS.flatMap((s) => s.slice(4));
const suave = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

export const astro: Astro = {
  id: 'constelaciones',
  radio: 95,
  tono: [[0.20, 0.32, 0.85], [0.46, 0.32, 0.78]],
  tomas,
  preparar(k) {
    nubes = k.programa('constelaciones-nubes', VS_NUBES, FS_NUBES);
    hueco = k.programa('constelaciones-hueco', null, FS_HUECO);
    campo = k.programa('constelaciones-campo', VS_CAMPO, FS_CAMPO);
    carta = k.programa('constelaciones-carta', VS_CARTA, FS_CARTA);
    trazo = k.programa('constelaciones-trazo', VS_TRAZO, FS_TRAZO);
    estrella = k.programa('constelaciones-estrella', VS_ESTRELLA, FS_ESTRELLA);
  },
  dibujar(k, m) {
    const aspecto = k.ancho / k.alto, n = m.calidad;
    if (aspecto !== aspectoSitio) { sitio = colocar(aspecto); aspectoSitio = aspecto; }
    // Lo señalado se dibuja aunque aún no le toque.
    const foco = Math.round(k.comunes.uFoco as number), fk = k.comunes.uFocoK as number;
    const uFig = [[0.08, 0.28], [0.28, 0.58], [0.56, 0.90]].map(([a, b], i) => {
      const x = Math.min(1, Math.max(0, (m.p - a!) / (b! - a!)));
      return foco === i || foco === 2 ? Math.max(x, fk) : x;
    });
    const abre = Math.max(suave((m.p - 0.40) / 0.45), foco === 2 ? fk : 0), dist = largo(resta(sitio.hueco, k.vista.ojo));
    const re = sitio.einstein * abre * suave((dist - 6) / 12), uHueco = [...sitio.hueco, re], d = { ...sitio, uFig, uHueco };
    const [ma, me] = ([[64, 36], [96, 54], [128, 72]] as const)[n], [cols, filas] = m.vertical ? [me, ma] : [ma, me];
    k.cintas(nubes, { uRejilla: [cols, filas] }, cols, filas, 'libre');
    if (re > 0.02) k.cuerpo(hueco, d, re * 3.45, sitio.hueco, 'libre');
    k.cintas(campo, d, 3 * TANDA - 1, [16, 34, 56][n]!, 'libre');
    k.cintas(carta, { ...d, uTramos: 72 }, 72, 9, 'libre');
    k.cintas(trazo, { ...d, uTr, uCuando, uTramos: 24 }, 24, TRAZOS.length, 'libre');
    k.sellos(estrella, d, N, 'libre');
  },
};
