// Las condiciones: la nube que se hunde y enciende la estrella, Júpiter que ordena el disco, el gran choque y la Luna que calma el eje.
// Aquí, los cuerpos y las líneas; la luz y el gas están en `sistema-cielo.ts` y el choque, en `sistema-choque.ts`.
import type { Pincel, Programa } from '../../nucleo/pincel';
import { cruz, largo, por, punto, resta, suma, unidad, type V3 } from '../../nucleo/mate';
import { clamp } from '../../nucleo/tiempo';
import { AJ, E1, E2, GLSL, N, R, RJ, S, TJ, TL, datos, ejeEn, enPlano, tramo, type Cuadro } from './comun';
import { dibujarDisco, dibujarEstrella, dibujarNube, gasHorneado, prepararCielo } from './sistema-cielo';
import { dibujarRestos, dibujarRocas, intruso, prepararChoque } from './sistema-choque';

const ESFERA = GLSL + `uniform vec3 uCentro, uSol; uniform float uRad, uLuz, uCalor; out vec4 o;
#define toca vec3 rd = rayo(gl_FragCoord.xy); vec2 h = cortaEsfera(uOjo, rd, uCentro, uRad); if(h.x < 0.0) discard; vec3 P = uOjo+rd*h.x, n = (P-uCentro)/uRad; float mu = dot(n, uSol), cosv = max(dot(n,-rd), 0.0), a = smoothstep(0.0, 2.5/sqrt(uRad*pxPorUnidad(uCentro)), cosv);
`;
const FS_JUPITER = ESFERA + `uniform vec3 uLunas[3];
float ga(float x, float c, float w){ x = (x-c)/w; return exp(-x*x); }
void main(){ toca
  vec3 m = girarEje(n, N, 0.5*sin(uT*0.05));                                                       // se mece: la Gran Mancha no se esconde
  vec3 gm = normalize(vec3(-0.70,0.0,0.62)-N*0.42), ge = normalize(cross(N, gm)), gn = cross(gm, ge); vec2 dm = vec2(dot(m-gm,ge), dot(m-gm,gn))/vec2(0.235,0.125); float rm = dot(m,gm) > 0.0 ? length(dm) : 9.0;
  float gi = 5.5*exp(-rm*rm*0.8); vec2 dr = rot(gi)*dm; if(rm < 4.0) m = normalize(m+(ge*(dr.x-dm.x)*0.235+gn*(dr.y-dm.y)*0.125));   // la Gran Mancha enrolla lo que tiene cerca
  float ym = dot(m, N); vec3 q = vec3(dot(m,normalize(cross(N,vec3(0,0,1)))), ym, 0); q.z = dot(m, normalize(cross(N, cross(N,vec3(0,0,1)))));
  float corte = 0.35+0.65*abs(cos(ym*17.0)); vec3 w = vec3(q.x*2.4, ym*7.5, q.z*2.4); float am = 0.75; int it = uCalidad == 0 ? 3 : uCalidad == 1 ? 4 : 5;
  for(int i=0;i<5;i++){ if(i >= it) break; vec4 r = ruido4(w+float(i)*7.3); w = (w+(r.xyz-0.5)*vec3(1.5,1.0,1.5)*am*corte)*1.62; am *= 0.92; }   // remolinos dentro de remolinos
  float es = pow(1.62, float(it)), yt = w.y/(7.5*es), f = ruido(w*vec3(0.42,0.75,0.42)), hil = mix(0.5, ruido(vec3(w.x*0.30, w.y*1.7, w.z*0.30)), smoothstep(0.8, 2.2, uRad*pxPorUnidad(uCentro)/(12.75*es)));
  float osc = ga(yt,0.225,0.075)*1.05+ga(yt,-0.255,0.085)*0.90+ga(yt,0.455,0.035)*0.55+ga(yt,-0.50,0.04)*0.50+ga(yt,0.61,0.03)*0.40+ga(yt,-0.66,0.035)*0.40+0.10*sin(yt*60.0);
  vec3 zona = mix(vec3(0.74,0.62,0.48), vec3(0.88,0.82,0.73), smoothstep(0.35, 0.7, f)), cinta = mix(vec3(0.31,0.135,0.060), vec3(0.60,0.31,0.155), smoothstep(0.25, 0.75, f*0.6+hil*0.4));
  vec3 col = mix(zona, cinta, smoothstep(0.18, 0.80, osc+(hil-0.5)*0.35)); col = mix(col, vec3(0.30,0.33,0.40), ga(yt,0.105,0.030)*smoothstep(0.50, 0.75, f)*0.7);   // festones azulados
  col = mix(col, vec3(0.86,0.78,0.68), ga(rm,1.35,0.28)*0.55); col = mix(col, mix(vec3(0.56,0.125,0.045), vec3(0.72,0.29,0.13), smoothstep(0.2,0.8,hil)), smoothstep(1.15, 0.80, rm)*0.92);
  col = mix(col, vec3(0.27,0.265,0.27)*(0.75+0.5*f), smoothstep(0.62, 0.90, abs(ym)));
  float som = 1.0; for(int i=0;i<3;i++){ vec3 d = uLunas[i]-P; float b = dot(d, uSol); if(b > 0.0) som *= 1.0-0.85*smoothstep(0.30, 0.16, length(d-uSol*b)); }
  col *= vec3(1.0,0.88,0.72)*uLuz*pow(smoothstep(-0.06, 1.05, mu), 1.25)*1.35*som*mix(0.55, 1.0, sqrt(cosv))+vec3(0.010,0.010,0.018);
  col += vec3(1.0,0.60,0.32)*uLuz*0.09*pow(1.0-cosv, 3.0)*smoothstep(-0.25, 0.35, mu);
  col += mix(vec3(0.75,0.07,0.012), vec3(1.0,0.46,0.15), f)*uCalor*(0.25+1.2*osc)*(0.35+0.65*cosv);                                     // recién hecho, brilla de su propio calor
  gl_FragDepth = a < 0.92 ? 1.0 : profundidad(P); o = vec4(col*a, a); }`; // el borde suave no tapa lo que se dibuja después
const FS_ROCA = ESFERA + `uniform float uMares, uGrieta; uniform vec3 uTinte;
vec4 crateres(vec3 q, float dens){                                                                                       // cuesta del borde (xyz) y claridad
  vec3 b = floor(q-0.5); vec4 s = vec4(0); for(int i=0;i<8;i++){ vec3 c = b+vec3(i&1, (i>>1)&1, i>>2); ivec3 k = ivec3(c)+64; vec3 z = h3(uint(k.x)+uint(k.y)*131u+uint(k.z)*17161u); if(z.x > dens) continue;
    float ra = 0.16+0.33*z.y*z.y; vec3 d = q-(c+0.5+(z.zxy-0.5)*0.55); float x = length(d)/ra; if(x > 2.2) continue; float den = smoothstep(1.08, 0.92, x);
    s.xyz += d/max(length(d),1e-3)*(den*x*x*1.1-(1.0-den)*exp(-(x-1.0)*3.2)*0.8); s.w += exp(-cuad((x-1.0)/0.18))*0.35-den*0.16; }
  return s; }
void main(){ toca
  vec3 q = n*uMares+n; float ma = fbm(torcer(n*1.55+vec3(4.2,1.0,7.7), 0.45), 5), mar = smoothstep(0.50, 0.40, ma)*uMares; vec4 c = crateres(n*2.6+11.0, 0.75)*(1.0-0.75*mar)+crateres(n*6.0+31.0, 0.7)*(1.0-0.6*mar)*0.8;
  if(uCalidad > 0) c += crateres(n*13.0+5.0, 0.7)*0.55;
  float gr = ruido(n*22.0)*0.5+ruido(n*47.0)*0.5; vec3 joven = n-normalize(vec3(-0.35,-0.62,0.70)); float jr = length(joven), rayos = smoothstep(0.52,0.80,ruido(vec3(normalize(joven+1e-4)*5.0)))*exp(-jr*1.7)*smoothstep(0.05,0.12,jr)*uMares;
  vec3 nn = normalize(n-c.xyz*0.42+(ruido4(n*30.0).xyz-0.5)*0.12); float ds = max(dot(nn,uSol),0.0)*smoothstep(-0.03, 0.10, mu);
  vec3 col = uTinte*mix(1.0, 0.42, mar)*(0.78+0.44*gr)*(1.0+c.w+0.45*rayos);
  col *= vec3(1.0,0.89,0.75)*uLuz*ds+vec3(0.020,0.024,0.036)*(0.5+uMares);
  float g = crestas(torcer(n*2.4+3.0, 0.5), 4), v = clamp(uCalor*1.3-0.5*ma, 0.0, 1.0); col += mix(vec3(0.75,0.07,0.01), vec3(1.0,0.52,0.18), clamp(g*1.3*v, 0.0, 1.0))*(pow(g, mix(1.0, 4.0, uGrieta))*2.4)*v;
  gl_FragDepth = a < 0.92 ? 1.0 : profundidad(P); o = vec4(col*a, a); }`; // el borde suave no tapa lo que se dibuja después

// Líneas finas de grosor constante en pantalla: órbitas, eje y camino de la roca. `puesta` ensancha hacia los lados.
const LINEA = GLSL + `out vec2 vQ; out vec3 vCol; vec4 puesta(vec3 P, vec3 tg, float px, float lado){ vec3 v = P-uOjo; float z = max(dot(v,uBase[2]), 0.05); vec3 l = cross(tg, v); float m = length(l); l = m > 1e-6 ? l/m : uBase[0]; vQ = vec2(0.0, lado*2.2); return proyectar(P+l*lado*2.2*px*2.0/uRes.y*z*uFov); }\n`;
const FS_LINEA = `in vec2 vQ; in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol*exp(-vQ.y*vQ.y), 0.0); }`;
const VS_ORBITA = LINEA + `uniform float uLinea, uBorra, uAngs[4], uAlto; uniform vec3 uL1, uL2; uniform float uLunaAng, uConLuna, uApaga;
void main(){ int i = gl_InstanceID; float u = float(gl_VertexID>>1)/192.0, lado = float(gl_VertexID&1)*2.0-1.0, at = u*TAU; float ro = i == 0 ? 8.5 : i == 1 ? 14.5 : i == 2 ? 21.11 : RJ; bool luna = i == 4;
  float a = (luna ? uLunaAng : uAngs[min(i,3)])-at, ca = cos(a), sa = sin(a); vec3 P = luna ? (uL1*ca+uL2*sa)*RL : S+(E1*ca+E2*sa)*ro, tg = luna ? uL2*ca-uL1*sa : E2*ca-E1*sa; if(i == 2) P += N*uAlto*cos(at);
  float dib = smoothstep(uLinea*1.15, uLinea*1.15-0.14, u)*smoothstep(0.0, 0.004, u), tenue = i == 3 || luna ? 1.0 : 0.7;                          // se dibuja detrás de cada cuerpo, como su estela
  P += (luna ? vec3(0) : N*(ruido(vec3(ca,sa,float(i))*3.0+uT*0.05)-0.5)*3.0*uBorra);
  vCol = mix(vec3(0.95,0.70,0.42), vec3(0.70,0.82,1.0), luna ? 0.8 : i == 2 ? 0.45 : 0.0)*(0.20+1.05*exp(-u*4.5))*dib*tenue*uApaga*(luna ? uConLuna*0.6 : 1.0-0.85*uBorra); gl_Position = puesta(P, tg, 0.75+(luna ? 0.0 : 1.8*uBorra), lado); }`;
// El territorio del mundo: hasta dónde manda su gravedad cuando hay una estrella. A trazos, y se cierra dando la vuelta.
const VS_TERRITORIO = LINEA + `uniform float uFuerza, uCierra; void main(){ float u = float(gl_VertexID>>1)/240.0, lado = float(gl_VertexID&1)*2.0-1.0, a = 2.2-u*TAU, ca = cos(a), sa = sin(a);
  vCol = vec3(1.0,0.80,0.52)*uFuerza*(0.45+0.9*exp(-max(uCierra-u, 0.0)*7.0))*smoothstep(uCierra, uCierra-0.03, u)*smoothstep(0.30, 0.42, abs(fract(u*60.0)-0.5)+0.12); gl_Position = puesta((E1*ca+E2*sa)*6.4, E2*ca-E1*sa, 0.85, lado); }`;
const VS_EJE = LINEA + `uniform vec3 uPuntas[48]; uniform float uFuerza;
void main(){ int i = gl_InstanceID, j = min(gl_VertexID>>1, 47); float lado = float(gl_VertexID&1)*2.0-1.0, u = float(j)/47.0, sg = (i&1) == 0 ? 1.0 : -1.0; float alto = R*1.62; vec3 azul = vec3(0.62,0.82,1.0)*uFuerza;
  if(i < 2){ vec3 e = uPuntas[0]*sg; vCol = azul*mix(1.5, 0.35, u); gl_Position = puesta(e*mix(R*0.99, alto, u), e, 0.8, lado); }                 // la línea de luz por los polos
  else { vec3 P = uPuntas[j]*alto*sg, t = uPuntas[max(j-1,0)]-uPuntas[min(j+1,47)]; vCol = azul*1.1*(1.0-u)*sqrt(1.0-u); gl_Position = puesta(P, t, 0.85, lado); } }`;   // por dónde ha pasado su punta
const VS_PUNTO = GLSL + `uniform vec3 uEje; uniform float uFuerza; out vec2 vQ; out vec3 vCol; void main(){ vec2 e = esquina(); vec3 P = uEje*R*1.62*(gl_InstanceID == 0 ? 1.0 : -1.0); float z = max(dot(P-uOjo,uBase[2]), 0.05), k = 7.0*2.0/uRes.y*z*uFov; vQ = e*3.0; vCol = vec3(0.70,0.87,1.0)*uFuerza; gl_Position = proyectar(P+(uBase[0]*e.x+uBase[1]*e.y)*k); }`;
const FS_PUNTO = `in vec2 vQ; in vec3 vCol; out vec4 o; void main(){ float d = dot(vQ,vQ); o = vec4(vCol*(1.6*exp(-d*3.0)+0.25*exp(-d*0.8)), 0.0); }`;
// La roca que iba hacia el mundo: hipérbola con Júpiter en el foco. Segunda copia: a trazos, por dónde habría seguido.
const VS_DESVIO = LINEA + `uniform vec3 uJ, uA, uB, uVe; uniform float uTau, uTau0, uFuerza; const float P0 = 7.6, EX = 1.6;
vec3 hip(float s){ float th = 1.97*sin(clamp(s, -1.0, 1.0)*1.5707963)*0.98; return uJ+(uA*cos(th)+uB*sin(th))*P0*(1.0+EX)/max(1.0+EX*cos(th), 0.04); }
void main(){ float u = float(gl_VertexID>>1)/96.0, lado = float(gl_VertexID&1)*2.0-1.0;
  if(gl_InstanceID == 0){ float s = mix(uTau0, uTau, u); vec3 P = hip(s); vCol = mix(vec3(1.0,0.46,0.18), vec3(1.0,0.84,0.62), u)*uFuerza*1.5*u*u; gl_Position = puesta(P, hip(s+0.01)-hip(s-0.01), 0.7+0.7*u, lado); }
  else { vec3 I = uVe; float v = u*0.93; vCol = vec3(0.85,0.13,0.06)*uFuerza*0.75*step(0.45, fract(u*22.0))*smoothstep(0.0,0.1,u)*(1.0-0.5*u); gl_Position = puesta(mix(I, vec3(0), v), -I, 0.7, lado); } }`;

let jupiter: Programa, roca: Programa, orbita: Programa, territorio: Programa, eje: Programa, punta: Programa, desvio: Programa;
export function preparar(k: Pincel) {
  prepararCielo(k);
  prepararChoque(k);
  jupiter = k.programa('origen-jupiter', null, FS_JUPITER);
  roca = k.programa('origen-roca', null, FS_ROCA);
  orbita = k.programa('origen-orbita', VS_ORBITA, FS_LINEA);
  territorio = k.programa('origen-territorio', VS_TERRITORIO, FS_LINEA);
  eje = k.programa('origen-eje', VS_EJE, FS_LINEA);
  punta = k.programa('origen-punta', VS_PUNTO, FS_PUNTO);
  desvio = k.programa('origen-desvio', VS_DESVIO, FS_LINEA);
}

// La roca desviada. Llega en línea recta hacia el mundo por el lado de la estrella; `uTau` va de -1 (lejos) a 1 (ya se ha ido).
const ROCA_P = [0.578, 0.655] as const, EXC = 1.6, PERI = 7.6;
function hiperbola(j: V3) {
  const v = unidad(por(j, -1)), lado = unidad(suma(cruz(N, v), por(N, 0.12))), c = 1 / EXC, s = Math.sqrt(1 - c * c); // v: rumbo de llegada, al mundo
  const a = suma(por(v, c), por(lado, -s)), b = suma(por(v, s), por(lado, c));
  const en = (tau: number): V3 => { const th = 1.97 * Math.sin((clamp(tau, -1, 1) * Math.PI) / 2) * 0.98, r = (PERI * (1 + EXC)) / Math.max(1 + EXC * Math.cos(th), 0.04); return suma(j, suma(por(a, r * Math.cos(th)), por(b, r * Math.sin(th)))); };
  return { a, b, en };
}
const tauDe = (p: number) => -0.93 + 1.8 * clamp((p - ROCA_P[0]) / (ROCA_P[1] - ROCA_P[0]));

/** ¿Entra en pantalla? `cuerpo` recorre la pantalla entera si la esfera queda junto al plano de la cámara, aunque no se vea. */
function seVe({ vista: { ojo, ejes, fov, desvio }, ancho, alto }: Pincel, en: V3, rad: number) {
  const q = resta(en, ojo), d = largo(q);
  return d <= rad || Math.acos(clamp(punto(q, ejes[2]) / d, -1, 1)) < Math.atan(fov * Math.hypot(ancho / alto + Math.abs(desvio[0]), 1 + Math.abs(desvio[1]))) + Math.asin(rad / d);
}

/** Lo que va detrás del mundo. */
export const fondo = (k: Pincel, c: Cuadro) => dibujarNube(k, c);

/** Cuerpos opacos: escriben profundidad. */
export function cuerpos(k: Pincel, c: Cuadro) {
  const tj = TJ * c.jupiter, luzJ = c.estrella * 1.35, alSol = (en: V3) => unidad(resta(S, en));
  const piedra = (en: V3, rad: number, luz: number, d: Record<string, number | V3> = {}) => { if (rad > 0.01 && seVe(k, en, rad)) k.cuerpo(roca, { uCentro: en, uSol: alSol(en), uRad: rad, uLuz: luz, uCalor: 0, uMares: 0, uGrieta: 1, uTinte: [0.36, 0.30, 0.26], ...d }, rad, en, 'solido'); };
  if (tj > 0.02) {
    const giro = c.t * 0.05 + c.p * 9, lunas = ([[1.45, 0.2, 1.0], [1.95, 2.5, 0.65], [2.6, 4.4, 0.42]] as const).map(([r, a, w]) => suma(c.jupiterEn, suma(por(E1, r * TJ * Math.cos(a + giro * w)), por(E2, r * TJ * Math.sin(a + giro * w)))));
    if (seVe(k, c.jupiterEn, tj)) k.cuerpo(jupiter, { uCentro: c.jupiterEn, uSol: alSol(c.jupiterEn), uRad: tj, uLuz: luzJ, uCalor: 0.55 * (1 - tramo(0.35, 1, c.jupiter)) * c.estrella * (1 - c.falta[1]), uLunas: lunas.flat() }, tj, c.jupiterEn, 'solido');
    lunas.forEach((en, i) => piedra(en, [0.19, 0.16, 0.27][i]! * tramo(0.5, 1, c.jupiter), luzJ * 2.2, { uTinte: ([[0.50, 0.40, 0.22], [0.50, 0.48, 0.45], [0.34, 0.30, 0.26]] as V3[])[i]! }));
  }
  const tau = tauDe(c.p);
  if (c.p > ROCA_P[0] && c.p < ROCA_P[1]) piedra(hiperbola(c.jupiterEn).en(tau), 0.7, 3.4 * c.estrella, { uCalor: 0.18 });
  const x = intruso(c);
  if (x) piedra(x.en, x.rad, 3.0 * c.estrella, { uTinte: [0.33, 0.20, 0.15], uCalor: x.calor });
  dibujarRocas(k, c);
  // Al quitarla, la Luna no encoge: se va
  const hecha = tramo(0.60, 0.97, c.choque), f = c.falta[2], fuera = suma(por(unidad(c.lunaEn), 9 * f * f), por(unidad(cruz(c.lunaEn, cruz(c.l1, c.l2))), 9 * f * f));
  if (hecha > 0 && f < 0.995) piedra(suma(c.lunaEn, fuera), TL * hecha * (1 - tramo(0.7, 1, f)), 2.9 * c.estrella * (1 - 0.6 * f), { uSol: c.sol, uMares: tramo(0.735, 0.765, c.p), uGrieta: tramo(0.7, 1, c.choque), uTinte: [0.37, 0.36, 0.35], uCalor: 0.72 * (1 - tramo(0.728, 0.768, c.p)) });
  // Dos mundos pequeños que dan sentido a las órbitas de dentro
  const v = tramo(0.80, 0.88, c.p);
  if (v > 0) RI.forEach((r, i) => piedra(enPlano(r, angulos(c)[i]!), [0.42, 0.62][i]! * v, 2.6 * c.estrella, { uTinte: ([[0.42, 0.33, 0.26], [0.62, 0.50, 0.33]] as V3[])[i]! }));
}
const RI = [8.5, 14.5] as const, AW = Math.atan2(-punto(S, E2), -punto(S, E1));
const angulos = (c: Cuadro) => { const j = resta(c.jupiterEn, S); return [5.2 + c.t * 0.05 + c.p * 3, 3.9 + c.t * 0.022 + c.p * 1.4, AW, Math.atan2(punto(j, E2), punto(j, E1))]; };

/** Luz y gas, encima de los cuerpos (se comprueba la profundidad). */
export function luces(k: Pincel, c: Cuadro) {
  const [f1, f2, f3] = c.falta;
  dibujarDisco(k, c, TJ * c.jupiter);
  dibujarEstrella(k, c);
  const linea = tramo(0.80, 0.90, c.p);
  if (linea > 0) k.cintas(orbita, { ...datos(c), uLinea: linea, uBorra: f2, uAngs: angulos(c), uAlto: -punto(S, N), uConLuna: 1 - f3, uApaga: 1 - 0.7 * f1 }, 192, 5);
  if (c.p > 0.475 && c.p < 0.6) k.cintas(territorio, { uCierra: 1.04 * tramo(0.475, 0.525, c.p), uFuerza: 0.9 * (1 - tramo(0.565, 0.6, c.p)) }, 240);
  if (c.p > ROCA_P[0] && c.p < ROCA_P[1] + 0.012) {
    const h = hiperbola(c.jupiterEn), tau = tauDe(c.p), va = tramo(ROCA_P[0], ROCA_P[0] + 0.012, c.p) * (1 - tramo(ROCA_P[1] - 0.012, ROCA_P[1] + 0.012, c.p));
    k.cintas(desvio, { uJ: c.jupiterEn, uA: h.a, uB: h.b, uVe: h.en(-0.45), uTau: tau, uTau0: Math.max(tau - 1.05, -0.95), uFuerza: va * c.estrella }, 96, 2);
  }
  dibujarRestos(k, c, c.choque > 0 && c.choque < 1 ? gasHorneado(k) : null);
  const f = 0.6 * Math.max(tramo(0.655, 0.685, c.p) * (1 - tramo(0.835, 0.875, c.p)), f3); // el eje sale cuando la Luna lo sujeta, y cuando falta
  if (f > 0) {
    k.cintas(eje, { uPuntas: Array.from({ length: 48 }, (_, i) => ejeEn(c.p, c.t - i * 0.13, c.temblor)).flat(), uFuerza: f }, 47, 4);
    k.sellos(punta, { uEje: c.eje, uFuerza: f }, 2);
  }
}
