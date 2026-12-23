// Magnetar: estrella de neutrones dentro de su magnetosfera. El viento (violeta) llega por -x, choca y rodea el escudo
// (cian); dentro, las líneas de un dipolo guían las partículas (verde y cian). Todo es función cerrada de p y t.
// Procedencia: ecuaciones de libro (dipolo r = L·sen²θ, semicuerpo de Rankine para el escudo y el flujo que lo rodea,
// aproximación de Beloborodov para la luz curvada en la superficie). Sombreadores escritos para este proyecto.
import type { Astro } from '../nucleo/motor';
import type { Datos, Programa } from '../nucleo/pincel';
import { cruz, por, suma, unidad, type V3 } from '../nucleo/mate';

const R_ESTRELLA = 0.6;
const VUELTA = 18; // segundos por vuelta de los haces
const INCLINACION = 0.42; // rad entre el eje de giro y el magnético
const GIRO: V3 = unidad([0.3, 0.92, 0.22]);
const E1 = unidad(cruz(GIRO, [0, 0, 1])), E2 = cruz(GIRO, E1);

const COMUN = `
uniform float uEsc, uR0;       // escudo: 0 débil .. 1 completo; distancia de la nariz a la estrella
uniform vec3 uEje, uReposo;    // eje magnético (barre) y su media
const float RE = ${R_ESTRELLA.toFixed(2)};
const vec3 CIAN = vec3(0.05,0.62,1.0), VERDE = vec3(0.06,1.0,0.50), VIOLETA = vec3(0.36,0.16,1.0);
vec3 alEje(vec3 q, vec3 a){ vec3 v = vec3(a.z, 0.0, -a.x); return q*a.y + cross(v, q) + v*dot(v, q)/(1.0+a.y); }  // lleva +y al eje a
// Superficie del escudo: r = R0/cos(th/2), con th medido desde el viento. Es la línea de corriente b = 0 del flujo.
float bordeEscudo(vec3 q){ return uR0*sqrt(2.0/(1.002 - q.x/length(q))); }
// Punto de la línea de campo (L, fi) a colatitud th, aplastada por el viento y estirada en cola.
vec3 campo(float L, float fi, float th){
  float s = sin(th), r = L*s*s;
  vec3 q = alEje(r*vec3(s*cos(fi), cos(th), s*sin(fi)), normalize(mix(uEje, uReposo, smoothstep(0.6, 5.0, r))));
  float k = r/(bordeEscudo(q)*0.97); k *= k; q /= sqrt(sqrt(1.0+k*k));
  float x = max(q.x, 0.0), flojo = (1.0-uEsc)*smoothstep(1.0, 6.0, r);
  q.x += x*x*0.075/(1.0+x*0.045);
  q += flojo*0.34*sin(q.yzx*1.3 + vec3(0.0,2.0,4.0) + uT*0.35 + fi*3.0);       // escudo débil: las líneas ondean
  q.y += 0.018*x*sin(x*0.22-uT*0.35);
  return q;
}
float thPie(float L){ return asin(sqrt(RE*0.97/L)); }
float arco(float L, float th){ float m = cos(th)*1.7320508; return L*0.288675*(asinh(m) + m*sqrt(1.0+m*m)); }  // longitud del dipolo
float lejos(vec3 q){ return smoothstep(0.25, 1.6, distance(q, uOjo)); }
// Las 8 líneas principales: (L, azimut), repartidas para que ninguna quede de canto o tapada por la estrella
const vec2 GUIA[8] = vec2[8](vec2(6.4,3.55), vec2(4.6,2.55), vec2(8.5,1.45), vec2(5.4,0.75), vec2(9.5,0.12), vec2(3.9,0.30), vec2(3.5,4.15), vec2(7.6,4.35));
float focoDe(int i){ return uFoco < -0.5 ? 1.0 : mix(1.0, int(uFoco+0.5) == i ? 2.6 : 0.30, uFocoK); }
float fondoFoco(){ return uFoco < -0.5 ? 1.0 : mix(1.0, 0.5, uFocoK); }
`;

const CINTA = COMUN + `
// Coloca un vértice de cinta que mira a cámara. Devuelve la semianchura usada.
float cinta(vec3 q, vec3 tan_, float ancho, float minPx, float lado){
  float w = max(ancho, minPx/pxPorUnidad(q));
  gl_Position = proyectar(q + normalize(cross(tan_, q-uOjo)+1e-7)*w*lado);
  return w;
}
`;

const CALMA = `
// Baja la luz donde va el texto: a la izquierda en pantalla ancha, abajo en vertical.
float calma(){ vec2 q = gl_FragCoord.xy/uRes; return uRes.x < uRes.y ? mix(0.30, 1.0, smoothstep(0.22, 0.56, q.y)) : mix(0.42, 1.0, smoothstep(0.18, 0.52, q.x)); }
`;

// Cientos de líneas tenues: dan el volumen.
const VS_TENUE = CINTA + `
uniform float uTramos, uCuantas; out float vC; out vec3 vCol;
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*3u+5u); float capa = float(id%7u);
  float L = 1.9*pow(1.5, capa)*(1.0+0.10*h.x), fi = (float(id/7u)+0.5*capa/7.0)*TAU/ceil(uCuantas/7.0) + 0.06*h.y;
  float e = thPie(L), u = float(gl_VertexID>>1)/uTramos, th = mix(e, PI-e, u);
  vec3 q = campo(L, fi, th), q2 = campo(L, fi, th+0.004);
  vC = float(gl_VertexID&1)*2.0-1.0;
  float w = cinta(q, q2-q, 0.010, 1.5, vC), r = length(q);
  vec3 c = mix(VERDE, CIAN, smoothstep(0.5, 2.5, capa)); c = mix(c, mix(CIAN, VIOLETA, 0.75), smoothstep(3.0, 6.0, capa));
  float onda = 0.55+0.45*sin(arco(L, th)*0.8/(1.0+L*0.06) - uT*0.7 + h.z*TAU);
  vCol = c*(0.050+0.10*onda*onda)*(0.4+0.9*h.z)*smoothstep(RE, RE*3.5, r)*smoothstep(42.0, 9.0, q.x)
    *smoothstep(h.y*0.75-0.05, h.y*0.75+0.25, uEsc+0.16)*lejos(q)*fondoFoco()*exp(-0.018*max(distance(q,uOjo)-12.0, 0.0));
}`;
const FS_CINTA = CALMA + `in float vC; in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol*max(exp(-vC*vC*4.0)-0.018, 0.0)*calma(), 0.0); }`;

// Las 8 principales: núcleo fino, halo y paquetes de luz que corren de polo a polo.
const VS_GUIA = CINTA + `
uniform float uTramos; out float vC, vS, vK, vF; out vec3 vCol;
void main(){
  int i = gl_InstanceID; vec2 g = GUIA[i]; float e = thPie(g.x), u = float(gl_VertexID>>1)/uTramos, th = mix(e, PI-e, u);
  vec3 q = campo(g.x, g.y, th), q2 = campo(g.x, g.y, th+0.004); float r = length(q);
  vC = float(gl_VertexID&1)*2.0-1.0; vF = focoDe(i);
  float gr = 0.022*(0.5+0.9*smoothstep(RE, 5.0, r))*(1.0+0.35*sin(th*5.0+float(i))), w = cinta(q, q2-q, gr*(uCalidad > 0 ? 7.0 : 4.2), uCalidad > 0 ? 5.5 : 4.0, vC);
  vK = w/max(gr, 1.05/pxPorUnidad(q)); vS = arco(g.x, th);
  vec3 c = i%3 == 0 ? CIAN : i%3 == 1 ? mix(VERDE, CIAN, 0.25) : mix(CIAN, VIOLETA, 0.45);
  vCol = c*lejos(q)*smoothstep(RE, RE*2.2, r)*smoothstep(38.0, 12.0, q.x)*mix(0.45, 1.0, uEsc);
}`;
const FS_GUIA = CALMA + `in float vC, vS, vK, vF; in vec3 vCol; out vec4 o;
void main(){
  float x = vC*vK, nuc = exp(-x*x*1.1), halo = pow(max(1.0-abs(vC), 0.0), 2.5);
  float f = fract(vS*0.16 - uT*0.11), paq = exp(-f*5.0)*smoothstep(0.0, 0.03, f), f2 = fract(vS*0.43 + uT*0.17), p2 = exp(-f2*7.0)*smoothstep(0.0, 0.05, f2);
  float corre = 0.30 + 2.4*paq + 0.5*p2 + 0.5*max(vF-1.0, 0.0);
  vec3 c = vCol*(nuc*0.75*corre + halo*0.075*(0.6+1.6*paq))*vF + mix(vCol, vec3(luma(vCol)*2.0), 0.6)*nuc*paq*1.1*vF;
  o = vec4(c*calma(), 0.0); }`;

// Partículas atrapadas: estelas que se enroscan alrededor de su línea.
const VS_ESPIRAL = CINTA + `
uniform float uTramos; out float vC; out vec3 vCol;
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*5u+77u); int i = int(id%8u); bool guia = id%6u != 5u;
  vec2 g = guia ? GUIA[i] : vec2(1.9*pow(1.5, floor(h.z*3.0)), h.x*TAU);
  float e = thPie(g.x)*1.25, sen = h.y > 0.5 ? 1.0 : -1.0, vida = fract(h.x + uT*(0.030+0.035*h.z)*4.5/g.x);
  float j = float(gl_VertexID>>1)/uTramos, u = 0.5+0.5*sen*(1.0-2.0*(vida - j*(uCalidad > 0 ? 0.85 : 0.40)/g.x));
  float th = mix(e, PI-e, clamp(u, 0.0, 1.0)), d = 0.003*sen;
  vec3 a = campo(g.x, g.y, th), b = campo(g.x, g.y, th-d), T = normalize(b-a), N = normalize(cross(T, vec3(0.31,0.2,0.93))), B = cross(T, N);
  float R = (0.030+0.045*h.z)*smoothstep(RE*0.9, 4.5, length(a))*(guia ? 1.5 : 0.7), s = arco(g.x, th), s2 = arco(g.x, th-d), w = 13.0;
  vec3 q = a+R*(N*cos(s*w)+B*sin(s*w)), q2 = b+R*(N*cos(s2*w)+B*sin(s2*w));
  vC = float(gl_VertexID&1)*2.0-1.0; cinta(q, q2-q, 0.009, 1.1, vC);
  float br = pow(1.0-j, 1.3)*smoothstep(0.0, 0.08, vida)*smoothstep(1.0, 0.92, vida)*smoothstep(0.8, 3.5, distance(q, uOjo));
  vCol = mix(mix(VERDE, CIAN, h.x), vec3(0.8,1.0,1.0), 0.45*(1.0-j))*br*(guia ? 1.25*focoDe(i) : 0.55*fondoFoco())*smoothstep(-0.3, 0.7, uEsc-h.z*0.5);
}`;

// Viento: cada partícula sigue la línea de corriente exacta de parámetro b. Con el escudo débil, algunas ven un escudo menor y se cuelan.
const VS_VIENTO = CINTA + `
uniform float uTramos; out float vC; out vec3 vCol;
vec2 corriente(float x, float b, float R){                                       // radio de la línea de corriente y su pendiente
  float A = 2.0*R*R, q = b*b + A*(x > 0.0 ? 2.0 : 1.0);
  for(int i=0;i<5;i++){ float m = x*x+q, s = sqrt(m); q -= (q-b*b-A*(1.0+x/s))/(1.0+0.5*A*x/(m*s)); q = max(q, 1e-5); }
  float s = sqrt(x*x+q), s3 = s*s*s, rho = sqrt(q); return vec2(rho, 0.5*A*q/(s3+0.5*A*x)/rho);
}
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*7u+3u), k = h3(id*7u+4001u);
  float b = 1.3+17.0*pow(h.x, 1.15), fi = h.y*TAU, firme = smoothstep(k.x*0.95-0.12, k.x*0.95+0.05, uEsc), R = uR0*1.03*mix(0.22, 1.0, firme);
  float j = float(gl_VertexID>>1)/uTramos, vida = fract(h.z + uT*(0.052+0.018*k.y)), x0 = mix(-26.0, 40.0, vida);
  float x = x0 - j*(1.1+1.5*k.z)*(1.0+1.3*exp(-cuad((x0+uR0*0.4)/5.0)));   // junto al escudo la estela se alarga: se ve el rodeo
  vec2 co = corriente(x, b, R); vec3 n = vec3(0.0, cos(fi), sin(fi)), q = n*co.x, tn = n*co.y; q.x = x; tn.x = 1.0;
  vC = float(gl_VertexID&1)*2.0-1.0; cinta(q, tn, 0.014, 1.2, vC);
  float r = length(q), c = -q.x/r, arcoCh = uR0*1.34*pow(2.0/(1.02+c), 0.62), dentro = arcoCh-r;                   // >0: ya cruzó el choque
  float golpe = smoothstep(-0.25, 0.15, dentro)*exp(-max(q.x+uR0*0.9, 0.0)*0.13)*smoothstep(-0.55, 0.65, c);
  float br = pow(1.0-j, 1.3)*smoothstep(0.0, 0.10, vida)*smoothstep(1.0, 0.75, vida)*smoothstep(2.5, 9.0, distance(q, uOjo))*(0.35+0.9*k.y*k.y);
  vec3 col = mix(VIOLETA*0.42, vec3(0.62,0.50,1.0)*1.7, golpe);
  col = mix(vec3(0.85,0.30,1.0)*1.5*smoothstep(0.6, 2.2, r), col, max(firme, smoothstep(-0.3, -1.0, dentro)));       // las que se cuelan se ven
  float amparo = mix(1.0, 0.35, smoothstep(1.02, 0.85, length(uOjo)/bordeEscudo(uOjo))*firme);                   // visto desde dentro, el viento queda lejos
  vCol = col*br*amparo*fondoFoco()*exp(-0.02*max(distance(q,uOjo)-16.0, 0.0));
}`;

// Escudo (uCapa 0) y arco de choque (uCapa 1): mallas de revolución translúcidas, brillan de canto.
const VS_ESCUDO = COMUN + `
uniform float uTramos, uGajos, uCapa; out vec3 vP, vN;
vec3 sup(float th, float fi){ float c = max(cos(th*0.5), 0.02), r = uCapa < 0.5 ? uR0/c : uR0*1.34/pow(c, 1.24); return r*vec3(-cos(th), sin(th)*cos(fi), sin(th)*sin(fi)); }
void main(){
  float u = float(gl_VertexID>>1)/uTramos, th = 0.002+u*mix(2.72, 2.2, uCapa), fi = (float(gl_InstanceID)+float(gl_VertexID&1))*TAU/uGajos;
  vP = sup(th, fi); vec3 a = sup(th+0.01, fi)-vP, b = vec3(0.0, -sin(fi), cos(fi)); vN = normalize(cross(a, b)); gl_Position = proyectar(vP);
}`;
const FS_ESCUDO = COMUN + `
uniform vec4 uImpactos[5]; uniform float uCapa; in vec3 vP, vN; out vec4 o;
void main(){
  vec3 v = vP-uOjo; float d = length(v), co = abs(dot(normalize(vN), v/d)), can = 1.0-co, nariz = smoothstep(18.0, -5.0, vP.x)*smoothstep(1.0, 6.0, d);
  nariz *= smoothstep(0.015, 0.17, co);                       // suaviza la silueta (sin dientes)
  float corte = uCalidad == 0 ? 0.58 : uCapa > 0.5 ? 0.42 : -1.0;                // de frente casi no se ve: ni se calcula
  if(can < corte || nariz <= 0.0){ o = vec4(0.0); return; }
  nariz *= smoothstep(corte, corte+0.18, can);
  float rho = length(vP.yz); vec2 dir = vP.yz/max(rho, 1e-3);
  vec3 col;
  if(uCapa < 0.5){
    float cob = 1.0, filo = 0.0;                                                // huecos que se cierran
    if(uEsc < 0.97){ float n = 0.65*ruido(vP*0.42+vec3(-uT*0.10,0.0,3.0)) + 0.35*ruido(vP*1.05+vec3(-uT*0.16,5.0,0.0)), um = mix(0.60, -0.15, uEsc);
      cob = smoothstep(um-0.03, um+0.12, n); filo = cob*smoothstep(um+0.17, um+0.03, n); }
    float hebra = 0.32;                                                        // vetas de plasma a lo largo del flujo
    if(uCalidad > 0){ float e = min(rho, 5.0)/5.0; hebra = ruido(vec3(dir*17.0*e, vP.x*0.08-uT*0.10))*0.6 + ruido(vec3(dir*43.0*e, vP.x*0.05-uT*0.07))*0.55; hebra *= hebra; }
    float onda = 0.0;                                                          // impactos: anillos lentos sobre el escudo
    for(int i=0;i<(uCalidad > 0 ? 5 : 2);i++){ vec4 z = uImpactos[i]; float w = distance(vP, z.xyz)-z.w*2.6; onda += exp(-w*w*22.0)*(1.0-z.w)*(1.0-z.w)*smoothstep(0.0, 0.12, z.w); }
    float cc = can*can; col = CIAN*(0.006+0.62*cc*cc*cc*can*(0.62+0.65*hebra)+(0.035+0.22*cc)*hebra*hebra)*cob + mix(CIAN, vec3(0.6,0.9,1.0), 0.4)*(filo*0.16*(1.0-uEsc) + onda*0.20*cob);
    col += VERDE*0.05*cc*hebra*cob; col *= mix(0.55, 1.0, uEsc);
  } else {
    float cc = can*can, n = uCalidad > 0 ? fbm(vec3(vP.x*0.30-uT*0.25, vP.yz*0.55), 3) : 0.85*ruido(vec3(vP.x*0.30-uT*0.25, vP.yz*0.55));
    col = mix(VIOLETA, vec3(0.55,0.42,1.0), 0.4)*(0.42*cc*cc*cc*can + 0.05*cc*n)*(0.5+n)*mix(0.5, 1.0, uEsc);
  }
  float dentro = smoothstep(1.05, 0.80, length(uOjo)/bordeEscudo(uOjo));
  if(uCalidad == 0) col *= 2.0;
  o = vec4(col*nariz*fondoFoco()*mix(1.0, 0.35, dentro), 0.0);
}`;

// Haces: manojos de rayos finos dentro de un cono; la estructura sale de sumarlos.
const VS_HAZ = CINTA + `
uniform float uTramos; out float vC, vR, vH; out float vB;
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*3u+301u); float sg = (id&1u) == 0u ? 1.0 : -1.0, u = float(gl_VertexID>>1)/uTramos, r = RE*0.96+34.0*u*u;
  bool grueso = id < 4u; float ab = grueso ? 0.0 : 0.115*h.x*(0.35+0.65*h.x), a = h.y*TAU + uT*0.05;
  vec3 e = uEje*sg, n = normalize(cross(e, vec3(0.0,0.0,1.0))), d = normalize(e + ab*(n*cos(a)+cross(e,n)*sin(a))), q = d*r;
  vC = float(gl_VertexID&1)*2.0-1.0; float an = grueso ? 0.05+(id < 2u ? 0.13 : 0.05)*r : 0.010+r*(0.003+0.010*h.z*h.z), w = cinta(q, d, an, 1.4, vC);
  vR = r; vH = h.z*50.0;
  vB = (grueso ? 0.13 : 0.30*(0.15+h.y*h.y*h.y))*an/w*lejos(q)*smoothstep(1.0, 0.45, u)/(1.0+r*0.20);
}`;
const FS_HAZ = CALMA + `in float vC, vR, vH, vB; out vec4 o;
void main(){ float s = 1.0-vC*vC, n = ruido(vec3(vR*0.55-uT*0.9, vH, 0.5)); 
  o = vec4(mix(vec3(0.13,0.45,1.0), vec3(0.70,0.95,1.0), exp(-vR*0.30))*vB*s*s*s*(0.35+1.3*n)*calma(), 0.0); }`;

// Resplandor corto alrededor de la estrella.
const VS_HALO = `uniform float uRadio; out vec2 vQ; void main(){ vQ = esquina(); gl_Position = proyectar(uRadio*(uBase[0]*vQ.x+uBase[1]*vQ.y)); }`;
const FS_HALO = COMUN + `uniform float uRadio; in vec2 vQ; out vec4 o;
void main(){ float d = length(vQ), r = d*uRadio/RE, c = max(1.0-d, 0.0); o = vec4((vec3(0.35,0.70,1.0)*0.42/(r*r*r+0.2) + vec3(0.05,0.35,0.9)*0.07/(1.0+r*r))*c*c, 0.0); }`;

// La estrella: corteza en placas, grietas incandescentes y polos calientes. La gravedad deja ver parte de la cara de atrás.
const FS_ESTRELLA = COMUN + `
float grieta(vec3 x){                                                           // distancia al borde entre placas (Voronoi: 2.ª menos 1.ª)
  vec3 c = floor(x), f = x-c; float a = 9.0, b = 9.0;
  for(int i=0;i<27;i++){ vec3 g = vec3(i%3, (i/3)%3, i/9)-1.0; ivec3 z = ivec3(c+g)+64; float d = length(g+h3(uint(z.x)+uint(z.y)*157u+uint(z.z)*24593u)*0.9+0.05-f); if(d < a){ b = a; a = d; } else b = min(b, d); }
  return b-a; }
uniform mat3 uGiro; uniform float uPolo; out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy); float b = dot(uOjo, rd); vec3 cer = uOjo-rd*b; float dm = length(cer), px = -b*uFov*2.0/uRes.y;
  float cob = clamp((RE-dm)/px+0.5, 0.0, 1.0); if(cob <= 0.0 || b > 0.0) discard;
  float m = min(dm/RE, 0.9995), mu = sqrt(1.0-m*m); vec3 hit = cer*(m*RE/dm) - rd*mu*RE;
  float cp = 1.0-(1.0-mu)/0.66; vec3 lat = cer/max(dm, 1e-5), n = -rd*cp + lat*sqrt(max(1.0-cp*cp, 0.0));       // dirección real de la superficie
  vec3 q = n*uGiro, w = torcer(q*2.1+7.0, 0.55); int oct = uCalidad > 0 ? 3 : 2; float det = clamp(RE/px/30.0, 0.0, 1.0);
  float g1 = uCalidad > 0 ? grieta(torcer(torcer(q*2.2+5.0, 0.55), 0.10)) : abs(ruido(w*2.4)*2.0-1.0)*0.5, g2 = uCalidad > 0 ? grieta(torcer(q*5.5+9.0, 0.60)) : 1.0, g3 = uCalidad > 0 ? abs(ruido(w*13.0+9.0)*2.0-1.0) : 1.0, pl = fbm(q*9.0, oct), red = ruido(q*3.0+2.0);
  float gri = exp(-g1*42.0)*smoothstep(0.25, 0.75, red)*1.5 + 0.10*exp(-g1*7.0) + 0.75*exp(-g2*24.0)*smoothstep(0.75, 0.3, red) + 0.10*exp(-g3*9.0);
  vec3 polo = vec3(sin(uPolo), cos(uPolo), 0.0); float dp = 1.0-abs(dot(q, polo)), cal = exp(-dp*60.0), aur = exp(-cuad((dp-0.075)*42.0));
  vec3 placa = mix(vec3(0.015,0.05,0.17), vec3(0.12,0.32,0.80), pl*pl*2.4)*0.8;
  vec3 col = placa*(0.45+0.55*mu) + vec3(0.38,0.78,1.0)*gri*2.6*(0.65+0.35*sin(uT*0.6+pl*9.0)) + vec3(0.8,0.95,1.0)*cal*7.0 + CIAN*aur*(0.5+pl)*1.4;
  col += vec3(0.25,0.60,1.0)*pow(1.0-mu, 3.0)*1.8;
  col = mix(vec3(1.0,1.75,2.7), col, det);                                      // de lejos: un punto durísimo
  gl_FragDepth = profundidad(hit); o = vec4(col*cob, cob);
}`;

// Impactos sobre el escudo: anillos lentos (6 s) que nacen en sitios fijados por el tiempo. xyz = centro, w = edad 0..1.
function impactos(t: number, r0: number): number[] {
  const azar = (n: number) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  return [0, 1, 2, 3, 4].flatMap((i) => {
    const f = t * 0.16 + i * 0.2 + 0.13, c = Math.floor(f) * 8 + i, th = 0.25 + 0.95 * azar(c), a = azar(c + 0.5) * 2 * Math.PI, r = r0 / Math.cos(th / 2);
    return [-r * Math.cos(th), r * Math.sin(th) * Math.cos(a), r * Math.sin(th) * Math.sin(a), f - Math.floor(f)];
  });
}

let P: Record<'tenue' | 'guia' | 'espiral' | 'viento' | 'escudo' | 'haz' | 'halo' | 'estrella', Programa>;

export const astro: Astro = {
  id: 'magnetar',
  radio: 50,
  tono: [[0.08, 0.3, 0.55], [0.25, 0.14, 0.6]],
  tomas: [
    { p: 0, ojo: [-15, 7, 23], fov: 0.5, desvio: [0.36, 0], desvioV: [0, 0.42] },
    { p: 0.35, ojo: [-12.5, 3.6, 14.5], fov: 0.52, giro: -0.04, desvio: [0.36, 0], desvioV: [0, 0.42] },
    { p: 0.65, ojo: [-7.2, 1.7, 7.4], fov: 0.54, giro: -0.07, desvio: [0.38, 0], desvioV: [0, 0.42] },
    { p: 1, ojo: [-2.3, 0.75, 1.75], fov: 0.5, giro: -0.03, desvio: [0.42, 0.02], desvioV: [0, 0.42] },
  ],
  preparar(k) {
    P = {
      tenue: k.programa('magnetar-tenue', VS_TENUE, FS_CINTA),
      guia: k.programa('magnetar-guia', VS_GUIA, FS_GUIA),
      espiral: k.programa('magnetar-espiral', VS_ESPIRAL, FS_CINTA),
      viento: k.programa('magnetar-viento', VS_VIENTO, FS_CINTA),
      escudo: k.programa('magnetar-escudo', VS_ESCUDO, FS_ESCUDO),
      haz: k.programa('magnetar-haz', VS_HAZ, FS_HAZ),
      halo: k.programa('magnetar-halo', VS_HALO, FS_HALO),
      estrella: k.programa('magnetar-estrella', null, FS_ESTRELLA),
    };
  },
  dibujar(k, m) {
    const e = Math.min(1, Math.max(0, (m.p - 0.02) / 0.8)), esc = e * e * (3 - 2 * e);
    const a = (m.t / VUELTA) * 2 * Math.PI, X = suma(por(E1, Math.cos(a)), por(E2, Math.sin(a)));
    const eje = suma(por(GIRO, Math.cos(INCLINACION)), por(X, Math.sin(INCLINACION)));
    const r0 = 5 + 1.2 * esc;
    const d: Datos = { uEsc: esc, uR0: r0, uImpactos: impactos(m.t, r0), uEje: eje, uReposo: GIRO, uGiro: [...X, ...GIRO, ...cruz(X, GIRO)], uPolo: INCLINACION, uRadio: m.calidad ? 5 : 2.4 };
    const n = <T>(baja: T, media: T, alta: T) => [baja, media, alta][m.calidad]!;
    k.cuerpo(P.estrella, d, R_ESTRELLA * 1.05, [0, 0, 0], 'solido');
    k.sellos(P.halo, d, 1);
    const gajos = n(28, 56, 72), te = n(26, 36, 44);
    if (m.calidad === 0) { // en nivel bajo sólo la cara interior, al doble de luz: de canto se ve igual y cuesta la mitad
      k.gl.enable(k.gl.CULL_FACE);
      k.gl.cullFace(k.gl.FRONT);
    }
    for (const uCapa of [1, 0]) k.cintas(P.escudo, { ...d, uCapa, uTramos: te, uGajos: gajos }, te, gajos);
    k.gl.disable(k.gl.CULL_FACE);
    k.gl.cullFace(k.gl.BACK);
    const tr = n(26, 64, 80), cuantas = n(49, 161, 238);
    k.cintas(P.tenue, { ...d, uTramos: tr, uCuantas: cuantas }, tr, cuantas);
    k.cintas(P.viento, { ...d, uTramos: n(6, 8, 9) }, n(6, 8, 9), n(360, 1600, 2700));
    k.cintas(P.haz, { ...d, uTramos: 10 }, 10, n(20, 60, 84));
    k.cintas(P.guia, { ...d, uTramos: n(56, 110, 130) }, n(56, 110, 130), 8);
    k.cintas(P.espiral, { ...d, uTramos: n(30, 48, 60) }, n(30, 48, 60), n(12, 80, 128));
  },
};
