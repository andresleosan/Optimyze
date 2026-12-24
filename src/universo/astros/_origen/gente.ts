// Los clientes: cada chispa es uno, una roca con hielo que arde al caer. Las que pasan cerca se ven como lo que son. Llegan del faro, no caben, esperan, se van; con las condiciones puestas, giran, se ordenan,
// entran en espiral y se quedan. Todo es función cerrada de p y t: `f` es el punto de la vida de cada chispa, de 0 a 1.
import type { Malla, Pincel, Programa } from '../../nucleo/pincel';
import { clamp } from '../../nucleo/tiempo';
import { GLSL, datos, tramo, type Cuadro } from './comun';
import { FS_ROCA_VIVA } from './golpes';
import { LUCES } from './mundo';

/** Lo común a todas las corrientes: la espiral de entrada, la llegada a la superficie y el trazo de cada chispa. */
export const COMUN = GLSL + `
uniform mat3 uMundo; uniform vec3 uEje, uFalta; uniform float uN, uLejos;
const vec3 ORO = vec3(1.0,0.56,0.15), CLARO = vec3(1.0,0.72,0.34), COBRE = vec3(0.90,0.25,0.06), ROJO = vec3(0.85,0.065,0.03);
float vida, tam, posada, estela, guiada = 0.0; vec3 tinta;                                     // lo que cada tramo decide de la chispa, además de dónde está
const float VUELTA = 0.05;                                               // lo que gira el mundo por segundo (comun.ts)
vec3 rodear(vec3 p, float g){ float d2 = dot(p,p); return p*sqrt((d2+g*g)/max(d2, 1e-4)); }  // aparta el paso: nada cruza el mundo
// Se posa en la dirección d: s de 0 a 1 es lo que lleva encendida, seg los segundos que dura
vec3 luz(vec3 d, float s, float seg){ posada = 1.0; return girarEje(d, uEje, -VUELTA*s*seg)*R*1.012; }
// Espiral de entrada en el plano de normal q, desde la dirección ini; a = ángulo recorrido, j = sitio dentro del brazo
vec3 espiral(vec3 q, vec3 ini, float a, vec2 j, float lejos, float cae){
  vec3 u = normalize(ini-q*dot(ini,q)), w = cross(q,u); float r = 1.95+lejos*exp(-cae*a);
  float an = 0.035+0.10*(r-1.95); return (u*cos(a)+w*sin(a))*(r+j.x*an*1.4)+q*(j.y*an+dot(ini,q)*(r-1.95)*exp(-a*0.9));
}
float angulo(vec3 q, vec3 ini, vec3 d){ vec3 u = normalize(ini-q*dot(ini,q)); return mod(atan(dot(d,cross(q,u)), dot(d,u)), TAU); }
out vec2 vQ; out float vLen; out vec3 vCol;
// a = posición, b = dónde estaba hace un instante. El ancho y el largo tienen tope: de cerca nunca es un bastón
void trazo(vec3 a, vec3 b, float brillo){
  b = mix(a, b, estela);
  vec4 A4 = proyectar(a), B4 = proyectar(b); float asp = uRes.x/uRes.y, px = 2.0/uRes.y;
  if(A4.w < 0.7 || B4.w < 0.5 || vida < 0.004){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vec2 pa = A4.xy/A4.w*vec2(asp,1.0), d = pa-B4.xy/B4.w*vec2(asp,1.0); float l = length(d), len = min(l, 0.10);
  vec2 dir = l > 1e-5 ? d/l : vec2(1,0), nr = vec2(-dir.y, dir.x), e = esquina();
  float w0 = 0.017*tam/(A4.w*uFov), w = clamp(w0, px*0.75, mix(0.0058, 0.0036*max(tam, 1.6), max(posada, guiada))), e0 = 2.3, s = mix(-w*e0, len+w*e0, e.x*0.5+0.5);
  vec2 pos = pa-dir*(len-s)+nr*e.y*w*e0; vQ = vec2(s, e.y*w*e0)/w; vLen = len/w;
  float cerca = smoothstep(0.8, 3.2, A4.w), z = A4.w-0.08*posada;
  vCol = tinta*vida*brillo*uLejos*cerca*clamp(w0/w, 0.30, 1.0)/(1.0+0.045*vLen);
  gl_Position = vec4(pos.x/asp, pos.y, (z-2.0*CERCA)/z, 1.0);
}
`;
// Cabeza caliente y cola que se afina y se enrojece; quieta, un punto redondo
export const FS_CHISPA = `in vec2 vQ; in float vLen; in vec3 vCol; out vec4 o;
void main(){ float u = clamp(vQ.x/max(vLen,1e-4), 0.0, 1.0), k = smoothstep(0.6, 5.0, vLen), t = mix(1.0, u, k), dx = vQ.x-clamp(vQ.x, 0.0, vLen), w = mix(0.38, 1.0, t), d = dx*dx+vQ.y*vQ.y/(w*w);
  o = vec4(vCol*mix(vec3(1.0,0.50,0.24), vec3(1.0), t)*exp(-d*1.35)*mix(0.05, 1.12, t*t), 0.0); }`;

const VS_GENTE = COMUN + `const uint PASO = 13u;                      // una de cada tantas se dibuja además como roca
const int NL = ${LUCES.length};
uniform float uHay, uFrente, uCola, uSeca, uGira, uCarril, uFlu, uGuia;
const vec3 K = vec3(0.2197,0.8789,0.4235);                               // normal del plano de la cola
const float RIO = 0.30;                                  // la vida ante un mundo desbordado: río, cola y pérdida
const vec3 CARA = vec3(0.86,0.06,0.50), Q = vec3(0.4244,0.8792,0.2166);  // cara que ve la cámara al final; plano de las espirales

vec3 cola(float f, vec2 j){                                              // vueltas alrededor del mundo, cada vez más cerca
  vec3 k1 = normalize(vec3(-1,0,0)+K*K.x), k2 = cross(K,k1); float a = f*TAU*2.1;
  float g = mix(0.07, 0.42, uCola), r = 3.25-1.05*f; r += uCola*0.16*sin(a*3.0+uT*0.5)*sin(a*1.7+1.0);
  return (k1*cos(a)+k2*sin(a))*(r+j.x*g)+K*(j.y*g*0.9+uCola*0.13*sin(a*2.6-uT*0.4));
}
vec3 cauce(float u){ vec3 E = cola(0.0, vec2(0)), A = vec3(-17,11,-18), B = vec3(-12.5,8.2,-10.5), C = E+vec3(-2.6,2.2,-4.4); float v = 1.0-u; return A*v*v*v+B*3.0*v*v*u+C*3.0*v*u*u+E*u*u*u; }
float caudal(float u){ return 0.42+3.6*(1.0-u)*(1.0-u); }                 // un embudo: ancho en el cielo, estrecho junto al mundo
vec3 rio(float u, vec3 h, vec3 g){                                       // del faro al principio de la cola: hebras que se trenzan
  vec3 n = normalize(cross(vec3(0.6,-0.4,0.7), vec3(0,1,0))), b = normalize(cross(n, vec3(0.6,-0.4,0.7)));
  float hebra = floor(h.z*7.0), th = g.y < 0.66 ? hebra*TAU/7.0+(g.z-0.5)*0.75 : g.z*TAU; th += u*2.6+0.25*sin(u*7.0+hebra);
  return cauce(u)+(n*cos(th)+b*sin(th))*caudal(u)*(g.y < 0.66 ? 0.12+0.80*fract(hebra*0.618+0.3) : 0.10+1.25*g.x);
}
float espera(){ return mix(0.68, 0.52, uSeca); }                             // cuando la campaña se agota, la cola se rompe antes
// Un mundo sin condiciones: f recorre la vida entera de la chispa. cupo = 1 si a esta la atienden.
vec3 desborde(float f, vec3 h, vec3 g, vec3 d, float cupo){
  tinta = mix(ORO, CLARO, g.y*0.8); tam = 0.8+1.0*g.x*g.x; posada = 0.0; estela = 1.0; vida = smoothstep(0.0, 0.05, f);
  vec2 j = vec2(g.z-0.5, fract(g.z*17.0)-0.5)*2.0;
  if(f < RIO) return rio(f/RIO, h, g);
  float suelta = 0.13*h.y*h.y; vec3 E = rio(1.0, h, g), D = normalize(uMundo*normalize(d*vec3(1.0,0.75,1.0)));
  float q = clamp((f-RIO-suelta)/0.09, 0.0, 1.0), l = clamp((f-RIO-suelta-0.09)/(0.91-RIO-suelta), 0.0, 1.0);
  float ESPERA = espera(), fin = 0.30+0.70*h.y, w = clamp((f-RIO)/(ESPERA-RIO), 0.0, 1.0), pi = clamp((f-ESPERA)/(1.0-ESPERA), 0.0, 1.0);
  float u = w*fin; vec3 c = cola(u, j)+(vec3(sin(uT*2.3+h.x*50.0),sin(uT*1.9+h.y*50.0),sin(uT*2.7+h.z*50.0)))*0.075*uCola*smoothstep(0.0, 0.2, w); c = mix(E, c, smoothstep(0.0, 0.16, w));
  if(pi > 0.0){                                                           // nadie responde: choca, rebota y se va
    vec3 tg = normalize(cross(K, c)), to = normalize(c+tg*1.6)*R*1.03, sal = normalize(to*0.9+tg*0.9+d);
    if(dot(sal,to) < 0.0) sal -= normalize(to)*dot(sal,normalize(to))*1.6;
    float ch = pi/0.12; c = ch < 1.0 ? mix(c, to, ch*ch) : to+normalize(sal)*(1.0-exp(-(pi-0.12)*1.9))*(4.0+10.0*g.z*g.z+2.0*g.z)+vec3(0,-1.0,0)*pi*pi*1.5;
  }
  vec3 lu; float vl; { vec3 e0 = mix(E, cola(suelta/(ESPERA-RIO)*fin, j), smoothstep(0.0, 0.16, suelta/(ESPERA-RIO))), e = normalize(e0); float an = acos(clamp(dot(e,D),-1.0,1.0)), k = smoothstep(0.0,1.0,q); // baja y se posa
    lu = (sin((1.0-k)*an)*e+sin(k*an)*D)/max(sin(an),1e-3); lu = normalize(lu)*mix(length(e0), R*1.012, sin(k*PI*0.5)); if(q <= 0.0) lu = vec3(0); vl = 1.0-smoothstep(0.55, 1.0, l); }
  float vq = (1.0+1.3*smoothstep(0.08, 0.14, pi)*(1.0-smoothstep(0.14, 0.6, pi)))*(1.0-smoothstep(0.35, 1.0, pi)), pos = smoothstep(0.0, 0.8, q)*cupo;
  vec3 tq = mix(mix(tinta, COBRE, smoothstep(0.0, 0.16, w)), ROJO, smoothstep(0.45, 1.0, w)*0.55+0.45*smoothstep(0.0, 0.2, pi)); estela = mix(1.0, 0.30, smoothstep(0.0, 0.12, w)*(1.0-smoothstep(0.0, 0.05, pi)));
  tinta = mix(tq, vec3(1.0,0.60,0.22), cupo); tam = mix(tam*mix(1.0, 1.25, smoothstep(0.0,0.2,w))*mix(1.0, 1.35, smoothstep(0.0, 0.1, pi)), 0.85+1.5*exp(-l*9.0)*step(1e-4,l), pos);
  estela = mix(estela, mix(1.0, 0.45, q), cupo); vida *= mix(vq*mix(1.0, 0.75, smoothstep(0.2,1.0,w)), vl, cupo); posada = step(0.5, cupo)*step(0.6, q); return q > 0.0 ? mix(c, lu, cupo) : c;
}
// Coordenadas del plano del sistema alrededor de la estrella: distancia, ángulo y altura
vec3 cil(vec3 p){ vec3 q = p-S; float x = dot(q,E1), y = dot(q,E2); return vec3(length(vec2(x,y)), atan(y,x), dot(q,N)); }
vec3 desdeCil(float r, float a, float y){ return S+(E1*cos(a)+E2*sin(a))*r+N*y; }
const float RR[10] = float[10](6.5,9.05,11.6,14.15,16.7,19.25,21.8,24.35,26.9,40.5), SH[10] = float[10](1.0,2.0,2.0,2.0,3.0,3.0,4.0,4.0,4.0,3.0); // los huecos del gas
// Carriles: en cada uno, las chispas van a la misma distancia unas de otras, en grupos
vec3 carril(uint id, vec3 h, vec3 g){                                     // radio, vuelta (0..1, sin envolver) y altura
  float s = float(id%28u), k = 0.0, a = 0.0; for(int i=0;i<10;i++){ if(s < SH[i]){ k = float(i); break; } s -= SH[i]; }
  int i = int(k); float n = floor(uN/28.0)*SH[i], m = float(id/28u)*SH[i]+s, gr = floor(m/12.0);
  a = (gr+(m-gr*12.0)/12.0*0.70)*12.0/n; float sue = 1.0-uCarril;
  a = mix(a, h.y, sue)+(uT*0.014+uP*0.55)*pow(RR[i]/21.4, -1.5);
  return vec3(mix(RR[i]+(g.x-0.5)*0.20, 5.5+34.0*h.z, sue), a, (g.z-0.5)*mix(0.16, 5.0, sue));
}
// La misma avalancha, en calma: del carril a los brazos, de los brazos a la cara que se ve, y ahí se enciende
vec3 entra(float f, vec3 h, vec3 g, vec3 d, float rebota, float seg){
  float sb = mix(0.80, 0.52, rebota), s = min(f/sb, 1.0), l = clamp((f-sb)/(1.0-sb), 0.0, 1.0), lado = h.y < 0.5 ? 1.0 : -1.0;
  vec3 ini = normalize(cross(N, -S))*lado; float fin = angulo(Q, ini, CARA); fin += fin < 4.2 ? TAU : 0.0; fin += (h.z-0.5)*2.4;
  float a = fin*(0.5*s+0.5*pow(s, 2.2)), he = floor(g.z*3.0); vec2 j = g.y < 0.6 ? vec2(he-1.0, 0.0)*0.75+(g.xy-vec2(0.5,0.3))*0.35 : (vec2(g.x, fract(g.y*31.0))-0.5)*2.6;
  vec3 w = cil(vec3(0)), p = espiral(Q, ini, a, j, 9.5, 0.62), via = desdeCil(21.4+j.x*0.4, w.y+lado*mix(1.25, 0.45, s/0.25), w.z+j.y*0.2);
  p = mix(via, p, smoothstep(0.02, 0.25, s));
  vec3 D = normalize(CARA*mix(1.0, 0.35, rebota)+d*mix(1.15*sqrt(fract(h.x*31.0)), 0.80, rebota)); float k = smoothstep(0.82, 1.0, s);
  p = normalize(mix(normalize(p), D, k))*mix(length(p), R*1.012, smoothstep(0.80, 1.0, s));
  p += (ruido4(p*0.5+vec3(uT*0.15)).xyz-0.5)*rebota*1.5*smoothstep(0.1, 0.5, s)*(1.0-k);
  tinta = mix(ORO, CLARO, 0.25+0.6*g.y); tam = 0.7+1.3*g.x*g.x; posada = 0.0; estela = mix(1.0, 0.45, smoothstep(0.55, 0.90, s)); vida = smoothstep(0.0, 0.14, s);
  if(l > 0.0){
    vec3 sal = D*R*1.02+normalize(D+d.zxy*0.9)*(1.0-exp(-l*1.7))*(2.5+5.0*g.x); float br = smoothstep(0.0, 0.02, l);
    p = mix(luz(D, l, seg*(1.0-sb)), sal, rebota); posada = 1.0-step(0.5, rebota);
    tinta = mix(mix(CLARO, vec3(1.0,0.66,0.30), l), mix(COBRE, ROJO, smoothstep(0.0, 0.3, l)), rebota);
    tam = mix(0.72+1.5*exp(-l*9.0)*br, tam*1.5, rebota); vida = mix((1.0-smoothstep(0.35, 1.0, l))*(0.75+0.9*exp(-l*9.0)), 1.6*(1.0-smoothstep(0.30, 1.0, l)), rebota);
  } else tinta = mix(tinta, COBRE, rebota*smoothstep(0.55, 1.0, s));
  return p;
}
vec3 lluvia(vec3 h, vec3 g, vec3 d, float t){                             // sin estrategia: todos a la vez y desde todas partes
  float f = fract(t*0.21+h.x*0.40), u = min(f/0.72, 1.0), l = clamp((f-0.72)/0.28, 0.0, 1.0); vec3 o = normalize(d+d.yzx*0.5);
  tinta = mix(CLARO, COBRE, smoothstep(0.0, 0.3, l)); tam = 1.2+1.0*g.x; posada = 0.0; estela = 1.0; vida = 1.5*smoothstep(0.0, 0.25, u)*(1.0-l)*(1.0-l);
  return d*mix(15.0, R*1.03, pow(u, 1.25))+o*(1.0-exp(-l*2.0))*3.2;
}
vec3 donde(uint id, vec3 h, vec3 g, vec3 d, float t){
  float rit = 0.85+0.30*fract(h.x*13.0), kx = smoothstep(0.0, 1.0, uFalta.x*1.5-0.5*g.y), ky = smoothstep(0.0, 1.0, uFalta.y*1.5-0.5*g.y), v, ta, po; vec3 co, p;
  if(uFlu > 0.12 && g.z < 0.72){                                          // van al mundo: el frente avanza por los brazos hasta la superficie
    float s = fract(h.x*5.0+h.y*3.0+t*0.043*rit+uP*0.9); p = entra(s, h, g, d, smoothstep(0.0, 1.0, uFalta.z*1.5-0.5*h.x), 23.0/rit);
    v = vida*smoothstep(0.0, 0.10, (uFlu-0.12)*1.25-s); co = tinta; ta = tam; po = posada;
  } else {
    float f = fract(h.x*7.0+t*0.034*rit+uP*1.5), cupo = smoothstep(0.0, 0.12, h.z-uCola*0.93+0.12*(1.0-min(uCola*8.0, 1.0))), kd = smoothstep(0.0, 1.0, uGira*1.9-0.9*h.y);
    p = vec3(0); v = 1.0; co = mix(ORO, CLARO, g.y*0.7); ta = 2.6+1.6*g.x*g.x; po = 0.0; estela = 1.0;
    if(kd < 1.0){ p = desborde(f, h, g, d, cupo); v = vida*(float(id)/uN < 0.012 ? 1.0 : smoothstep(uFrente, uFrente-0.05, f))*(f < RIO ? 1.0-uSeca*step(0.18, g.x) : 1.0); }
    if(kd > 0.0){                                                         // hay un centro: se sueltan del mundo y giran alrededor de la estrella
      vec3 w = cil(vec3(0)), c = carril(id, h, g), q; float fl = fract(c.y), tv = 1.0; c.y = w.y+fl*TAU;
      if(kd < 1.0){ vec3 b = cil(p); float da = mod(b.y-w.y+PI, TAU)-PI; c = vec3(mix(b.x, c.x, kd), w.y+mix(da, fl*TAU, kd), mix(b.z, c.z, kd));
        tv = mix(1.0, smoothstep(0.0, 0.05, fl)*smoothstep(1.0, 0.95, fl), smoothstep(0.0, 0.3, kd)*smoothstep(1.0, 0.8, kd)); }
      q = rodear(desdeCil(c.x, c.y, c.z), 2.0*kd);
      if(g.x > 0.94){ float x = fract(h.y*3.0+t*0.02+uP*0.6); q = mix(p, S+E1*mix(-46.0, 46.0, x)+E2*(6.0+26.0*h.z)*(h.x > 0.5 ? 1.0 : -1.0)+N*(x-0.4)*8.0, kd); tv *= mix(1.0, smoothstep(0.0,0.15,x)*smoothstep(1.0,0.85,x)*0.7, kd); }  // no encaja: pasa de largo
      if(kd < 1.0){ co = mix(tinta, co, kd); ta = mix(tam, ta, kd); po = 0.0; v = mix(v, 1.0, smoothstep(0.55, 1.0, kd)); }
      estela = mix(estela, kd < 1.0 ? 0.3 : 1.0, smoothstep(0.0, 0.2, kd)); v *= tv*mix(1.0, 1.9, uCarril*kd)*(g.z < 0.72 ? 1.0-smoothstep(0.0, 0.12, uFlu) : 1.0); p = q;
    } else { co = tinta; ta = tam; po = posada; }
  }
  if(kx > 0.0){                                                           // sin centro: a la deriva, cada una por su lado
    vec3 x = d*(2.4+7.5*sqrt(h.x))+1.1*sin(t*0.16*(0.6+h)+h.yzx*40.0); p = mix(p, x, kx); v = mix(v, 0.34+0.30*sin(t*0.5+h.y*TAU), kx); co = mix(co, vec3(0.78,0.52,0.34), kx); estela = mix(estela, 2.5, kx); po *= 1.0-step(0.02, kx); ta = mix(ta, 1.7, kx);
  }
  if(ky > 0.0){ vec3 x = lluvia(h, g, d, t); p = mix(p, x, ky); v = mix(v, vida, ky); co = mix(co, tinta, ky); ta = mix(ta, tam, ky); po *= 1.0-step(0.02, ky); }
  float r = length(p); if(r < R*1.01) p *= R*1.01/max(r, 1e-3);
  vida = v; tinta = co; tam = ta; posada = po; return p;
}
uniform vec4 uLuces[NL];
// Dos clientes con nombre propio, para seguirlos con la vista: el que se pierde y el que se queda. Solo dependen del scroll.
vec3 guia(float quien, float p){
  if(quien < 0.5){
    float e = espera(), f = p < 0.225 ? (p-0.160)/0.065*RIO : p < 0.355 ? mix(RIO, e, (p-0.225)/0.130) : mix(e, 1.0, (p-0.355)/0.080);
    vec3 x = desborde(clamp(f, 0.0, 1.0), vec3(0.3,0.41,0.52), vec3(0.2,0.3,0.42), vec3(0.85,0.30,-0.35), 0.0); tinta = mix(tinta, CLARO, 0.4*smoothstep(0.38, 0.35, p)); vida = 1.0-0.94*smoothstep(0.385, 0.432, p); return x;
  }
  float s = clamp((p-0.795)/0.085, 0.0, 1.0); vec3 x = entra(min(s*0.8, 0.7999), vec3(0.5,0.25,0.45), vec3(0.3,0.3,0.5), vec3(-0.1,0.25,-0.25), 0.0, 1.0);
  if(s >= 1.0){ tinta = CLARO; vida = 1.0; posada = 1.0; } return x;
}
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*3u+1u), g = h3(id*5u+7919u), d = enEsfera(id*31u+77u);
  if(uGuia > 0.5){
    guiada = 1.0;
    if(id < uint(NL)){                                                    // las primeras, contadas: el scroll las trae hasta su luz (mundo.ts)
      float f = (uP-uLuces[id].w)/0.050*(RIO+0.09)+RIO+0.09; g.x *= 0.4; h.y = 0.0; vec3 l = uLuces[id].xyz/vec3(1.0,0.75,1.0);
      vec3 b = desborde(clamp(f-0.012, 0.0, 1.0), h, g, l, 1.0), a = desborde(min(f, RIO+0.0901), h, g, l, 1.0); float e = max(uP-uLuces[id].w, 0.0);
      tam = mix(1.5, 3.2, smoothstep(RIO+0.05, RIO+0.09, f)); vida *= step(0.0, f)*exp(-e*220.0); trazo(a, b, 2.4); return;
    }
    float q = float((id-uint(NL))/40u), k = float((id-uint(NL))%40u)/40.0, pp = uP-k*0.034;
    float en = q < 0.5 ? smoothstep(0.160, 0.170, pp)*step(uP, 0.436) : smoothstep(0.795, 0.805, pp);
    vec3 b = guia(q, pp-0.00085), a = guia(q, pp); estela = 1.0; vida *= en*(1.0-k)*(1.0-k)*(1.0-q*max(uFalta.x, max(uFalta.y, uFalta.z))); tam = k == 0.0 ? 6.0 : 3.4*(1.0-0.75*k);
    if(k > 0.0 && posada > 0.5) vida = 0.0; trazo(a, b, k == 0.0 ? 3.2 : 1.5); return;
  }
  if(float(id)/uN > uHay){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vec3 b = donde(id, h, g, d, uT-0.16), a = donde(id, h, g, d, uT);
  float m = h1(id+90001u); m = (0.35+2.4*m*m*m*m)*(id%PASO == 5u ? 0.45 : 1.0); trazo(a, b, 1.55*mix(m, 1.2, posada));
}`;

// Gas dorado que da cuerpo a las corrientes: 0 el río, 1 y 2 los brazos
const VS_GAS = VS_GENTE.slice(0, VS_GENTE.indexOf('vec3 lluvia(')) + `
out vec2 vU; out float vF; out vec3 vC;
vec3 linea(float u, out float an){
  if(gl_InstanceID == 0){ an = min(caudal(u), 1.5); return cauce(u); }
  vec3 ini = normalize(cross(N, -S))*(gl_InstanceID == 1 ? 1.0 : -1.0); float fin = angulo(Q, ini, CARA); fin += fin < 4.2 ? TAU : 0.0;
  float a = u*(fin+0.3), r = 1.95+9.5*exp(-0.62*a); an = 0.10+0.16*(r-1.95); return espiral(Q, ini, a, vec2(0), 9.5, 0.62);
}
void main(){
  float u = float(gl_VertexID>>1)/72.0, an, x; vec3 a = linea(u, an), b = linea(u+0.004, x), l = normalize(cross(b-a, a-uOjo)+1e-6); float v = float(gl_VertexID&1)*2.0-1.0;
  vU = vec2(u, v); vC = vec3(1.0,0.50,0.15); vF = gl_InstanceID == 0 ? smoothstep(uFrente/RIO, uFrente/RIO-0.15, u)*(1.0-uSeca)*(1.0-smoothstep(0.0, 0.3, uGira))*smoothstep(0.0, 0.2, u)*smoothstep(1.0, 0.85, u)
    : smoothstep(0.0, 0.25, (uFlu-0.12)*1.25-u*0.8)*(1.0-max(uFalta.x, max(uFalta.y, uFalta.z)))*smoothstep(0.0, 0.25, u)*smoothstep(1.0, 0.7, u);
  vF *= uLejos*smoothstep(1.0, 4.0, dot(a-uOjo, uBase[2])); an *= step(0.003, vF);   // donde no se ve, la cinta no ocupa
  gl_Position = proyectar(a+l*v*an);
}`;
export const FS_GAS = `in vec2 vU; in float vF; in vec3 vC; out vec4 o;
void main(){ if(vF < 0.003) discard; float x = vU.x*9.0-uT*0.28-uP*6.0, h = ruido(vec3(x, vU.y*3.2+3.0, 1.0))*0.6+ruido(vec3(x*1.7, vU.y*8.0, 7.0))*0.4, b = 1.0-vU.y*vU.y;
  o = vec4(vC*(0.75+0.5*h)*b*b*smoothstep(0.30, 0.85, h)*vF*0.42, 0.0); }`;

// Las mismas chispas, de cerca: una roca en el mismo sitio, con cara de día y cara de noche, que se pone al rojo junto al mundo
const VS_PIEDRA = VS_GENTE.slice(0, VS_GENTE.indexOf('void main(){')).replace('out vec2 vQ; out float vLen; out vec3 vCol;', 'layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; out vec3 vN, vO, vP, vV; out float vS; vec2 vQ; float vLen; vec3 vCol;') + `
void main(){
  uint id = uint(gl_InstanceID)*PASO+5u; vec3 h = h3(id*3u+1u), g = h3(id*5u+7919u), d = enEsfera(id*31u+77u), P = donde(id, h, g, d, uT);
  float m = h1(id*7u+1u), tam = (0.012+0.062*m*m*m)*step(float(id)/uN, uHay)*smoothstep(0.02, 0.35, vida)*(1.0-posada)*uLejos, r = length(P), a = uT*(0.4+0.9*g.x)+uP*30.0+h.y*TAU;
  vec3 e = enEsfera(id*3u), est = mix(vec3(0.65), vec3(1.3), g.yzx); vO = aPos*1.6+h*20.0; vN = girarEje(normalize(aNor/est), e, a); vP = P+girarEje(aPos*est, e, a)*tam; vV = -P/r;
  vS = smoothstep(3.1, R*1.05, r)*mix(1.0, 0.55, uCarril); gl_Position = tam < 0.002 ? vec4(2.0,2.0,2.0,1.0) : proyectar(vP);
}`;

let gente: Programa, gas: Programa, piedras: Programa, piedra: Malla;
export const preparar = (k: Pincel) => {
  gente = k.programa('origen-gente', VS_GENTE, FS_CHISPA);
  gas = k.programa('origen-gas', VS_GAS, FS_GAS);
  piedras = k.programa('origen-piedras', VS_PIEDRA, FS_ROCA_VIVA);
  piedra = k.icosfera(1, (d) => 0.8 + 0.25 * Math.sin(d[0] * 2.9 + 0.7) * Math.cos(d[1] * 2.5 + d[2] * 1.9));
};
export function dibujar(k: Pincel, c: Cuadro) {
  if (c.fin >= 1) return;
  const p = c.p, n = [1400, 3800, 6000][c.calidad]!;
  const d = {
    ...datos(c), uLejos: 1 - c.fin, uN: n, uGuia: 0, uLuces: LUCES.flatMap(({ en, nace }) => [...en, nace + 0.004]),
    uHay: 0.02 * tramo(0.05, 0.09, p) + tramo(0.145, 0.16, p),
    uFrente: 0.33 * clamp((p - 0.145) / 0.035) + 0.73 * clamp((p - 0.18) / 0.17),
    uCola: tramo(0.215, 0.33, p), uSeca: tramo(0.35, 0.41, p),
    uGira: clamp((p - 0.435) / 0.14), uCarril: tramo(0.53, 0.615, p), uFlu: clamp((p - 0.75) / 0.09),
  };
  if ((p > 0.145 && p < 0.48) || p > 0.76) k.cintas(gas, d, 72, p < 0.5 ? 1 : 3);
  if (p > 0.15) k.mallas(piedras, d, piedra, Math.floor(n / 13));
  k.sellos(gente, d, p < 0.145 ? n * 0.021 : n);
  if ((p > 0.01 && p < 0.44) || (p > 0.79 && p < 0.975)) k.sellos(gente, { ...d, uGuia: 1 }, LUCES.length + 80);
}
