// Lo que puede crecer sobre un mundo estable: otros sistemas, cada uno una obra distinta, y un río de miles que se pierde a lo lejos.
// Tres escalas: joyas (colocadas a mano), medianos (repartidos junto al camino) y diminutos (el río y sus hilos).
// Procedencia: escrito para este proyecto. Corte de rayo con plano, órbitas y discos con surcos son geometría y física de manual.
import { cruz, ejes, por, resta, suma, unidad, type V3 } from '../../nucleo/mate';
import type { Pincel, Programa } from '../../nucleo/pincel';
import { GLSL, datos, type Cuadro } from './comun';

// La cámara al acabar la escena (última toma de `demanda`) y al llegar a la siguiente (primera de `gigante`), vistas desde aquí.
const FIN = {
  ancha: { ojo: [40, 60, 90] as V3, fov: 0.5, desvio: 0 },
  alta: { ojo: [52, 78, 116] as V3, fov: 0.675, desvio: 0.1 },
}, META: V3 = [18, -57, -580], MIRA: V3 = [-9, 0, -19];

// tipo 0 disco de gas con surcos · 1 estrella doble con su disco · 2 órbitas finas con planetas · 3 cometas · 4 envoltura de gas
/** [tipo, x, y (pantalla en p 1, -1..1), distancia, radio, temperatura, normal hacia la cámara: derecha, arriba, frente, tinte del gas] */
type Joya = readonly [number, number, number, number, number, number, V3, V3];
const COBRE: V3 = [1.0, 0.42, 0.20], VIOLETA: V3 = [0.50, 0.30, 1.0], AZUL: V3 = [0.22, 0.50, 1.0], ROSA: V3 = [1.0, 0.30, 0.42], AGUA: V3 = [0.16, 0.62, 0.72], MAR: V3 = [0.14, 0.50, 0.86];
const ANCHA: Joya[] = [
  [0, 0.75, -0.46, 150, 38, 9800, [0.30, 0.75, 0.62], MAR],
  [1, -0.74, 0.48, 240, 58, 9500, [0.30, 0.62, 0.75], VIOLETA],
  [3, -0.80, -0.50, 330, 50, 6800, [0.3, 0.7, 0.6], AZUL],
  [4, 0.10, 0.80, 420, 34, 15000, [0.5, 0.6, 0.6], AGUA],
];
const ALTA: Joya[] = [
  [0, 0.40, -0.70, 230, 42, 9800, [0.30, 0.75, 0.62], MAR],
  [1, -0.38, 0.84, 300, 50, 9500, [0.30, 0.62, 0.75], VIOLETA],
  [3, -0.62, -0.50, 420, 50, 6800, [0.3, 0.7, 0.6], AZUL],
  [4, 0.62, 0.62, 480, 40, 15000, [0.5, 0.6, 0.6], AGUA],
];
/** Las del viaje: [tipo, avance 0..1 por el camino, ángulo alrededor, separación, radio, temperatura, normal, tinte]. */
const CAMINO: Joya[] = [
  [2, 0.40, 0.30, 66, 27, 4600, [-0.35, 0.75, 0.55], COBRE],
  [0, 0.52, 3.35, 88, 32, 4000, [0.5, 0.7, 0.5], COBRE],
  [1, 0.64, 5.50, 78, 30, 3700, [-0.4, 0.7, 0.6], ROSA],
  [4, 0.76, 2.30, 105, 34, 16000, [0.3, 0.5, 0.8], VIOLETA],
  [2, 0.86, -0.62, 195, 38, 7600, [-0.3, 0.6, 0.7], AZUL],
  [3, 0.58, 4.55, 84, 36, 8200, [0.2, 0.75, 0.6], AGUA],
  [2, 0.80, 3.60, 96, 30, 5200, [0.35, 0.7, 0.6], VIOLETA],
  [0, 1.00, 4.30, 125, 38, 3400, [0.2, 0.8, 0.6], ROSA],
];
/** El río, en la misma pantalla de p 1: [x, y, distancia]. Nace cerca, nos rodea y se pierde al fondo, hacia donde se viaja. */
const RIO: V3[] = [[1.5, -1.30, 215], [0.75, -1.12, 270], [-0.10, -0.92, 370], [-0.80, -0.62, 520], [-1.02, 0.02, 730], [-0.58, 0.60, 1000], [0.12, 0.86, 1330], [0.80, 1.0, 1700], [1.6, 1.1, 2200]];
const MAX = 12;

/** Posición, radio, orientación y color de cada joya, como vec4 seguidos. */
function colocar(vertical: boolean, aspecto: number) {
  const { ojo, fov, desvio } = vertical ? FIN.alta : FIN.ancha, [d, a, f] = ejes({ ojo, mira: MIRA, fov, giro: 0, desvio: [0, 0] });
  const rumbo = unidad(resta(META, ojo)), c1 = unidad(cruz(rumbo, [0, 1, 0])), c2 = cruz(c1, rumbo), A: number[] = [], B: number[] = [], C: number[] = [];
  const meter = (P: V3, [tipo, , , , r, temp, n, tinte]: Joya) => {
    const m = unidad(suma(suma(por(d, n[0]), por(a, n[1])), por(f, -n[2])));
    A.push(...P, r); B.push(...m, tipo); C.push(...tinte, temp);
  };
  const enPantalla = (x: number, y: number, z: number) => suma(ojo, por(suma(suma(por(d, x * aspecto * fov), por(a, (y - desvio) * fov)), f), z));
  for (const j of vertical ? ALTA : ANCHA) meter(enPantalla(j[1], j[2], j[3]), j);
  for (const j of CAMINO) meter(suma(suma(ojo, por(resta(META, ojo), j[1])), suma(por(c1, j[3] * Math.cos(j[2])), por(c2, j[3] * Math.sin(j[2])))), j);
  return { uA: A, uB: B, uC: C, n: A.length / 4, uRio: RIO.flatMap((q) => enPantalla(...q)), uIni: ojo, uC1: c1, uC2: c2 };
}

// Hueco alrededor de lo nuestro: ni delante ni detrás. Al salir de viaje se abre. Y nada se planta ante la cámara.
const COMUN = GLSL + `uniform float uFin; uniform vec3 uIni, uC1, uC2; const vec3 META = vec3(${META.map((x) => x.toFixed(1))});
float hueco(vec3 P, float T){ vec3 v = P-uOjo, w = S-uOjo; float l = length(v), b = length(w-v*max(dot(w,v),0.0)/(l*l));
  return smoothstep(58.0, 84.0, length(P-S)-T)*mix(smoothstep(34.0, 78.0, b-T*0.6), 1.0, smoothstep(1.04, 1.40, uP)); }
float presente(float lejos){ return smoothstep(0.0, 0.35, uFin*1.35-lejos)*(1.0-smoothstep(1.56, 1.79, uP)); }
`;

const VS_JOYAS = COMUN + `uniform vec4 uA[${MAX}], uB[${MAX}], uC[${MAX}]; out vec3 vP; out vec2 vQ; flat out vec3 vEst, vGas, vN, vC; flat out float vR, vTipo, vSe, vLuz, vPx;
void main(){ int i = gl_InstanceID; vec4 a = uA[i]; vec2 e = esquina(); vec3 z = normalize(a.xyz-uOjo), x = normalize(cross(z, uBase[1])), y = cross(x, z);
  vec4 c = proyectar(a.xyz); vP = a.xyz+(x*e.x+y*e.y)*a.w; vQ = e; vC = a.xyz; vR = a.w; vN = uB[i].xyz; vTipo = uB[i].w; vSe = h1(uint(i)*7u+3u); vEst = cuerpoNegro(uC[i].w); vGas = uC[i].rgb;
  float di = length(a.xyz-uOjo); vPx = 2.0*uFov*di/(uRes.y*a.w); vLuz = hueco(a.xyz, a.w)*presente(clamp(distance(uIni, a.xyz)/900.0, 0.0, 0.9))*smoothstep(1.05, 2.0, di/a.w);
  gl_Position = c.w < -a.w || vLuz < 0.002 ? vec4(2,2,2,1) : proyectar(vP); }`;
const FS_JOYAS = `in vec3 vP; in vec2 vQ; flat in vec3 vEst, vGas, vN, vC; flat in float vR, vTipo, vSe, vLuz, vPx; out vec4 o;
vec3 e1, e2, rd;
float bola(vec2 q, float r){ vec3 v = (vP-vC)/vR-e1*q.x-e2*q.y; v -= rd*dot(v, rd); return exp(-dot(v,v)/(r*r)); }   // cuerpo redondo en el punto q del plano
void main(){
  rd = normalize(vP-uOjo); e1 = normalize(cross(vN, vec3(0.31,0.2,0.93))); e2 = cross(vN, e1); float dn = dot(rd, vN); dn = (dn < 0.0 ? -1.0 : 1.0)*max(abs(dn), 0.07);
  vec3 X = (uOjo+rd*(dot(vC-uOjo, vN)/dn)-vC)/vR; vec2 q = vec2(dot(X,e1), dot(X,e2)); float r = length(q), a = atan(q.y, q.x), s = length(vQ), w = max(vPx/max(abs(dn), 0.25), 0.0035);
  float borde = smoothstep(1.0, 0.75, s), tapa = 0.0, nu = max(0.015, vPx*1.4), fino = clamp(0.010/w, 0.22, 1.0); int oct = uCalidad == 0 ? 3 : 5; vec3 c = vec3(0.0), calor = mix(vEst, mix(vec3(1.0,0.62,0.30), vec3(0.62,0.86,1.0), smoothstep(0.55, 0.9, vEst.b)), 0.45);
  float estrella = 1.0;
  if(vTipo < 1.5){                                                               // gas: surcos que abren sus planetas; o el hueco que abre una pareja de estrellas
    bool doble = vTipo > 0.5; float g = a+(doble ? 2.6 : 1.2)*log(r+0.04)-uT*0.015, n = fbm(vec3(cos(g)*1.5, sin(g)*1.5, r*(doble ? 5.0 : 11.0)+vSe*20.0), oct), m = fbm(vec3(q*5.0, vSe*9.0), oct-1);
    float de = smoothstep(0.97, 0.50, r+(m-0.5)*0.35);
    if(doble) { float br = cos(2.0*a+5.2*log(r+0.04)-uT*0.05); de *= smoothstep(0.20, 0.34, r)*(0.35+0.9*smoothstep(-0.3, 1.0, br)) + 0.9*smoothstep(0.80, 1.0, br)*smoothstep(0.07, 0.16, r)*smoothstep(0.36, 0.24, r); }
    else { de *= smoothstep(0.05, 0.10, r); for(int i=0;i<4;i++){ float h = fract(vSe*7.3+float(i)*0.618), R1 = 0.20+0.16*float(i)+0.07*h, an = 0.014+0.034*fract(h*5.0); de *= 1.0-(0.60+0.35*fract(h*9.0))*exp(-cuad((r-R1)/an));
      float t = h*TAU+uT*0.05/(R1*sqrt(R1)+0.1); c += vec3(1.0,0.85,0.66)*bola(R1*vec2(cos(t), sin(t)), max(0.010, vPx*1.2))*1.8; } }
    float fi = doble ? 1.0 : 0.72+0.56*ruido(vec3(r*44.0, vSe*31.0, 0.5+0.3*sin(a))), luz = de*fi*(0.12+3.0*n*n)*(0.35+1.4*m)*(doble ? 0.17/(r*r+0.16) : 0.125/(r*r+0.09)+0.05*exp(-r*r*260.0)/(r*r+0.01)); vec3 t = mix(calor, vGas, smoothstep(0.04, doble ? 0.55 : 0.36, r)); t = mix(t, doble ? vGas.grb*vec3(1.6,0.9,0.8) : vGas*vec3(1.0,0.55,0.75), 0.6*smoothstep(0.50, 0.95, r));
    c += t*luz*1.9*(1.0+0.45*sin(a+vSe*TAU)); tapa = de*0.75;
    if(doble){ estrella = 0.0; for(int i=0;i<2;i++){ float t = uT*0.10+float(i)*PI, R1 = i == 0 ? 0.075 : 0.115; vec3 E = (e1*cos(t)+e2*sin(t))*R1; vec3 v = (vP-vC)/vR-E; v -= rd*dot(v, rd); float d = dot(v,v);
      c += (i == 0 ? vEst : cuerpoNegro(3300.0))*(exp(-d/(nu*nu*(i == 0 ? 1.0 : 0.6)))*9.0+0.0034/(d+0.0016)*borde); } }
  } else if(vTipo < 2.5){                                                        // órbitas: cada planeta deja su estela, y un cinturón de polvo
    for(int i=0;i<6;i++){ float h = fract(vSe*3.7+float(i)*0.618), R1 = 0.15+0.145*float(i)*(0.92+0.12*h), t = h*TAU+uT*0.06/(R1*sqrt(R1)+0.08), an = mod(t-a, TAU);
      c += mix(calor, vGas, float(i)/6.0)*exp(-cuad((r-R1)/w))*fino*(0.14+0.95*exp(-an*0.9));
      c += mix(vec3(1.0,0.80,0.55), vGas+0.25, fract(h*9.0))*bola(R1*vec2(cos(t), sin(t)), max(0.013+0.014*fract(h*4.0), vPx*1.3))*2.2; }
    float cin = exp(-cuad((r-0.52)/0.035)); if(cin > 0.02) c += calor*cin*0.30*pow(ruido(vec3(q*46.0, 2.0)), 3.0); c += vGas*0.030*exp(-r*2.6)*borde;
  } else if(vTipo < 3.5){                                                        // cometas: órbitas alargadas y colas que huyen de la estrella
    for(int i=0;i<4;i++){ float h = fract(vSe*5.1+float(i)*0.618), ex = 0.62+0.22*h, A = 0.30+0.085*float(i), g = 0.7+1.15*float(i)+h*0.5; vec2 z = rot(-g)*q; float B = A*sqrt(1.0-ex*ex); vec2 u = vec2(z.x+A*ex, z.y)/vec2(A, B); float l = length(u), t = 1.9+0.5*h+0.9*float(i&1)+uT*0.05;
      c += vGas*exp(-cuad((l-1.0)*l/max(length(u/vec2(A,B)), 0.1)/w))*fino*0.75*exp(-1.7*mod(t-atan(u.y, u.x), TAU)); vec2 K = vec2(A*(cos(t)-ex), B*sin(t)); float kr = length(K); vec2 di = K/kr, d = z-K;
      float x = dot(d, di), y = d.x*di.y-d.y*di.x, L = 0.55*smoothstep(0.95, 0.15, kr)+0.07, an = 0.009+0.12*max(x,0.0); y += x*x*0.35;
      c += mix(vec3(0.75,0.88,1.0), vGas, smoothstep(0.0, L, x))*(exp(-cuad(y/an))*exp(-max(x,0.0)/L*2.2)*smoothstep(-0.006, 0.010, x)*2.6+bola(K, max(0.011, vPx*1.2))*2.2)*borde; }
    float n = fbm(vec3(vQ*2.2, vSe*7.0), oct); c += vGas*2.2*n*n*n*smoothstep(0.30, 0.62, n)*exp(-s*3.4)*cuad(borde);
  } else {                                                                       // envoltura: capas de gas que la estrella sopló, más vivas en el borde
    vec3 b = vec3(vQ, vSe*9.0); float n = fbm(torcer(b*2.4, 0.3), oct), f = crestas(b*3.1+n, oct-1), al = 0.5+0.5*cos(2.0*atan(vQ.y, vQ.x)+vSe*9.0), R1 = 0.40+0.12*al+(n-0.5)*0.24, R2 = 0.70+0.16*al+(n-0.5)*0.30;
    float ca = s < R1 ? 0.22/sqrt(1.04-cuad(s/R1)) : 1.08*exp(-(s-R1)/0.035), cb = s < R2 ? 0.12/sqrt(1.05-cuad(s/R2)) : 0.54*exp(-(s-R2)/0.05);
    c += vGas*ca*(0.10+1.5*f*f)*0.60 + mix(vGas.bgr, vec3(1.0,0.32,0.22), 0.6)*cb*(0.05+1.7*f*n)*0.60; c *= borde; tapa = 0.35*smoothstep(R2, R2-0.1, s);
  }
  c += estrella*vEst*(exp(-s*s/(nu*nu))*11.0+0.0040/(s*s+0.0022)*cuad(borde));
  o = vec4(c*vLuz*1.35, tapa*vLuz*borde);
}`;

// Medianos y diminutos salen del mismo sitio: el río, trenzado en hebras; los afluentes que se le unen, y unos pocos sueltos junto al camino.
const SITIO = `uniform vec3 uRio[${RIO.length}]; const float TRAMOS = ${RIO.length - 1}.0;
vec3 rio(float u){ u = clamp(u, 0.0, 0.9999)*TRAMOS; int i = int(u); float f = u-float(i); vec3 a = uRio[max(i-1,0)], b = uRio[i], c = uRio[i+1], d = uRio[min(i+2,int(TRAMOS))];
  return 0.5*(2.0*b+(c-a)*f+(2.0*a-5.0*b+4.0*c-d)*f*f+(3.0*b-a-3.0*c+d)*f*f*f); }
vec3 sitio(uint id, float g, out float grupo){ vec3 h = h3(id*17u), j = (h3(id*29u+3u)+h3(id*41u+9u)+h3(id*53u+1u))*(2.0/3.0)-1.0;
  if(g < 0.68){ grupo = 0.0; float u = 0.97*h.x*(1.25-0.25*h.x), an = 13.0+62.0*u+150.0*u*u*u*u, k = floor(h.y*6.0); u += 0.012*sin(u*70.0+k);
    return rio(u)+an*(vec3(sin(u*9.0+k*1.9), sin(u*12.0+k*2.7+1.0), sin(u*7.0+k*4.1))*0.85+j*(k < 4.0 ? 0.16+0.35*h.z*h.z : 1.35)); }
  if(g < 0.84){ grupo = 1.0; float k = floor(h.y*4.0), v = h.x, u = 0.22+0.17*k; vec3 q = rio(u), lado = normalize(enEsfera(uint(k)*5u+2u)+0.6*(q-S)/length(q-S));   // afluente
    return rio(u+0.10*v)+lado*(v*v*(150.0+90.0*k))+vec3(sin(v*11.0+k), sin(v*8.0+k*2.0), cos(v*9.0))*12.0*v+j*(14.0+22.0*h.z); }
  grupo = 2.0; float a = h.y*TAU; return mix(uIni, META, 0.05+1.7*h.x)+(uC1*cos(a)+uC2*sin(a))*(52.0+500.0*h.z*h.z); }
`;
// Con tantos sistemas propios, las estrellas de fondo sobran: se apagan un poco para que haya negro.
const FS_VELO = `uniform float uFin; out vec4 o; void main(){ o = vec4(0.0, 0.0, 0.0, 0.66*uFin*(1.0-smoothstep(1.35, 1.79, uP))); }`;

// Resplandor del río: gas que la luz de tantas estrellas deja ver.
const VS_BRUMA = COMUN + SITIO + `out vec2 vQ; out vec3 vCol; flat out float vSe;
void main(){ uint id = uint(gl_InstanceID)*3u+7u; vec3 h = h3(id), n = enEsfera(id+1u); float u = 0.06+0.94*(float(gl_InstanceID)+0.5*h.x)/uN; vec3 P = rio(u)+n*(5.0+20.0*u); float T = 46.0+230.0*u; vec2 e = esquina(); vQ = e; vSe = h.y*20.0; vec4 c = proyectar(P);
  float ca = length(cross(P-uIni, normalize(META-uIni))); vCol = mix(vec3(0.62,0.26,0.16), vec3(0.26,0.20,0.62), smoothstep(0.15, 0.60, u+0.15*(h.z-0.5)))*(1.0-smoothstep(0.62, 0.95, u))*hueco(P, T*0.5)*presente(clamp(distance(uIni, P)/1900.0, 0.0, 0.95))*smoothstep(40.0, 130.0, ca-T*0.4)*smoothstep(0.6, 1.8, distance(P,uOjo)/T);
  gl_Position = c.w < 1.0 || luma(vCol) < 0.002 ? vec4(2,2,2,1) : proyectar(P+(uBase[0]*e.x+uBase[1]*e.y)*T); }`.replace('void main', 'uniform float uN; void main');
const FS_BRUMA = `in vec2 vQ; in vec3 vCol; flat in float vSe; out vec4 o; void main(){ float d = length(vQ), n = fbm(vec3(vQ*2.3, vSe), uCalidad == 0 ? 2 : 4); o = vec4(vCol*cuad(smoothstep(1.0, 0.0, d+(n-0.5)*0.9))*(0.06+3.4*n*n*n)*0.25, 0.0); }`;

const VS_MEDIANOS = COMUN + SITIO + `out vec3 vP; out vec2 vQ; flat out vec3 vCol, vN, vC; flat out float vR, vPx, vSe; uniform vec4 uA[${MAX}]; uniform int uJoyas;
void main(){ uint id = uint(gl_InstanceID)+90001u; vec3 h = h3(id*7u), n = enEsfera(id*11u); vec2 e = esquina(); float gr; vec3 P = sitio(id, 0.45+0.55*h.x, gr); float T = 4.0+9.0*h.y*h.y*h.y;
  vec4 c = proyectar(P); vP = P+(uBase[0]*e.x+uBase[1]*e.y)*T; vQ = e; vC = P; vR = T; vSe = h.z; vN = normalize(n+normalize(uIni-P)*0.9);
  float di = distance(P, uOjo), ca = length(cross(P-uIni, normalize(META-uIni))); vPx = 2.0*uFov*max(c.w, 0.1)/(uRes.y*T);
  float luz = hueco(P, T)*presente(clamp(distance(uIni, P)/1900.0, 0.0, 0.95))*smoothstep(28.0, 50.0, ca)*smoothstep(3.0, 7.0, di/T)*smoothstep(0.34, 0.16, vPx);
  for(int i=0;i<uJoyas;i++){ vec3 j = uA[i].xyz-uIni, q = P-uIni; float d = length(q); luz *= smoothstep(uA[i].w/length(j)*1.05, uA[i].w/length(j)*1.2, length(q/d-normalize(j))-T/d); }   // vistos en p 1, no pisan a las joyas
  vCol = cuerpoNegro(3000.0+9500.0*fract(h.z*7.0)*fract(h.z*7.0))*luz; gl_Position = c.w < 1.0 || luz < 0.004 ? vec4(2,2,2,1) : proyectar(vP); }`;
const FS_MEDIANOS = `in vec3 vP; in vec2 vQ; flat in vec3 vCol, vN, vC; flat in float vR, vPx, vSe; out vec4 o;
void main(){ vec3 rd = normalize(vP-uOjo); float dn = dot(rd, vN); dn = (dn < 0.0 ? -1.0 : 1.0)*max(abs(dn), 0.12); float r = length(uOjo+rd*(dot(vC-uOjo, vN)/dn)-vC)/vR, s = dot(vQ,vQ), w = max(vPx/max(abs(dn),0.3), 0.010), nu = max(0.05, vPx*1.2);
  vec3 gas = mix(vec3(1.0,0.50,0.26), vec3(0.45,0.42,1.0), fract(vSe*5.0)), c = vCol*(exp(-s/(nu*nu))*4.0+0.006/(s+0.008)*cuad(smoothstep(1.0, 0.2, s)));
  float disco = step(0.45, vSe), l = 0.0; for(int i=0;i<3;i++) l += exp(-cuad((r-0.34-0.24*float(i)-0.10*fract(vSe*float(9+i*4)))/w));
  c += luma(vCol)*gas*(l*0.30*clamp(0.03/w, 0.2, 1.0)*(1.0-0.6*disco)+disco*0.42*smoothstep(0.95, 0.25, r)*(1.0-0.75*exp(-cuad((r-0.45)/0.07)))/(1.0+7.0*r*r)*1.6); o = vec4(c, 0.0); }`;

const VS_DIMINUTOS = COMUN + SITIO + `out vec2 vQ; out vec3 vCol;
void main(){ uint id = uint(gl_InstanceID)+1u; vec3 h = h3(id*61u); float gr; vec3 P = sitio(id, h.x, gr); vec4 c = proyectar(P); float un = 2.0*uFov*max(c.w, 0.1)/uRes.y, m = pow(h.y, 22.0), T = max(0.22+1.0*m, un*(1.05+1.5*m));
  float ca = length(cross(P-uIni, normalize(META-uIni))), luz = hueco(P, T)*presente(clamp(distance(uIni, P)/1900.0, 0.0, 0.95))*smoothstep(20.0, 45.0, ca)*smoothstep(12.0, 40.0, c.w);
  vec3 co = mix(cuerpoNegro(3200.0+11000.0*h.z*h.z*h.z), gr < 0.5 ? vec3(1.0,0.66,0.36) : gr < 1.5 ? vec3(0.50,0.55,1.0) : vec3(1.0), gr < 1.5 ? 0.55 : 0.0);
  vCol = co*luz*(0.10+0.55*h.z*h.z*h.z+3.5*m); vQ = esquina(); gl_Position = c.w < 1.0 || luz < 0.004 ? vec4(2,2,2,1) : proyectar(P+(uBase[0]*vQ.x+uBase[1]*vQ.y)*T); }`;
const FS_DIMINUTOS = `in vec2 vQ; in vec3 vCol; out vec4 o; void main(){ float d = dot(vQ,vQ); o = vec4(vCol*exp(-d*3.2)*smoothstep(1.0, 0.6, d), 0.0); }`;

let velo: Programa, bruma: Programa, joyas: Programa, medianos: Programa, diminutos: Programa;
export const preparar = (k: Pincel) => {
  velo = k.programa('origen-velo', null, FS_VELO);
  bruma = k.programa('origen-bruma', VS_BRUMA, FS_BRUMA);
  joyas = k.programa('origen-joyas', VS_JOYAS, FS_JOYAS);
  medianos = k.programa('origen-medianos', VS_MEDIANOS, FS_MEDIANOS);
  diminutos = k.programa('origen-diminutos', VS_DIMINUTOS, FS_DIMINUTOS);
};
export function dibujar(k: Pincel, c: Cuadro) {
  if (c.fin <= 0 || c.p >= 1.79) return;
  const { n, ...donde } = colocar(c.vertical, k.ancho / k.alto), u = { ...datos(c), ...donde, uJoyas: n }, nubes = [20, 38, 54][c.calidad]!;
  k.pantalla(velo, u);
  k.sellos(bruma, { ...u, uN: nubes }, nubes, 'libre');
  k.sellos(diminutos, u, [2300, 5600, 8500][c.calidad]!, 'libre');
  k.sellos(medianos, u, [110, 230, 400][c.calidad]!, 'libre');
  k.sellos(joyas, u, n, 'libre');
}
