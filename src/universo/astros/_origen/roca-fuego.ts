// La primera roca, lo que suelta: vapor de hielo a contraluz, el fuego de la caída y lo que levanta al llegar.
// Procedencia: escrito para este proyecto. Trayectorias balísticas y frente de choque de una reentrada: física de dominio público.
import type { Datos, Pincel, Programa } from '../../nucleo/pincel';
import { por, suma, type V3 } from '../../nucleo/mate';
import { GLSL, R, type Cuadro } from './comun';
import { FORMA, conForma, type Piedra } from './roca-forma';

const COLOR = `const vec3 ORO = vec3(1.0,0.56,0.15), CLARO = vec3(1.0,0.78,0.46), ROJO = vec3(0.80,0.12,0.02);
vec3 brasa(float T){ return mix(mix(ROJO*0.5, ORO, smoothstep(0.05, 0.55, T)), CLARO, smoothstep(0.55, 1.0, T))*T; }\n`;
// Trazo entre dos puntos, con el ancho en unidades del mundo y nunca menos de un píxel
const TRAZO = `out vec2 vQ; out float vLen; out vec3 vCol;
void trazo(vec3 a, vec3 b, float tam, vec3 col, float tope){ vec4 A = proyectar(a), B = proyectar(b); if(A.w < 0.12 || B.w < 0.12){ gl_Position = vec4(2,2,2,1); return; }
  float asp = uRes.x/uRes.y, px = 1.5/uRes.y, wq = tam/(A.w*uFov), w = clamp(wq, px, 0.012); vec2 pa = A.xy/A.w*vec2(asp,1), d = pa-B.xy/B.w*vec2(asp,1); float l = length(d), len = min(l, tope); vec2 dir = l > 1e-5 ? d/l : vec2(1,0), nr = vec2(-dir.y, dir.x), e = esquina();
  float s = mix(-w*2.4, len+w*2.4, e.x*0.5+0.5); vec2 q = pa-dir*(len-s)+nr*e.y*w*2.4; vQ = vec2(s, e.y*w*2.4)/w; vLen = len/w; vCol = col*min(wq/px, 1.0)/(1.0+0.03*vLen); gl_Position = vec4(q.x/asp, q.y, A.z/A.w, 1.0); }\n`;
const FS_TRAZO = `in vec2 vQ; in float vLen; in vec3 vCol; out vec4 o;
void main(){ float dx = vQ.x-clamp(vQ.x, 0.0, vLen); o = vec4(vCol*exp(-(dx*dx+vQ.y*vQ.y)*1.1)*mix(0.10, 1.0, clamp(vQ.x/max(vLen,1e-4), 0.0, 1.0)), 0.0); }`;

// --- Flotando: chorros finos de vapor que nacen en la piel iluminada, y cristales de hielo alrededor ---
const VS_CHORRO = FORMA + `uniform vec3 uCentro, uLuzDe; uniform mat3 uGiro; uniform float uTam, uFuerza; out vec3 vQ; out float vL, vS;
void main(){ uint id = uint(gl_InstanceID); float u = float(gl_VertexID>>1)/24.0, lado = float(gl_VertexID&1)*2.0-1.0; vec3 d = enEsfera(id*13u+5u), p = d; float t = 0.98; for(int i=0;i<18;i++){ float x = dist(d*t); if(x < 0.004) break; t -= x*0.8; }
  vec3 w = uGiro*d, z = h3(id*17u+3u); float sale = smoothstep(-0.05, 0.55, dot(w, uLuzDe))*(0.35+0.65*z.x); w = normalize(w+uLuzDe*0.25); float L = (0.7+1.5*z.y)*(0.5+0.5*sale);
  vec3 lat = (vec3(ruido(vec3(u*2.2-uT*0.05, z.z*9.0, 1.0)), ruido(vec3(u*2.2-uT*0.05, z.z*9.0, 5.0)), ruido(vec3(u*2.2-uT*0.05, z.z*9.0, 9.0)))-0.5)*0.55*u, C = uGiro*d*(t-0.03)+(w+lat)*u*L; vec3 P = uCentro+C*uTam;
  vec3 n = normalize(cross(w, P-uOjo)); float an = 0.012+(0.12+0.22*z.z*z.z)*u; vQ = vec3(u, lado*an, an); vS = z.x*40.0+float(id); vL = sale*uFuerza*0.05/(0.05+an); gl_Position = proyectar(P+n*lado*an*uTam*1.6); }`;
const FS_CHORRO = `in vec3 vQ; in float vL, vS; out vec4 o;
void main(){ float u = vQ.x, y = vQ.y/vQ.z*1.6, n = fbm(vec3(u*3.2-uT*0.16, y*(0.9+u*0.8)+vS, vS*0.37+uT*0.03), 4), hebra = smoothstep(0.30, 0.72, n+0.22*(1.0-u)); float a = exp(-y*y*2.6)*smoothstep(1.6, 1.0, abs(y))*pow(1.0-u, 1.5)*smoothstep(0.0, 0.03, u)*mix(1.0, hebra*1.5, smoothstep(0.02, 0.35, u));
  o = vec4(mix(vec3(1.0,0.86,0.70), vec3(0.58,0.78,1.0), smoothstep(0.0, 0.55, u))*a*vL*1.5, 0.0); }`;
const VS_CRISTAL = `uniform vec3 uCentro, uLuzDe; uniform float uTam, uFuerza, uSuelta; out vec2 vQ; out vec3 vCol;
void main(){ uint id = uint(gl_InstanceID)+1u; vec3 d = enEsfera(id*7u), z = h3(id*11u+2u); float r = 0.9+3.6*z.x*z.x; vec3 P = uCentro+(girarEje(d*r, normalize(vec3(0.2,1.0,0.3)), uT*0.02*(1.0+z.y)/r)+uLuzDe*0.15*r+vec3(0.0,0.05,0.0)*sin(uT*0.2+z.z*9.0))*uTam*(1.0+uSuelta*2.0); vec4 A = proyectar(P); if(A.w < 0.15){ gl_Position = vec4(2,2,2,1); return; }
  float m = pow(z.y, 9.0), foco = 0.0022*abs(1.0/A.w-1.0/length(uCentro-uOjo)), w = max((0.0020+0.006*m)*uTam/(A.w*uFov)*4.0, 1.3/uRes.y), W = w+foco*1.6; vec2 e = esquina(); vQ = e*2.2;
  vCol = mix(vec3(1.0,0.80,0.56), vec3(0.72,0.86,1.0), z.z)*(0.30+1.5*m)*uFuerza*(0.55+0.45*sin(uT*(0.4+z.x)+z.y*40.0))*cuad(w/W)*smoothstep(0.15, 0.4, A.w); gl_Position = A+vec4(e*2.2*W*vec2(uRes.y/uRes.x,1)*A.w, 0, 0); }`;
const FS_CRISTAL = `in vec2 vQ; in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol*exp(-dot(vQ,vQ)*1.2), 0.0); }`;

// --- Cayendo ---
/** El camino, igual que en `roca.ts`: Bézier de tres puntos recorrida como cae algo de verdad. */
const CAMINO = GLSL + COLOR + `uniform vec3 uA, uC, uB; uniform float uS, uTam, uArde; float cae(float s){ return pow(clamp(s, 0.0, 1.0), CAE); }
vec3 curva(float f){ return uA*(1.0-f)*(1.0-f)+uC*2.0*f*(1.0-f)+uB*f*f; }\n`;
const VS_COLA = CAMINO + `uniform vec3 uCentro; out vec3 vQ; out float vD, vAn;
void main(){ float u = float(gl_VertexID>>1)/48.0, lado = float(gl_VertexID&1)*2.0-1.0, f1 = cae(uS), L = 0.55*uArde*f1, f = max(f1-L*u, 0.0); vec3 P = curva(f), tg = curva(f+0.01)-curva(f-0.01), n = cross(tg, P-uOjo); float l = length(n); n = l > 1e-6 ? n/l : uBase[0];
  float z = max(dot(P-uOjo, uBase[2]), 0.05), an = max(uTam*mix(1.25, 0.55, u), 2.5/uRes.y*z*uFov*2.0); vQ = vec3(u, lado*an, an); vD = f; vAn = smoothstep(1.0, 4.2, z)*smoothstep(0.6, 3.4, length(P-uCentro)/uTam)*smoothstep(0.01, 0.07, L)*min(uTam*1.25/an, 1.0); gl_Position = proyectar(P+n*lado*an*2.0); }`;
const FS_COLA = COLOR + `uniform float uArde, uS; in vec3 vQ; in float vD, vAn; out vec4 o;
void main(){ float u = vQ.x, y = vQ.y/vQ.z*2.0, n = ruido(vec3(vD*34.0+uT*0.4, y*2.2, 3.0))*0.6+ruido(vec3(vD*90.0+uT*0.7, y*5.0, 8.0))*0.4, bo = abs(y+(n-0.5)*0.9*u); float nuc = exp(-bo*bo*mix(9.0, 14.0, u)), halo = exp(-bo*bo*1.9)*smoothstep(2.0, 1.4, abs(y));
  float v = pow(1.0-u, 1.7)*(0.55+0.9*n); o = vec4((mix(CLARO, ORO, smoothstep(0.0, 0.35, u))*nuc*2.6+mix(ORO, ROJO, smoothstep(0.1, 0.9, u))*halo*0.50)*v*uArde*vAn, 0.0); }`;
// Plasma: frente de choque pegado a la cara que cae y llamas que lo envuelven, por dentro de verdad (se recorre el volumen)
const FS_FUEGO = CAMINO + FORMA + `uniform vec3 uCentro, uRumbo; uniform mat3 uGiro; uniform float uConPiedra; out vec4 o;
void main(){ vec3 rd = rayo(gl_FragCoord.xy), ro = (uOjo-uCentro)/uTam; vec2 h = cortaEsfera(ro, rd, -uRumbo*1.5, 2.7); if(h.y < 0.0) discard;
  float rv = dot(rd,uRumbo), rr = dot(ro,uRumbo), pasa = (dot(rd,ro)-rv*rr)/min(rv*rv-1.0, -1e-4), media = 1.55/max(sqrt(max(1.0-rv*rv, 0.0)), 0.04), t = max(max(h.x, pasa-media), 0.0), fin = min(h.y, pasa+media);      // solo el tramo del rayo que pasa cerca del eje vec2 m = cortaEsfera(uOjo, rd, vec3(0), R); if(m.x > 0.0) fin = min(fin, m.x/uTam);
  int N0 = uCalidad == 0 ? 12 : uCalidad == 1 ? 22 : 34; float dt = (fin-t)/float(N0); if(dt <= 0.0) discard; t += dt*h1(uint(gl_FragCoord.x)+uint(gl_FragCoord.y)*4099u); vec3 u = normalize(cross(uRumbo, vec3(0.1,1.0,0.2))), v = cross(uRumbo,u), ac = vec3(0);
  for(int i=0;i<34;i++){ if(i >= N0) break; vec3 q = ro+rd*t; if(dot(q,q) < 1.0 && dist(q*uGiro) < 0.0) break;
    float x = dot(q,uRumbo), y = dot(q,u), z = dot(q,v), r = sqrt(y*y+z*z), fre = 0.90-0.50*r*r, d = x-fre, an = 0.80+0.10*max(-x, 0.0);
    float gro = 0.060+0.09*r, gr2 = max(gro, dt*0.75), cho = exp(-cuad(d/gr2))*gro/gr2*max(exp(-r*r*2.0)-0.03, 0.0);
    float n = 0.0, lla = 0.0; if(uArde > 0.35 && x > -3.9 && d < 0.10 && r < an+0.9){ n = fbm(vec3(y*1.9, z*1.9, x*0.62+uT*1.1+uS*14.0), uCalidad == 0 ? 2 : 4); lla = smoothstep(an, an*0.25, r+(n-0.47)*1.9)*smoothstep(0.10, -0.12, d)*exp(min(x, 0.6)*0.42)*smoothstep(-3.9, -1.6, x)*smoothstep(0.35, 1.0, uArde); }
    float T = clamp(0.40+0.65*exp(-r*1.3)+0.22*x+(n-0.45), 0.0, 1.0); ac += (mix(ORO, CLARO, exp(-r*r*3.0))*cho*1.5+brasa(T)*lla*1.15*smoothstep(0.28, 0.65, n+0.12))*dt; t += dt; }
  o = vec4(ac*uArde*mix(vec3(0.75,0.30,0.18), vec3(1.0), smoothstep(0.30, 0.85, uArde)), 0.0); }`; // primero al rojo, luego oro
// Lo que se le desprende: brasas y algún trozo, que se quedan atrás
const VS_BRASA = CAMINO + TRAZO + `void main(){ uint id = uint(gl_InstanceID)+1u; vec3 h = h3(id*7u), g = h3(id*13u+4u); float na = mix(0.42, 1.0, sqrt(h.x)), ed = uS-na, vi = ed/(0.05+0.16*h.y*h.y); if(ed <= 0.0 || vi >= 1.0){ gl_Position = vec4(2,2,2,1); return; }
  float m = pow(g.x, 8.0); vec3 l = enEsfera(id*19u); float ab = 0.45+9.0*ed*(0.4+g.y); vec3 P = curva(cae(na+ed*mix(0.30, 0.86, m)))+l*uTam*ab, Q = curva(cae(na+(ed-0.022)*mix(0.30, 0.86, m)))+l*uTam*(ab-0.10);
  float T = (1.0-vi)*(0.55+0.45*g.z); trazo(P, Q, 0.006+0.022*m, brasa(T)*(1.6+2.2*m)*smoothstep(1.0, 3.0, length(P-uOjo)), 0.09); }`;

// --- Llegada. Todo cuelga del punto del golpe, que gira con el mundo ---
const SUELO = GLSL + COLOR + `uniform vec3 uAqui, uT1, uT2, uTiro; uniform float uK;\n`; // uTiro: hacia dónde lanza un golpe que llega de lado
const VS_CORONA = SUELO + TRAZO + `vec3 vuela(float a, float al, float al2, float u){ float s = al*u; return (uAqui*cos(s)+(uT1*cos(a)+uT2*sin(a))*sin(s))*(R+4.0*al2*u*(1.0-u)); }
void main(){ uint id = uint(gl_InstanceID)+1u; vec3 h = h3(id*7u), g = h3(id*13u+9u); float haz = floor(h.x*23.0), a = (haz+(h.y-0.5)*mix(0.35, 1.8, g.x))/23.0*TAU, z = h1(uint(haz)*31u+7u); float f = (0.35+0.65*z)*(0.30+0.70*g.y), dura = 0.34+0.52*f, u = (uK-0.07*g.z*g.x)/dura; if(u <= 0.0 || u >= 1.0){ gl_Position = vec4(2,2,2,1); return; }
  float ti = dot(uT1*cos(a)+uT2*sin(a), uTiro); f *= 1.0+0.45*ti; float al = 0.10+0.42*f, su = 0.20+0.60*f*(0.6+0.7*g.z); vec3 P = vuela(a, al, su, u), Q = vuela(a, al, su, max(u-0.055, 0.0)); float m = pow(g.x, 9.0), T = clamp(exp(-uK*2.7)*(0.72+0.5*h.z), 0.0, 1.0); trazo(P, Q, 0.007+0.022*m, brasa(T)*1.8*smoothstep(1.0, 0.85, u), 0.10); }`;
// La cortina: una lámina de material que se abre como la corona de una gota
const VS_CORTINA = SUELO + `out vec2 vQ; void main(){ float a = float(gl_VertexID>>1)/96.0*TAU, v = float(gl_VertexID&1), u = uK/0.62, de = ruido(vec3(cos(a),sin(a),2.0)*3.1), al = 0.085+0.20*u+v*(0.05+0.13*u), su = v*(0.34+0.34*de)*4.0*u*(1.0-u)*0.72; vQ = vec2(a, v);
  gl_Position = u >= 1.0 ? vec4(2,2,2,1) : proyectar((uAqui*cos(al)+(uT1*cos(a)+uT2*sin(a))*sin(al))*(R*0.998+su)); }`;
const FS_CORTINA = SUELO + `in vec2 vQ; out vec4 o; void main(){ float a = vQ.x, v = vQ.y, u = uK/0.62, n = ruido(vec3(cos(a)*7.0, sin(a)*7.0, v*1.1-uK*3.0)), f = ruido(vec3(cos(a)*21.0, sin(a)*21.0, v*2.3-uK*6.0)), d = smoothstep(0.30, 0.80, n*0.6+f*0.55-v*0.18); float T = exp(-uK*3.4)*(1.05-0.55*v); o = vec4(brasa(clamp(T, 0.0, 1.0))*d*(1.0-v)*(1.0-u)*0.95, 0.0); }`;
const VS_ONDA = SUELO + `out float vY, vN; void main(){ float a = float(gl_VertexID>>1)/128.0*TAU, l = float(gl_VertexID&1)*2.0-1.0, al = 0.10+0.95*(1.0-exp(-uK*2.4)); vY = l; vec3 d = uT1*cos(a)+uT2*sin(a); al += l*(0.05+0.09*uK)+0.10*uK*(ruido(d*3.0)-0.5)+0.03*(ruido(d*11.0)-0.5); vN = smoothstep(0.25, 0.80, ruido(d*2.3+3.0)*0.7+ruido(d*9.0)*0.4); gl_Position = proyectar((uAqui*cos(al)+d*sin(al))*R*1.004); }`;
const FS_ONDA = SUELO + `in float vY, vN; out vec4 o; void main(){ float d = vY > 0.5 ? exp(-cuad((vY-0.5)*5.0)) : exp((vY-0.5)*2.4)*(1.0-cuad(min(vY, 0.0))); o = vec4(brasa(0.60*exp(-uK*2.0))*vec3(1.0,0.62,0.45)*d*vN*0.60*cuad(1.0-uK)*smoothstep(0.0, 0.05, uK), 0.0); }`;
const VS_BRILLO = GLSL + `uniform vec3 uPos; uniform float uAncho; out vec2 vQ; void main(){ vec2 e = esquina(); vQ = e; vec4 A = proyectar(uPos+(uBase[0]*e.x+uBase[1]*e.y)*uAncho); A.z = proyectar(uPos-uBase[2]*0.12).z*A.w/proyectar(uPos-uBase[2]*0.12).w; gl_Position = A; }`;
const FS_BRILLO = COLOR + `uniform float uFuerza; in vec2 vQ; out vec4 o; void main(){ float d = length(vQ), b = smoothstep(1.0, 0.3, d); o = vec4((CLARO*2.4*exp(-d*d*90.0)+ORO*0.60*exp(-d*7.0)+vec3(1.0,0.30,0.06)*0.10*exp(-d*3.0))*b*uFuerza, 0.0); }`;
// El penacho: el agua que traía, hecha vapor. Volumen con luz: el faro lo recorta y el cráter lo enciende por debajo
const FS_PENACHO = SUELO + `uniform vec3 uMedio; uniform float uRad, uAlto, uSe; out vec4 o; int oct;
float masa(vec3 q){ float h = dot(q,uAqui)+dot(q,q)/(2.0*R); vec3 l = q-uAqui*h; l -= uTiro*0.75*h*h/uAlto; float r = length(l), y = h/uAlto; if(y < -0.05 || y > 1.35) return 0.0;      // el chorro se tumba hacia donde iba la roca
  vec3 w = q*(5.6/(0.40+uAlto))+uAqui*(-uK*3.4)+3.7; w += (ruido4(w*0.45+4.0).xyz-0.5)*(2.4+1.6*uK); float n = fbm(w, oct);
  float pie = r/(uAlto*(0.15+0.40*y*sqrt(max(y, 0.0)))*(1.0+0.7*uK*y)), falda = length(vec2((r-uAlto*0.34)*1.3, h*1.6))/(uAlto*0.15);
  return max(smoothstep(0.0, 0.85, 1.05-pie*0.80+(n-0.45)*3.1-0.30*uK)*smoothstep(1.25, 0.25, y+(n-0.5)*1.5)*(0.30+0.70*smoothstep(0.0, 0.35, y)), smoothstep(0.1, 0.9, 1.0-falda+(n-0.47)*2.4)*0.4*exp(-uK*2.0))*smoothstep(0.0, 0.03, h+0.02); }
void main(){ vec3 rd = rayo(gl_FragCoord.xy); vec2 h = cortaEsfera(uOjo, rd, uMedio, uRad); if(h.y < 0.0) discard; oct = uCalidad == 0 ? 3 : 4; vec2 m = cortaEsfera(uOjo, rd, vec3(0), R); float t = max(h.x, 0.0), fin = m.x > 0.0 ? min(h.y, m.x) : h.y; float me = dot(uMedio-uOjo, rd); t = max(t, me-0.62*uAlto); fin = min(fin, me+0.62*uAlto);
  int N0 = uCalidad == 0 ? 12 : uCalidad == 1 ? 22 : 34; float dt = (fin-t)/float(N0); if(dt <= 0.0) discard;
  t += dt*h1(uint(gl_FragCoord.x)+uint(gl_FragCoord.y)*4099u); vec3 L = normalize(FARO+uAqui*0.25), ac = vec3(0); float tr = 1.0;
  for(int i=0;i<34;i++){ if(i >= N0 || tr < 0.03) break; vec3 q = uOjo+rd*t-uAqui*R; float d = masa(q); if(d > 0.01){ float s = masa(q+L*uAlto*0.16), a = 1.0-exp(-d*uSe*dt*4.6/uAlto), y = dot(q,uAqui)/uAlto;
      vec3 c = vec3(0.98,0.86,0.76)*0.95*exp(-s*2.0)+vec3(0.16,0.33,0.62)*(0.22+0.30*y)+vec3(1.0,0.42,0.10)*3.0*exp(-y*4.0)*exp(-uK*2.6); ac += c*a*tr; tr *= 1.0-a; } t += dt; }
  o = vec4(ac, 1.0-tr); }`;
// Agua en el fondo del cráter: un momento de espejo antes de perderse
const VS_AGUA = SUELO + `uniform float uAncho; out vec2 vQ; out vec3 vP; void main(){ vec2 e = esquina(); vQ = e; vP = (uAqui+(uT1*e.x+uT2*e.y)*uAncho)*R*1.004; gl_Position = proyectar(vP); }`;
const FS_AGUA = SUELO + `uniform float uFuerza; in vec2 vQ; in vec3 vP; out vec4 o; void main(){ float d = length(vQ), b = smoothstep(0.78, 0.55, d+(fbm(vec3(vQ*2.2, 5.0), 3)-0.45)*0.7); vec3 r = ruido4(vec3(vQ*5.0, uT*0.35)).xyz-0.5+0.5*(ruido4(vec3(vQ*13.0, uT*0.5)).xyz-0.5), n = normalize(vP+0.42*r*R), V = normalize(uOjo-vP), H = normalize(uAqui+0.06*FARO); float s = max(dot(n,H), 0.0), f = pow(1.0-max(dot(n,V), 0.0), 3.0);
  o = vec4((vec3(0.06,0.20,0.38)*(0.25+1.2*f)+vec3(0.72,0.88,1.0)*(pow(s, 700.0)*2.4+pow(s, 60.0)*0.16))*b*uFuerza, 0.0); }`;

let chorro: Programa, cristal: Programa, cola: Programa, fuego: Programa, brasa: Programa, corona: Programa, cortina: Programa, onda: Programa, brillo: Programa, penacho: Programa, agua: Programa;
/** Cómo acelera la caída: la potencia del avance. */
export const CAE = 3;
export function prepararFuego(k: Pincel) {
  const con = (s: string) => s.replace(/\bCAE\b/g, CAE.toFixed(1));
  chorro = k.programa('origen-piedra-chorro', VS_CHORRO, FS_CHORRO);
  cristal = k.programa('origen-piedra-cristal', VS_CRISTAL, FS_CRISTAL);
  cola = k.programa('origen-piedra-cola', con(VS_COLA), FS_COLA);
  fuego = k.programa('origen-piedra-fuego', null, con(FS_FUEGO));
  brasa = k.programa('origen-piedra-brasa', con(VS_BRASA), FS_TRAZO);
  corona = k.programa('origen-piedra-corona', VS_CORONA, FS_TRAZO);
  cortina = k.programa('origen-piedra-cortina', VS_CORTINA, FS_CORTINA);
  onda = k.programa('origen-piedra-onda', VS_ONDA, FS_ONDA);
  brillo = k.programa('origen-piedra-brillo', VS_BRILLO, FS_BRILLO);
  penacho = k.programa('origen-piedra-penacho', null, FS_PENACHO);
  agua = k.programa('origen-piedra-agua', VS_AGUA, FS_AGUA);
}

/** Vapor de hielo y cristales mientras flota. */
export function dibujarVapor(k: Pincel, c: Cuadro, x: Piedra, fuerza: number) {
  if (fuerza <= 0) return;
  if (conForma(k, chorro)) k.cintas(chorro, { ...x, uFuerza: fuerza }, 24, c.calidad === 0 ? 10 : 22);
  k.sellos(cristal, { ...x, uFuerza: fuerza, uSuelta: 1 - fuerza }, c.calidad === 0 ? 50 : 130);
}
/** El fuego de la caída. `camino`: uA, uC, uB y uS. */
export function dibujarFuego(k: Pincel, c: Cuadro, x: Piedra, camino: Datos) {
  const d = { ...x, ...camino };
  k.cintas(cola, d, 48);
  k.sellos(brasa, d, [90, 240, 420][c.calidad]!);
  if (conForma(k, fuego)) k.cuerpo(fuego, d, 2.7 * x.uTam, suma(x.uCentro, por(x.uRumbo, -1.5 * x.uTam)), 'libre');
}
export function dibujarDestello(k: Pincel, pos: V3, ancho: number, fuerza: number) {
  if (fuerza > 0.005) k.sellos(brillo, { uPos: pos, uAncho: ancho, uFuerza: fuerza }, 1);
}
/** Lo que levanta. `kk` va de 0 (golpe) a 1 (todo ha vuelto al suelo). */
export function dibujarGolpe(k: Pincel, c: Cuadro, kk: number, aqui: V3, t1: V3, t2: V3, tiro: V3) {
  const d = { uAqui: aqui, uT1: t1, uT2: t2, uTiro: tiro, uK: kk };
  const mojado = Math.min(1, Math.max(0, (kk - 0.18) / 0.2)) * Math.min(1, (1 - kk) / 0.3);
  if (mojado > 0) k.sellos(agua, { ...d, uAncho: 0.17, uFuerza: mojado }, 1);
  k.cintas(onda, d, 128);
  k.cintas(cortina, d, 96);
  k.sellos(corona, d, [220, 700, 1200][c.calidad]!);
  const alto = 0.12 + 1.35 * (1 - Math.exp(-kk * 2.1)), se = Math.min(1, kk / 0.2) * (1 - kk) ** 0.9, medio = suma(por(aqui, R + alto * 0.52), por(tiro, alto * 0.32));
  k.cuerpo(penacho, { ...d, uMedio: medio, uRad: alto, uAlto: alto, uSe: se }, alto, medio, 'libre');
}
