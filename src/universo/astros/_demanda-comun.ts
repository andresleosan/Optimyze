// La empresa como sistema de anillos y la demanda como lluvia dorada. Lo comparten `demanda` (se rompe) y `regreso` (fluye).
// Todo es función cerrada del avance: la rotura depende de un tiempo de película que sube y luego baja, así el retroceso
// recorre las mismas trayectorias. Los segundos solo mueven el caudal, el temblor y la deriva.
import { clamp, smooth } from '../nucleo/tiempo';
import type { Malla, Pincel, Programa } from '../nucleo/pincel';
import type { V3 } from '../nucleo/mate';

export const tramo = (a: number, b: number, x: number) => smooth(clamp((x - a) / (b - a)));

/** Qué está pasando, ya resuelto a partir de p. Todo de 0 a 1 salvo que se diga. */
export interface Situacion {
  anillos: number;
  caos: number; // anillos torcidos y cruzados
  tau: number; // tiempo de la rotura: 0 entero, 1 suspendido
  atasco: number; // consultas paradas en el paso
  caudales: readonly { sentido: 1 | -1; cantidad: number; orden: number }[]; // lluvia; orden 1 = recorre su carril y sale
  pelicula: number; // tiempo de película, arrastra la lluvia con el scroll
  cura: number; // el retroceso cambia la brasa por luz fría
  guia: number; // órbitas de referencia e hilos de vuelta
  rutas: number; // cuánto se han dibujado los carriles verdes (0..1)
  caudalRutas: number; // luz que corre por ellos
  solo: number; // recorrido 0..3 de la consulta protagonista; <0 no está
  nucleo: number; // vida del núcleo
  fogonazo: number;
  fuente: number;
}

// --- GLSL común: dónde está cada anillo y por dónde va cada consulta -------------------------------------------------
const COMUN = `
uniform vec3 uFuente; uniform float uOrden, uN, uCaos, uTau, uCura, uNucleo, uPeli;
const vec3 ORO = vec3(1.0,0.56,0.15), VERDE = vec3(0.11,0.77,0.62), LILA = vec3(0.40,0.39,1.0), BRASA = vec3(1.0,0.10,0.04), MARFIL = vec3(0.90,0.84,0.74);
const float ENTRA = 2.95, VUELTA = 7.85;                                      // ángulo de entrada y arco que se recorre antes de salir
float radioDe(float k){ return mix(2.6, 6.6, k/max(uN-1.0, 1.0)); }
vec3 inclinar(float k, vec3 q, float caos){
  vec3 f = h3(uint(k)*31u+5u)-0.5;
  q.yz = rot(0.30+0.05*sin(k*2.1)+caos*f.x*1.15)*q.yz;
  q.xy = rot(0.17+0.05*cos(k*2.7)+caos*f.y*1.05)*q.xy;
  return q;
}
vec3 anillo(float k, float a, float caos){
  vec3 f = h3(uint(k)*17u+3u)*TAU; float r = radioDe(k);
  float w = r*(1.0+caos*(0.15*sin(2.0*a+f.x)+0.08*sin(3.0*a+f.y)+0.03*sin(7.0*a+f.z)));
  float y = caos*r*(0.13*sin(2.0*a+f.z)+0.06*sin(5.0*a+f.x));
  y += caos*0.035*sin(uT*5.0+a*3.0+f.y);                                      // tiembla antes de ceder
  return inclinar(k, vec3(w*cos(a), y, w*sin(a)), caos);
}
vec3 paso(){ return vec3(-6.3,-1.2,1.0); }                                        // donde chocan
float frente(){ return 34.0*(1.0-exp(-3.4*uTau)); }                                // radio de la onda, que sale del paso
vec3 herm(vec3 a, vec3 ta, vec3 b, vec3 tb, float s){ float s2 = s*s, s3 = s2*s;
  return (2.0*s3-3.0*s2+1.0)*a + (s3-2.0*s2+s)*ta + (3.0*s2-2.0*s3)*b + (s3-s2)*tb; }
// Recorrido de una consulta por el carril k: 0..1 vuela desde la fuente, 1..2 da la vuelta, 2..3 sale por la derecha.
// o: desvío propio de cada consulta. Sin carriles (uOrden 0) cada una se incorpora donde le toca; con ellos, todas por su entrada.
vec3 ruta(float k, float s, vec2 o){
  float ae = ENTRA+o.x*1.15*(1.0-uOrden)*(1.0-uCaos);
  if(s < 1.0){
    vec3 e = anillo(k, ae, uCaos), te = inclinar(k, vec3(sin(ae),0.0,-cos(ae)), uCaos)*24.0;
    vec3 p = herm(uFuente, vec3(6.0,1.0,16.0), e, te, s);
    float ab = sin(PI*max(s, 0.0)); ab *= mix(ab, 1.0, 0.4)*(1.0-0.45*uCaos);  // de la fuente se abren en abanico y la gravedad los recoge
    p += (vec3(o.x*7.5, o.y*5.0, o.y*4.0-o.x*3.0)+vec3(-1.0,1.8,0.0))*ab + vec3(o*0.10, 0.0);
    p += (paso()-e)*uCaos*0.9*smoothstep(0.60, 0.95, s);                       // con el desorden, todos por el mismo paso
    return p;
  }
  float a = mix(ae, ENTRA-VUELTA, min(s, 2.0)-1.0);
  vec3 p = anillo(k, a, uCaos), radial = normalize(p);
  p += (radial*o.x+vec3(0.0,o.y,0.0))*0.12;
  if(s > 2.0){
    vec3 t = inclinar(k, vec3(sin(a),0.0,-cos(a)), uCaos), fin = vec3(34.0, 3.5-1.3*(k-0.5*uN), -16.0+3.5*k);
    p = herm(p, t*22.0, fin, vec3(26.0,2.0,-18.0), s-2.0);
  }
  return p;
}
// Rotura: dónde está a los \`tau\` algo que estaba en c. La grieta nace en el paso y corre por el sistema.
vec3 vuelo(vec3 c, uint n, float tau, float alcance){
  float q = max(tau-0.11*length(c-paso())/13.0, 0.0); if(q <= 0.0) return c;
  float g = 1.0-exp(-5.0*q)+0.05*q;
  vec3 azar = enEsfera(n+77u), d = normalize(c*vec3(0.17,0.22,0.17)+azar*0.75);
  vec3 x = c+d*alcance*g; float w = 0.55*g/(1.0+0.02*dot(x,x)); x.xz = rot(-w)*x.xz;
  return x + 0.05*sin(uT*0.35+azar.yzx*9.0)*min(q*4.0, 1.0);                  // suspendido, apenas deriva
}
`;
// Tira orientada a cámara en espacio de vista: a = punto, d = dirección de la cinta. Nunca baja de \`minPx\`; devuelve cuánto se ha ensanchado.
const TIRA = `
vec4 orillar(vec3 a, vec3 d, float lado, float ancho, float minPx, out float luz){
  float real = max(ancho, minPx/pxPorUnidad(a)); luz = min(ancho/real, 1.0);
  return proyectar(a+normalize(cross(d, a-uOjo)+1e-6)*lado*real);
}
float cerca(vec3 a){ return smoothstep(0.4, 2.6, dot(a-uOjo, uBase[2])); }
`;

// --- la fuente: el faro dorado que no se apaga nunca -----------------------------------------------------------------
const VS_FUENTE = COMUN + `
out vec2 vQ;
void main(){ vQ = esquina(); float r = max(13.0, 110.0/pxPorUnidad(uFuente));
  gl_Position = proyectar(uFuente+(uBase[0]*vQ.x+uBase[1]*vQ.y)*r); }`;
const FS_FUENTE = COMUN + `
uniform float uLuzFuente; in vec2 vQ; out vec4 o;
void main(){
  float r = length(vQ), borde = smoothstep(1.0, 0.25, r); if(r > 1.0) discard;
  float late = 1.0+0.07*sin(uT*1.9); vec2 u = vQ/max(r, 1e-4);
  float rayos = ruido(vec3(u*3.5, uT*0.06))*ruido(vec3(u*9.0+7.0, 3.0-uT*0.05));
  vec2 a = abs(vQ);
  float cruz = exp(-a.y*190.0)*exp(-a.x*5.5)+exp(-a.x*190.0)*exp(-a.y*7.0);
  vec2 dg = abs(rot(0.785)*vQ); cruz += 0.35*(exp(-dg.y*230.0)*exp(-dg.x*13.0)+exp(-dg.x*230.0)*exp(-dg.y*13.0));
  vec3 c = vec3(1.0,0.86,0.62)*7.0*exp(-r*r*1500.0);
  c += mix(ORO, vec3(1.0,0.78,0.45), exp(-r*14.0))*(0.030/(r*r*22.0+0.02)*0.55*late + 1.3*cruz*late + rayos*0.9*exp(-r*5.0));
  c += vec3(1.0,0.36,0.10)*0.10*exp(-r*3.2);
  o = vec4(c*borde*uLuzFuente, 0.0);
}`;

// --- la lluvia: cabeza brillante y estela curva que sigue la trayectoria ---------------------------------------------
const LLUVIA = COMUN + TIRA + `
uniform float uCantidad, uTotal, uFlujo, uSentido, uSolo;
out vec3 vCol; out vec2 vQ; out float vPunta;
struct Consulta { float k, s, vis, largo, fuera; vec2 o; uint n; float tam; };
Consulta consulta(){
  Consulta q; q.n = uint(gl_InstanceID)*19u+41u; vec3 h = h3(q.n), g = h3(q.n+7u);
  q.k = floor(h.x*uN*0.9999); q.o = enEsfera(q.n+3u).xy*(0.35+0.65*g.x); q.tam = 0.6+0.9*g.y*g.y;
  if(uSolo >= 0.0){ q.k = floor(uN*0.5); q.s = uSolo; q.o = vec2(-0.45,0.55); q.vis = smoothstep(0.05, 0.35, uSolo)*smoothstep(3.0, 2.75, uSolo); q.largo = 0.40; q.fuera = 0.0; q.tam = 3.1; return q; }
  float ritmo = uOrden > 0.5 ? 0.5 : 1.0+0.25*floor(h.z*4.0),                  // con orden todas llevan el mismo paso y ninguna alcanza a otra
    f = fract(h.y+uSentido*uFlujo*ritmo+uPeli*(uSentido > 0.0 ? 4.0 : 1.2)*ritmo);
  float fin = mix(1.0+0.75*g.z*(1.0-0.8*uCaos), 3.0, uOrden);
  q.s = f*fin; q.fuera = step(g.z, 0.55*uCaos)*(1.0-uOrden);
  q.vis = smoothstep(0.0, 0.03, uCantidad-float(gl_InstanceID)/uTotal*0.97)*smoothstep(0.0, 0.10, q.s)*smoothstep(fin, fin-0.22, q.s);
  if(uTau > 0.25 && q.s > 0.7) q.vis = 0.0;                                   // ya se la ha llevado la onda
  q.largo = (uOrden > 0.5 ? 0.13 : 0.05+0.065*ritmo)*(q.s < 1.0 ? 1.0 : 0.75);
  return q;
}
vec3 donde(Consulta q, float s){
  s = max(s, 0.0);
  vec3 p = ruta(q.k, s, q.o);
  if(q.fuera > 0.5 && s > 0.93){ float e = s-0.93; vec3 v = ruta(q.k, 0.93, q.o); p = v+(v-ruta(q.k, 0.90, q.o))*33.0*e*vec3(0.6,1.0,0.8)+vec3(-9.0*e*e,-14.0*e*e,0.0)*(q.o.x+1.2); }
  return p;
}
vec3 tinte(Consulta q, float s){
  vec3 c = mix(ORO, VERDE, uOrden*smoothstep(1.30, 1.95, s));
  c = mix(c, mix(c, MARFIL, 0.6), (1.0-uOrden)*smoothstep(1.0, 1.5, s));
  c *= uFoco < 0.0 ? 1.0 : mix(1.0, abs(q.k-uFoco) < 0.5 ? 1.7 : 0.22, uFocoK);     // carril señalado
  return mix(c, BRASA, q.fuera*smoothstep(0.95, 1.2, s)*0.85);
}
float barrida(vec3 p){ float R = frente(); return uTau <= 0.0 ? 1.0 : smoothstep(R-3.0, R+4.0, length(p-paso())); } // la onda se lleva la lluvia por delante
`;
const VS_ESTELA = LLUVIA + `
uniform float uTramos;
void main(){
  Consulta q = consulta(); float x = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0;
  if(q.vis <= 0.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  float s = q.s-(1.0-x)*q.largo; vec3 a = donde(q, s), b = donde(q, s+0.004); float luz;
  gl_Position = orillar(a, b-a, lado, 0.075*q.tam*(0.25+0.75*x), 0.9, luz);
  vQ = vec2(lado, x); vPunta = 0.0;
  vCol = tinte(q, s)*vec3(1.0,0.86,0.70)*q.vis*luz*cerca(a)*barrida(a)*x*x*(uSolo >= 0.0 ? 3.2 : (1.5-0.5*uOrden)/(1.0+0.9*uCantidad));
}`;
const VS_CABEZA = LLUVIA + `
void main(){
  Consulta q = consulta(); vQ = esquina(); vPunta = 1.0;
  if(q.vis <= 0.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vec3 a = donde(q, q.s); float real = 0.26*q.tam, r = max(real, 2.0/pxPorUnidad(a));
  r = min(r, 26.0/pxPorUnidad(a)*(uSolo >= 0.0 ? 3.0 : 1.0));
  gl_Position = proyectar(a+(uBase[0]*vQ.x+uBase[1]*vQ.y)*r);
  vCol = tinte(q, q.s)*q.vis*min(real/r, 1.0)*cerca(a)*barrida(a)*(uSolo >= 0.0 ? 2.8 : (1.4-0.4*uOrden)/(1.0+0.6*uCantidad));
}`;
const FS_LUZ = `
in vec3 vCol; in vec2 vQ; in float vPunta; out vec4 o;
void main(){
  if(vPunta > 0.5){ float d = dot(vQ, vQ); if(d > 1.0) discard; float m = (1.0-d)*(1.0-d); o = vec4(vCol*(3.4*exp(-d*12.0)+0.22*exp(-d*2.2))*m + vec3(1.0,0.92,0.8)*luma(vCol)*2.0*exp(-d*35.0), 0.0); }
  else { float d = vQ.x*vQ.x; o = vec4(vCol*exp(-d*3.5)*(1.0-d), 0.0); }
}`;

// --- las consultas atascadas; al romperse todo, son las ascuas -------------------------------------------------------
const VS_ASCUAS = COMUN + TIRA + `
uniform float uAtasco, uTotal; out vec3 vCol; out vec2 vQ; out float vLen;
void main(){
  uint n = uint(gl_InstanceID)*13u+7u; vec3 h = h3(n), g = h3(n+5u), j = enEsfera(n+9u);
  float vis = smoothstep(0.0, 0.05, uAtasco-float(gl_InstanceID)/uTotal*0.95); if(vis <= 0.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  float s = g.x < 0.30 ? 1.0-0.42*pow(g.y, 1.7)*uAtasco : 1.0+1.0*pow(g.y, 1.5)*(0.25+0.75*uAtasco);
  vec3 c = ruta(floor(h.x*uN*0.9999), s+uPeli*0.12, j.xz*(0.5+1.2*uAtasco)*(s < 1.0 ? 0.35 : 1.0));
  c += j*uCaos*(0.10+0.75*g.z*g.z)+0.03*uAtasco*sin(uT*(3.0+3.0*h.z)+j*20.0);
  float alc = 3.0+26.0*h.z*h.z, tau = uTau, g4 = g.z*g.z*g.z*g.z;
  vec3 a = vuelo(c, n, tau, alc), b = vuelo(c, n, max(tau-0.055, 0.0), alc);
  vec3 va = (a-uOjo)*uBase, vb = (b-uOjo)*uBase; float z = va.z; va.z = max(va.z, 0.3); vb.z = max(vb.z, 0.3);
  vec2 pa = va.xy/va.z/uFov, pb = vb.xy/vb.z/uFov, d = pa-pb; float len = min(length(d), 0.55);
  vec2 dir = len > 1e-4 ? normalize(d) : vec2(1.0,0.0), nr = vec2(-dir.y, dir.x);
  float px = 2.0/uRes.y, real = 0.050*(0.5+g.z+1.2*g4)/(va.z*uFov), w = clamp(real, px*0.9, px*7.0);
  vec2 e = esquina()*0.5+0.5; vQ = vec2(mix(-w, len+w, e.x), mix(-w, w, e.y))/w; vLen = len/w;
  vec2 pos = pa-dir*(len-vQ.x*w)+nr*vQ.y*w+uDesvio;
  float calor = exp(-tau*4.5), cu = smoothstep(h.y*0.6, h.y*0.6+0.4, uCura); // cada ascua se enfría a su hora
  vec3 col = mix(ORO, BRASA, clamp(uCaos*uCaos*(0.15+0.95*h.x*g.y+1.2*exp(-dot(c-paso(), c-paso())*0.10)), 0.0, 1.0)*(1.0-uCura));
  col = mix(mix(col, BRASA*0.9+ORO*0.15, (1.0-calor)*0.85), mix(ORO*0.8, mix(LILA*1.1, ORO*0.9, step(0.62, h.x)), smoothstep(0.02, 0.12, tau)), cu)*(1.0-2.4*cu*(1.0-cu));
  float br = mix(1.5*(0.4+1.2*g.z), 0.16+1.5*g4, max(1.0-calor, uCura*0.6))/(1.0+0.05*len/px);
  br *= mix(1.0, 0.45, uCura); vis *= 1.0-uCura*step(0.5, fract(g.y*13.0)); // a la vuelta, menos y más tenues: miles de puntos cruzando un mismo píxel parpadean
  vCol = col*br*vis*min(real/w, 1.0)*smoothstep(0.4, 2.0, z)*step(0.3, z);
  gl_Position = vec4(pos*vec2(uRes.y/uRes.x, 1.0)*va.z, va.z-2.0*CERCA, va.z);
}`;
const FS_ASCUAS = `
uniform float uCura; in vec3 vCol; in vec2 vQ; in float vLen; out vec4 o;
void main(){ float dx = vQ.x-clamp(vQ.x, 0.0, vLen), d = dx*dx+vQ.y*vQ.y; if(d > 1.0) discard;
  float x = clamp(vQ.x/max(vLen, 1e-3), 0.0, 1.0); x = mix(x, 1.0-x, uCura); // al volver, la cabeza mira hacia dentro
  o = vec4(vCol*(1.0-d)*(exp(-d*3.0)+1.8*exp(-d*16.0))*mix(1.0, 0.12+0.88*x*x, clamp(vLen*0.5, 0.0, 1.0)), 0.0); }`;

// --- los anillos: piezas curvas con volumen que encajan; rotas, cada una vuela y gira ---------------------------------
const VS_PIEZAS = COMUN + `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
out vec3 vPos, vNor; out vec4 vLoc; out float vLuz, vAzar, vArco, vPx;
float junta(float k, float j, float n){ return (j+0.75*(h1(uint(mod(j, n))+uint(k)*97u+13u)-0.5))/n*TAU; }
void main(){
  float k = 0.0, j = float(gl_InstanceID), n = 9.0;
  for(int i=0;i<6;i++){ if(j < n) break; j -= n; k += 1.0; n += 5.0; }
  uint id = uint(gl_InstanceID)*23u+101u; vec3 h = h3(id);
  float a0 = junta(k, j, n), a1 = junta(k, j+1.0, n), am = 0.5*(a0+a1), r = radioDe(k), a = mix(a0, a1, aPos.x+0.5);
  if(abs(aPos.x) > 0.49){ float q = j+aPos.x+0.5;                              // borde de rotura dentado: el mismo en las dos piezas vecinas
    a += (ruido4(vec3(aPos.yz*2.3+q*3.7, q*1.3+k*9.1)).x-0.5)*0.85/r; }
  vec3 c = anillo(k, a, uCaos), t = normalize(anillo(k, a+0.01, uCaos)-c);
  vec3 nr = inclinar(k, vec3(0.0,1.0,0.0), uCaos); nr = normalize(nr-t*dot(nr, t)); vec3 b = cross(nr, t);
  float an = 0.165, al = 0.028, px = pxPorUnidad(c), gordo = max(1.0, 0.95/(px*al)); vLuz = 1.0/gordo;
  vec3 p = c+b*aPos.y*max(an, 0.95/px)+nr*aPos.z*al*gordo;
  vec3 nn = normalize(t*aNor.x+b*aNor.y+nr*aNor.z);
  // vuelo rígido
  vec3 m = anillo(k, am, uCaos), f = vuelo(m, id, uTau, 3.0+11.0*h.x*h.x+3.0*h.y);
  float q = max(uTau-0.11*length(m-paso())/13.0, 0.0), giro = (1.0-exp(-3.2*q))*(2.0+7.0*h.z)+q*0.25*sin(uT*0.2+h.x*6.0);
  vec3 eje = enEsfera(id+3u);
  p = f+girarEje(p-m, eje, giro); nn = girarEje(nn, eje, giro);
  vPos = p; vNor = nn; vLoc = vec4(aPos, k); vAzar = h.y; vArco = a*r; vPx = an*px;
  gl_Position = proyectar(p);
}`;
const FS_PIEZAS = COMUN + `
uniform float uFogonazo, uRutas;
in vec3 vPos, vNor; in vec4 vLoc; in float vLuz, vAzar, vArco, vPx; out vec4 o;
float raya(float x, float g){ float w = fwidth(x); return smoothstep(g+w, g-w*0.2, abs(x))*min(g/max(w, 1e-4)*1.5+0.25, 1.0); }
void main(){
  vec3 n = normalize(vNor), v = normalize(uOjo-vPos); float nv = dot(n, v);
  float borde = clamp(nv/max(fwidth(nv), 1e-4)*0.7+0.15, 0.0, 1.0);
  if(nv < 0.0){ n = -n; nv = -nv; }
  float gr = ruido(vec3(vLoc.x*7.0+vAzar*31.0, vLoc.yz*3.0))*0.5+ruido(vec3(vLoc.x*30.0, vLoc.yz*9.0+vAzar*17.0))*0.5;
  vec3 base = mix(vec3(0.050,0.052,0.115), vec3(0.115,0.105,0.20), gr);
  // luz dorada de la fuente, núcleo en el centro y lila del espacio
  vec3 lf = normalize(uFuente-vPos), ln = -vPos; float d2 = dot(ln, ln); ln = normalize(ln);
  vec3 hf = normalize(lf+v), hn = normalize(ln+v); float br = mix(36.0, 90.0, gr);
  vec3 c = base*(ORO*3.2*max(dot(n, lf), 0.0) + mix(LILA, MARFIL, 0.5)*uNucleo*9.0*max(dot(n, ln), 0.0)/(1.0+0.35*d2) + LILA*(0.36+0.30*n.y));
  c += ORO*2.6*pow(max(dot(n, hf), 0.0), br) + MARFIL*uNucleo*1.2*pow(max(dot(n, hn), 0.0), br)/(1.0+0.12*d2);
  float rim = pow(1.0-nv, 3.0); c += (LILA*0.35+ORO*1.6*cuad(max(dot(-v, lf), 0.0)))*rim;
  c += vec3(1.0,0.42,0.14)*uFogonazo*11.0*(0.05+max(dot(n, ln), 0.0))/(1.0+0.05*d2);
  // canal de luz: la vida del anillo. Se apaga al romperse y vuelve al encajar
  float q = max(uTau-0.03, 0.0), vida = exp(-q*22.0);
  float cara = smoothstep(0.3, 0.75, abs(vLoc.z)), y = vLoc.y, div = vArco*5.0, mayor = step(abs(fract(div*0.1+0.5)-0.5), 0.055);
  float canal = raya(y-0.72, 0.09)*1.6 + raya(y+0.80, 0.05)*0.8;               // filetes y graduación, como un instrumento
  canal += raya(fract(div)-0.5, 0.07)*smoothstep(-0.62, -0.55, y)*smoothstep(mix(-0.10, 0.45, mayor), mix(-0.17, 0.38, mayor), y)*0.6;
  canal *= cara;
  float sel = uFoco < 0.0 ? 0.0 : (abs(vLoc.w-uFoco) < 0.5 ? 1.0 : -0.6)*uFocoK;
  vec3 tono = mix(LILA, mix(LILA, VERDE, 0.30), uRutas)*(1.0-0.45*uRutas);
  vec3 luz = tono*(1.0+sel)*mix(1.0, 0.65+0.7*sin(uT*6.0+vAzar*40.0)*0.5, uCaos*0.8*step(0.35, vAzar));
  c += luz*canal*mix(1.35, 0.62, smoothstep(2.0, 9.0, vPx))*vida+luz*0.05*vida + (LILA*0.10+ORO*0.10)*canal*(1.0-vida);
  // grietas: brasa en los cortes
  float corte = smoothstep(0.40, 0.5, abs(vLoc.x)), filo = smoothstep(0.485, 0.5, abs(vLoc.x));
  float abierta = max(smoothstep(0.25, 0.9, uCaos), min(uTau*20.0, 1.0));
  vec3 ascua = mix(BRASA+ORO*0.25, mix(LILA, VERDE, 0.5), uCura);
  c += ascua*abierta*(filo*2.4+corte*corte*mix(1.9, 0.55, min(uTau*20.0, 1.0))*(0.3+gr))*mix(1.0, 0.45, smoothstep(0.0, 0.8, uTau));
  // de lejos la pieza no llega a un píxel de alto: queda la luz de su canal
  c = mix(luz*0.75*vida+c*0.4, c, smoothstep(0.35, 0.9, vLuz));
  c *= mix(1.0, mix(0.28, 1.0, vida), uCura);                                  // vuelven apagadas y se encienden al encajar: sin destellos en la vuelta
  o = vec4(c*borde, borde);
}`;

// --- esquirlas: trozos menores con facetas ---------------------------------------------------------------------------
const VS_ESQUIRLAS = COMUN + `
layout(location=0) in vec3 aPos; out vec3 vPos; out float vAzar;
void main(){
  uint id = uint(gl_InstanceID)*29u+503u; vec3 h = h3(id), g = h3(id+2u); float k = floor(h.x*uN*0.9999), a = h.y*TAU;
  vec3 m = anillo(k, a, uCaos), f = vuelo(m, id, uTau, 3.0+20.0*h.z*h.z);
  float q = max(uTau-0.11*length(m-paso())/13.0, 0.0), s = (0.05+0.17*g.x*g.x*g.x+0.03*g.y)*smoothstep(0.0, 0.03, q);
  vec3 p = girarEje(aPos*vec3(1.0,0.55,0.8), enEsfera(id+4u), (1.0-exp(-3.0*q))*(3.0+9.0*g.z)+0.25*q*sin(uT*0.25+h.x*7.0));
  vPos = f+p*s; vAzar = g.y; gl_Position = s > 0.0 ? proyectar(vPos) : vec4(2.0,2.0,2.0,1.0);
}`;
const FS_ESQUIRLAS = COMUN + `
uniform float uFogonazo; in vec3 vPos; in float vAzar; out vec4 o;
void main(){
  vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos))), v = normalize(uOjo-vPos), lf = normalize(uFuente-vPos), ln = normalize(-vPos); if(dot(n, v) < 0.0) n = -n;
  float d2 = dot(vPos, vPos);
  vec3 c = vec3(0.075,0.07,0.14)*(ORO*3.4*max(dot(n, lf), 0.0)+LILA*(0.4+0.3*n.y)) + ORO*1.6*pow(max(dot(n, normalize(lf+v)), 0.0), 24.0);
  c += vec3(1.0,0.42,0.14)*uFogonazo*6.0*max(dot(n, ln), 0.1)/(1.0+0.05*d2);
  c += mix(BRASA*0.6, LILA*0.12, uCura)*exp(-uTau*3.0)*step(0.5, vAzar);
  o = vec4(c, 1.0);
}`;

// --- el núcleo -------------------------------------------------------------------------------------------------------
const RN = 0.82;
const FS_NUCLEO = COMUN + `
out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo; float R = ${RN}, b = dot(ro, rd), d = sqrt(max(dot(ro, ro)-b*b, 0.0)), px = pxPorUnidad(vec3(0.0));
  float cub = clamp((R-d)*px+0.5, 0.0, 1.0); if(cub <= 0.0) discard;
  float z = -b-sqrt(max(R*R-d*d, 0.0)); vec3 q = (ro+rd*z)/R; float mu = sqrt(max(1.0-d*d/(R*R), 0.0));
  vec3 w = q; w.xz = rot(uT*0.05)*w.xz; w = torcer(w*1.7+vec3(0.0,uT*0.04,0.0), 0.8);
  float f = fbm(w*vec3(1.0,2.2,1.0), uCalidad > 0 ? 4 : 2), gr = crestas(w*2.0, uCalidad > 0 ? 4 : 2);
  vec3 vivo = mix(vec3(0.95,0.24,0.20), vec3(1.0,0.74,0.56), smoothstep(0.05, 0.95, mu*0.85+(f-0.5)*0.9))*(0.38+1.25*mu*mu)*(0.8+0.5*f);
  vivo += vec3(1.0,0.60,0.42)*pow(gr, 3.0)*1.1*mu + mix(LILA, vec3(1.0,0.4,0.6), 0.25)*pow(1.0-mu, 2.5)*1.5;
  vec3 frio = vec3(0.020,0.018,0.034)*(0.5+f)*2.0+BRASA*smoothstep(0.50, 0.72, gr)*0.85*(1.0-uCura*0.7)+vec3(1.0,0.56,0.15)*0.10*max(dot(q, normalize(uFuente)), 0.0);
  frio += ORO*0.4*pow(1.0-mu, 3.0)*max(dot(rd, normalize(uFuente)), 0.0);
  vec3 c = mix(frio, vivo, uNucleo);
  gl_FragDepth = profundidad(ro+rd*z); o = vec4(c*cub, cub);
}`;
const VS_HALO = COMUN + `
out vec2 vQ; uniform float uFogonazo; void main(){ vQ = esquina(); gl_Position = proyectar((uBase[0]*vQ.x+uBase[1]*vQ.y)*mix(4.5, 15.0, min(uFogonazo*3.0, 1.0))); }`;
const FS_HALO = COMUN + `
in vec2 vQ; uniform float uFogonazo; out vec4 o;
void main(){ float r = length(vQ); if(r > 1.0) discard; float b = (1.0-r)*(1.0-r), R = r*mix(4.5, 15.0, min(uFogonazo*3.0, 1.0));
  vec3 c = mix(vec3(1.0,0.56,0.32), LILA*0.8, smoothstep(0.8, 2.6, R))*0.50*uNucleo*exp(-max(R-0.8, 0.0)*1.25);
  c += (vec3(1.0,0.62,0.26)*exp(-R*0.95)*2.6+vec3(1.0,0.26,0.06)*exp(-R*0.26)*0.40)*uFogonazo;
  o = vec4(c*b, 0.0); }`;

// --- polvo del sistema: apenas se ve hasta que lo ilumina el frente de choque ------------------------------------------
const VS_POLVILLO = COMUN + `
out vec3 vCol; out vec2 vQ; out float vPunta;
void main(){
  uint n = uint(gl_InstanceID)*11u+901u; vec3 h = h3(n), e = enEsfera(n+1u); vQ = esquina(); vPunta = 1.0;
  vec3 c = e*vec3(1.0,0.45,1.0)*mix(3.0, 27.0, pow(h.x, 0.75)); float da = frente()-length(c-paso()), fr = uTau > 0.0 ? exp(-abs(da)*(da > 0.0 ? 0.35 : 1.6))*exp(-uTau*1.7) : 0.0;
  c += e*3.0*(1.0-exp(-max(da, 0.0)*0.25))*step(0.001, uTau)+0.12*sin(uT*0.2+h*30.0);
  float real = 0.035+0.05*h.y*h.y, r = clamp(real, 1.0/pxPorUnidad(c), 5.0/pxPorUnidad(c))*2.2; vec3 v = normalize(c-uOjo);
  float contra = pow(max(dot(v, normalize(uFuente-c)), 0.0), 6.0);             // a contraluz brilla más
  vCol = (mix(LILA, ORO, h.z)*0.10+ORO*0.5*contra + mix(vec3(1.0,0.55,0.25), mix(LILA, VERDE, 0.4), uCura)*2.6*fr)*min(real*2.2/r, 1.0)*smoothstep(0.6, 3.0, dot(c-uOjo, uBase[2]));
  gl_Position = proyectar(c+(uBase[0]*vQ.x+uBase[1]*vQ.y)*r);
}`;

// --- la explosión: gas por capas y frente de choque ------------------------------------------------------------------
const FS_ONDA = COMUN + `
out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo, c = vec3(0.0); float tau = uTau;
  float gr = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))));
  // frente de choque: una cáscara fina de luz con grumos
  float R = frente(), fz = exp(-tau*4.6)*smoothstep(0.72, 0.35, tau); vec3 cp = paso();
  vec2 k = cortaEsfera(ro, rd, cp, R);
  if(k.y > 0.0) for(int i=0;i<2;i++){ float t = i == 0 ? k.x : k.y; if(t < 0.0) continue;
    vec3 q = (ro+rd*t-cp)/R; float inc = abs(dot(q, rd)); if(inc > 0.6) continue; float f =   // solo el borde de la cáscara se ve
      crestas(q*3.6+tau*0.6, uCalidad > 0 ? 4 : 2);
    c += mix(vec3(1.0,0.50,0.20), mix(BRASA, LILA, 0.55), smoothstep(0.0, 0.5, tau))*(0.035/(inc*inc+0.02))*smoothstep(0.0, 0.10, inc)*smoothstep(0.6, 0.35, inc)*(0.05+2.6*f*f*f)*fz*smoothstep(0.0, 0.02, tau); }
  // gas: capas esféricas con ruido; dentro, oro; fuera, brasa que se enfría
  int nc = uCura > 0.5 ? 0 : uCalidad == 2 ? 4 : uCalidad == 1 ? 3 : 0; float Rg = 2.0+8.0*(1.0-exp(-4.5*tau)), fg = exp(-tau*2.6)*smoothstep(0.72, 0.35, tau)*smoothstep(0.5, 0.0, uCura);
  if(nc > 0 && cortaEsfera(ro, rd, vec3(0.0), Rg).y > 0.0)
  for(int i=0;i<nc;i++){ float x = (float(i)+0.3+0.4*gr)/float(nc), r = Rg*x; vec2 s = cortaEsfera(ro, rd, vec3(0.0), r); if(s.y < 0.0) continue;
    for(int j=0;j<2;j++){ float t = j == 0 ? s.x : s.y; if(t < 0.0) continue; vec3 q = ro+rd*t; float inc = abs(dot(q, rd))/r;
      float f = fbm(q*(1.7/(0.6+0.18*Rg))+normalize(q)*(-1.5*tau)+x*2.0, 2)*1.15, dn = smoothstep(0.40+0.18*x, 0.80, f)*(1.0-x*x);
      vec3 co = mix(vec3(1.0,0.70,0.36)*1.6, mix(BRASA*0.8, mix(BRASA, LILA, 0.7)*0.6, smoothstep(0.1, 0.8, tau)), smoothstep(0.1, 0.7, x+tau*0.5));
      c += co*dn*smoothstep(0.0, 0.45, inc)/(inc+0.35)*fg*(2.0/float(nc)); } }
  o = vec4(c*1.8*mix(vec3(1.0), vec3(0.16,0.26,0.62), uCura), 0.0);
}`;

// --- líneas: órbitas de referencia, hilos de vuelta y carriles verdes ------------------------------------------------
const VS_LINEAS = COMUN + TIRA + `
uniform float uTipo, uTramos, uGuia, uRutas; out vec3 vCol; out vec2 vQ; out float vS;
void main(){
  float x = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0, k = float(gl_InstanceID), luz; vec3 a, b, c; float w = 0.02, s = 0.0, br = 1.0;
  if(uTipo < 0.5){                                                             // órbita limpia que espera
    a = anillo(k, x*TAU, 0.0); b = anillo(k, x*TAU+0.02, 0.0); c = mix(LILA, VERDE, 0.6)*0.5; br = uGuia; s = x*radioDe(k)*TAU;
  } else if(uTipo < 1.5){                                                      // hilo de una pieza hasta su hueco
    float j = k, kk = 0.0, n = 9.0; for(int i=0;i<6;i++){ if(j < n) break; j -= n; kk += 1.0; n += 5.0; }
    uint id = uint(gl_InstanceID)*23u+101u; vec3 h = h3(id); vec3 m = anillo(kk, (j+0.5)/n*TAU, uCaos); float al = 3.0+11.0*h.x*h.x+3.0*h.y;
    float r = 0.11*length(m-paso())/13.0, tt = r+max(uTau-r, 0.0)*x*x; a = vuelo(m, id, tt, al); b = vuelo(m, id, tt+0.004, al);
    c = mix(LILA, VERDE, h.z*0.7); br = uGuia*(0.15+0.85*x)*0.55*smoothstep(0.0, 0.06, uTau-r); w = 0.014;
  } else {                                                                     // carril de una consulta, de la entrada a la salida
    s = x*3.0; a = ruta(k, s, vec2(0.0,0.7)); b = ruta(k, s+0.004, vec2(0.0,0.7));
    float hasta = uRutas*3.3; br = smoothstep(hasta, hasta-0.25, s)*smoothstep(0.68, 0.96, s);
    float sel = uFoco < 0.0 ? 0.0 : (abs(k-uFoco) < 0.5 ? 1.6 : -0.65)*uFocoK;
    c = VERDE*(0.55+2.2*exp(-abs(hasta-0.12-s)*16.0)*step(uRutas, 0.999))*(1.0+sel)*(abs(k-floor(uN*0.5)) < 0.5 ? 1.5 : 0.8);   // el de la protagonista, más claro
    w = 0.055; c *= smoothstep(3.0, 2.3, s)*mix(1.0, 1.7, smoothstep(1.9, 2.1, s));
  }
  gl_Position = orillar(a, b-a, lado, w, 0.85, luz); vQ = vec2(lado, x); vS = s; vCol = c*br*max(luz, 0.45)*cerca(a);
}`;
const FS_LINEAS = `
uniform float uTipo, uCaudalRutas; in vec3 vCol; in vec2 vQ; in float vS; out vec4 o;
void main(){ float d = vQ.x*vQ.x, m = exp(-d*2.5)*(1.0-d);
  if(uTipo > 1.5){ float f = fract(vS*4.0-uT*0.55); m *= 1.0+uCaudalRutas*2.0*exp(-cuad((f-0.5)*7.0)); }
  o = vec4(vCol*m, 0.0); }`;

// ---------------------------------------------------------------------------------------------------------------------
type Programas = Record<'fuente' | 'estela' | 'cabeza' | 'ascuas' | 'piezas' | 'esquirlas' | 'nucleo' | 'halo' | 'onda' | 'polvillo' | 'lineas', Programa>;

/** Barra de sección redondeada, de -0.5 a 0.5 en x y [-1,1] en y, z: el sombreador la curva sobre el anillo. */
function barra(k: Pincel, largo: number, vuelta: number): Malla {
  const pos: number[] = [], nor: number[] = [], ind: number[] = [];
  const perfil = Array.from({ length: vuelta }, (_, i) => {
    const a = ((i + 0.5) / vuelta) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = 0.42;
    const ny = Math.sign(c) * Math.abs(c) ** (2 - e), nz = Math.sign(s) * Math.abs(s) ** (2 - e), l = Math.hypot(ny, nz);
    return [Math.sign(c) * Math.abs(c) ** e, Math.sign(s) * Math.abs(s) ** e, ny / l, nz / l] as const;
  });
  for (let i = 0; i <= largo; i++) for (const [y, z, ny, nz] of perfil) { pos.push(i / largo - 0.5, y, z); nor.push(0, ny, nz); }
  for (let i = 0; i < largo; i++) for (let j = 0; j < vuelta; j++) {
    const a = i * vuelta + j, b = i * vuelta + ((j + 1) % vuelta);
    ind.push(a, b, a + vuelta, b, b + vuelta, a + vuelta);
  }
  for (const x of [-0.5, 0.5]) {
    const c = pos.length / 3;
    pos.push(x, 0, 0); nor.push(x * 2, 0, 0);
    for (const [y, z] of perfil) { pos.push(x, y, z); nor.push(x * 2, 0, 0); }
    for (let j = 0; j < vuelta; j++) { const a = c + 1 + j, b = c + 1 + ((j + 1) % vuelta); ind.push(...(x < 0 ? [c, b, a] : [c, a, b])); }
  }
  return k.crearMalla(pos, nor, ind);
}

export const NIVEL = [
  { lluvia: 440, tramos: 6, ascuas: 480, esquirlas: 40, polvo: 200 },
  { lluvia: 850, tramos: 7, ascuas: 1500, esquirlas: 130, polvo: 500 },
  { lluvia: 1300, tramos: 8, ascuas: 2600, esquirlas: 220, polvo: 900 },
] as const;

/** Prepara programas y mallas una vez por contexto y devuelve quien dibuja una situación. */
export function crearEscena() {
  let p: Programas, barras: Malla, roca: Malla;
  return {
    preparar(k: Pincel) {
      p = {
        fuente: k.programa('demanda-fuente', VS_FUENTE, FS_FUENTE),
        estela: k.programa('demanda-estela', VS_ESTELA, FS_LUZ),
        cabeza: k.programa('demanda-cabeza', VS_CABEZA, FS_LUZ),
        ascuas: k.programa('demanda-ascuas', VS_ASCUAS, FS_ASCUAS),
        piezas: k.programa('demanda-piezas', VS_PIEZAS, FS_PIEZAS),
        esquirlas: k.programa('demanda-esquirlas', VS_ESQUIRLAS, FS_ESQUIRLAS),
        nucleo: k.programa('demanda-nucleo', null, FS_NUCLEO),
        halo: k.programa('demanda-halo', VS_HALO, FS_HALO),
        onda: k.programa('demanda-onda', null, FS_ONDA),
        polvillo: k.programa('demanda-polvillo', VS_POLVILLO, FS_LUZ),
        lineas: k.programa('demanda-lineas', VS_LINEAS, FS_LINEAS),
      };
      barras = barra(k, 10, 14);
      roca = k.icosfera(0, (d) => 0.65 + 0.5 * Math.abs(Math.sin(d[0] * 5.1 + d[1] * 3.7 + d[2] * 7.3)));
    },
    dibujar(k: Pincel, s: Situacion, t: number, calidad: 0 | 1 | 2, vertical: boolean) {
      const n = NIVEL[calidad];
      // En vertical el sistema entero se encoge respecto a la cámara para caber a lo ancho.
      const e = vertical ? 0.55 : 1, ojo = k.vista.ojo.map((x) => x / e) as unknown as V3;
      k.vista = { ...k.vista, ojo };
      const d = {
        uOjo: ojo, uFuente: vertical ? [-10, 11, -34] : [-20, 9, -34], uN: s.anillos, uCaos: s.caos, uTau: s.tau, uCura: s.cura, uNucleo: s.nucleo, uPeli: s.pelicula,
        uAtasco: s.atasco, uFogonazo: s.fogonazo, uLuzFuente: s.fuente, uGuia: s.guia, uRutas: s.rutas, uCaudalRutas: s.caudalRutas,
        uFlujo: (t * 0.105) % 4, uTramos: n.tramos, uSolo: -1, uSentido: 1, uCantidad: 0, uOrden: 0,
      };
      const piezas = Array.from({ length: s.anillos }, (_, i) => 9 + 5 * i).reduce((a, b) => a + b, 0);
      k.sellos(p.fuente, d, 1, 'libre');
      if (s.tau > 0 && s.tau < 0.72 && (calidad > 0 || s.cura < 0.5)) k.cuerpo(p.onda, d, 7 + 34 * (1 - Math.exp(-3.4 * s.tau)), [-3, -0.6, 0.5], 'libre');
      k.cuerpo(p.nucleo, d, RN, [0, 0, 0], 'solido');
      k.mallas(p.piezas, d, barras, piezas);
      if (s.tau > 0) k.mallas(p.esquirlas, d, roca, n.esquirlas);
      if (s.guia > 0) {
        k.cintas(p.lineas, { ...d, uTipo: 0, uTramos: 96 }, 96, s.anillos);
        if (s.tau > 0 && calidad > 0) k.cintas(p.lineas, { ...d, uTipo: 1, uTramos: 14 }, 14, piezas);
      }
      if (s.rutas > 0) k.cintas(p.lineas, { ...d, uTipo: 2, uTramos: 180, uOrden: 1 }, 180, s.anillos);
      for (const c of s.caudales) {
        if (c.cantidad <= 0) continue;
        const q = { ...d, uSentido: c.sentido, uCantidad: c.cantidad, uOrden: c.orden, uTotal: n.lluvia };
        const cuantas = Math.min(n.lluvia, Math.ceil((n.lluvia * c.cantidad) / 0.97)); // las demás no se verían
        k.cintas(p.estela, q, n.tramos, cuantas);
        k.sellos(p.cabeza, q, cuantas);
      }
      k.sellos(p.polvillo, d, n.polvo);
      if (s.atasco > 0) k.sellos(p.ascuas, { ...d, uTotal: n.ascuas }, Math.min(n.ascuas, Math.ceil((n.ascuas * s.atasco) / 0.95)));
      k.sellos(p.halo, d, 1);
      if (s.solo >= 0) {
        const q = { ...d, uSolo: s.solo, uOrden: 1, uTramos: 36 };
        k.cintas(p.estela, q, 36, 1);
        k.sellos(p.cabeza, q, 1);
      }
    },
  };
}
