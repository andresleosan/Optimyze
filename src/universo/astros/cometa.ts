// Cometa: un cliente que vuelve. Un núcleo de hielo y roca recorre una órbita conocida, con cinco hitos (uno por servicio),
// y arrastra dos colas: la de iones, recta y azul, y la de polvo, ancha, curva y dorada, por dentro de la que pasa la cámara.
// Técnicas propias sobre ideas de dominio público: trazado por esferas, columna analítica de la coma, abanico de sindinas.
import type { Astro } from '../nucleo/motor';
import { cruz, curva, por, punto, resta, suma, unidad, type V3 } from '../nucleo/mate';
import type { Programa } from '../nucleo/pincel';

// --- Geometría común a la cámara y a los sombreadores ---
const EJE_U = unidad([0.16, 0.05, -1]), EJE_V = unidad(cruz(cruz(EJE_U, [1, 0.30, 0]), EJE_U)); // plano de la órbita
const SEMI_U = 34, SEMI_V = 14, CENTRO: V3 = [5, -3, 0];
const COLA = unidad([-0.50, 0.70, 0.50]), SOL = por(COLA, -1); // el sol está lejísimos y fuera de cuadro: dirección fija
const ATRAS = unidad(resta(por(EJE_U, -1), por(COLA, punto(por(EJE_U, -1), COLA)))); // hacia donde se rezaga el polvo
const CANTO = cruz(COLA, ATRAS);
const LARGO_POLVO = 58, LARGO_IONES = 66;
// Al salir (p > 1) frena sin tirón, para que siga en cuadro mientras la cámara se va.
const anguloDe = (p: number) => (-150 + 115 * (p < 1 ? p : 1 + (p - 1) / (6 * p - 5))) * (Math.PI / 180);
const HITOS = [0.15, 0.38, 0.62, 0.86, 1.15].map(anguloDe);
const enOrbita = (a: number): V3 => suma(CENTRO, suma(por(EJE_U, SEMI_U * Math.cos(a)), por(EJE_V, SEMI_V * Math.sin(a))));
const enPolvo = (x: number, f: number, canto = 0): V3 => suma(suma(por(COLA, x), por(ATRAS, f * 2.6 * Math.sqrt(x / (x + 3)) + (0.86 + 1.02 * f) * x * (x / LARGO_POLVO) ** 0.55)), por(CANTO, canto));

const v3 = (v: V3) => `vec3(${v.map((x) => x.toFixed(6)).join(',')})`;
const COMUN = `
const vec3 COLA = ${v3(COLA)}, SOL = ${v3(SOL)}, ATRAS = ${v3(ATRAS)}, CANTO = ${v3(CANTO)};
const vec3 EU = ${v3(EJE_U)}, EV = ${v3(EJE_V)}, CEN = ${v3(CENTRO)};
const vec2 SEMI = vec2(${SEMI_U.toFixed(1)},${SEMI_V.toFixed(1)});
const float LP = ${LARGO_POLVO.toFixed(1)}, LI = ${LARGO_IONES.toFixed(1)};
const vec3 LILA = vec3(0.40,0.39,1.0);
uniform vec3 uCab; uniform float uAng, uDentro;                    // cabeza, ángulo en la órbita, 0..1 cuánto se está dentro de la cola
float lejania(){ return smoothstep(5.0,20.0,length(uOjo-uCab)); }     // de cerca las colas se deshacen en velos; de lejos se ven macizas
float baja(){ return 1.0-0.30*uFocoK*step(-0.5,uFoco); }
vec3 enOrbita(float a){ return CEN + EU*SEMI.x*cos(a) + EV*SEMI.y*sin(a); }
// Abanico de polvo: x = distancia a la cabeza a lo largo de la cola, f en [-0.5,0.5] = tamaño del grano (los finos van más rectos).
float curvaPolvo(float x, float f){ x = max(x,0.0); return f*2.6*sqrt(x/(x+3.0)) + (0.86+1.02*f)*x*pow(x/LP, 0.55); }
vec3 enPolvo(float x, float f, float c){ return uCab + COLA*x + ATRAS*curvaPolvo(x,f) + CANTO*c; }
`;

// --- Núcleo: dos lóbulos soldados, relieve por ruido, sombras propias ---
const FS_NUCLEO = `${COMUN}
uniform mat3 uGiro;                                               // columnas: ejes del núcleo en el mundo
out vec4 o;
float forma(vec3 p, int oct){
  vec3 a = (p-vec3(-0.40,-0.04,0.0))/vec3(0.86,0.62,0.68), b = (p-vec3(0.64,0.16,0.05))/vec3(0.52,0.47,0.50);
  float da = (length(a)-1.0)*0.64, db = (length(b)-1.0)*0.48, h = clamp(0.5+0.5*(db-da)/0.13, 0.0, 1.0);
  float d = mix(db, da, h) - 0.13*h*(1.0-h);
  float n = ruido(p*1.9+3.0)-0.5, m = ruido(p*4.3+9.0);
  d += n*0.30 + (abs(m-0.5)-0.22)*0.17;                           // hoyas y aristas
  float q = ruido(p.zxy*3.1+21.0); d += 0.055*smoothstep(0.50,0.60,q);   // mesetas con escarpe
  if(oct > 0){ d += (ruido(p*10.7)-0.5)*0.055; }
  if(oct > 1){ float g = ruido(p.yzx*23.0+4.0); d += (abs(g-0.5)-0.2)*0.030 + (ruido(p*51.0)-0.5)*0.011; }
  return d;
}
void main(){
  vec3 rdw = rayo(gl_FragCoord.xy), rd = rdw*uGiro, ro = (uOjo-uCab)*uGiro, L = SOL*uGiro;
  vec2 b = cortaEsfera(ro, rd, vec3(0.0), 1.50); if(b.y < 0.0) discard;
  float t = max(b.x,0.0), cerca = 1e3, tc = t; bool toca = false; int N = uCalidad==0 ? 26 : 56;
  for(int i=0;i<N;i++){ float f = forma(ro+rd*t, 0); if(f < cerca){ cerca = f; tc = t; } if(f < 0.004){ toca = true; break; } t += f*0.72; if(t > b.y) break; }
  float px = pxPorUnidad(uOjo+rdw*tc), cob = toca ? 1.0 : clamp(1.0-cerca*px*0.8, 0.0, 1.0);
  if(cob <= 0.0) discard;
  vec3 p = ro+rd*tc; int oct = px > 40.0 ? (uCalidad==0 ? 1 : 2) : 0; float e = clamp(1.2/px, 0.004, 0.03); vec2 k = vec2(1.0,-1.0);
  vec3 n = normalize(k.xyy*forma(p+k.xyy*e,oct) + k.yyx*forma(p+k.yyx*e,oct) + k.yxy*forma(p+k.yxy*e,oct) + k.xxx*forma(p+k.xxx*e,oct));
  float dif = max(dot(n,L),0.0), som = 1.0;
  if(dif > 0.0){ float s = 0.05; int M = uCalidad==0 ? 5 : 16; for(int i=0;i<M;i++){ float f = forma(p+L*s,0); som = min(som, 0.5+0.5*f/(0.045*s+0.004)); if(som <= 0.0) break; s += clamp(f*0.9,0.03,0.2); if(s > 1.7) break; } som = clamp(som,0.0,1.0); som = som*som*(3.0-2.0*som); }
  float ao = clamp(0.35+forma(p+n*0.14,0)/0.14*0.65, 0.0, 1.0);
  float polvo = fbm(p*6.0+2.0, uCalidad==0 ? 2 : 3)*(uCalidad==0 ? 1.17 : 1.0), hielo = smoothstep(0.56,0.70, ruido(p*3.7+40.0)*0.6+ruido(p*13.0)*0.4);
  vec3 alb = mix(vec3(0.115,0.088,0.068), vec3(0.34,0.285,0.225), smoothstep(0.25,0.68,polvo));
  alb = mix(alb, vec3(0.62,0.80,0.92), hielo*0.80);
  float mu = max(dot(n,-rd),0.0);
  vec3 c = alb*vec3(1.0,0.93,0.82)*5.2*dif*som/(0.55+0.45*mu+0.35*dif);     // superficie polvorienta: casi sin oscurecer al borde
  c += alb*ao*(vec3(0.10,0.20,0.22)*(0.6+0.4*n.y) + vec3(0.22,0.17,0.10)*max(dot(n,-L)*0.3+0.5,0.0));   // la coma ilumina la sombra
  c += vec3(0.30,0.62,0.55)*pow(1.0-mu,3.0)*0.10*(0.4+som);
  c += vec3(0.12,0.15,0.12)*0.22; float ver = 1.0-0.88*smoothstep(8.0,22.0,length(ro));   // de lejos se pierde dentro del brillo de la coma
  float azar = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))));
  gl_FragDepth = cob > 0.5 && ver > azar*0.9 ? profundidad(uOjo+rdw*tc) : 1.0; o = vec4(c*baja(),1.0)*(cob*ver);
}`;

// --- Coma: gas verdoso y polvo claro. Columna analítica de una densidad 1/r², con capas en espiral ---
const FS_COMA = `${COMUN}
out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), q = uOjo-uCab; float s = -dot(q,rd); vec3 c = q+rd*s;
  // el lado del sol es más corto: la presión de la luz empuja la coma hacia la cola
  float ax = dot(c,COLA); vec3 cc = c - COLA*ax*(ax > 0.0 ? 0.45 : -0.10); float r = length(cc);
  float frente = 0.5+atan(s/max(r,0.05))/PI, R = 7.5; if(r > R) discard;
  float borde = cuad(1.0-r/R), an = atan(dot(c,uBase[1]),dot(c,uBase[0]));
  vec3 dir = c/max(length(c),1e-3); float n = uCalidad > 0 ? ruido(dir*3.4+vec3(r*0.6-uT*0.07)) : 0.5;
  float haz = 0.55+0.70*n;
  float capas = 1.0+0.16*sin(r*7.0-an-uT*0.35)*exp(-r*0.8)*max(-dot(dir,COLA)+0.35,0.0);
  float lejos = smoothstep(4.0,20.0,length(q));                       // de cerca la coma es un velo; de lejos, lo más brillante del cometa
  vec3 g = vec3(0.13,0.56,0.38)*(mix(0.13,0.42,lejos)/(0.55+r*r*0.30)) + vec3(1.0,0.88,0.66)*(mix(0.20,0.85,lejos)/(0.25+r*r*1.1)) + vec3(0.85,0.95,0.85)*mix(0.03,0.30,lejos)/(0.05+r*r);
  vec3 oro = vec3(1.0,0.50,0.15)*uDentro*(0.035+0.17/(1.0+r))*(0.3+1.4*n)*(1.0-0.6*smoothstep(0.0,0.8,dot(dir,uBase[0])));  // dentro de la cola, el polvo lo tiñe todo
  o = vec4((g*haz*capas*frente+oro)*borde*baja(), 0.0);
}`;

// --- Chorros: surtidores que nacen en la cara iluminada y la luz va doblando hacia la cola ---
const VS_CHORROS = `${COMUN}
uniform mat3 uGiro; uniform float uTramos, uCuantas; out vec2 vQ; out vec3 vD;
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*31u+7u), g = h3(id*17u+3u);
  int fam = int(id)%7; vec3 madre = enEsfera(uint(fam)*97u+12u);   // siete regiones activas, cada una con su haz
  vec3 d = normalize(uGiro*normalize(madre+(enEsfera(id*11u+2u))*0.42)); float luz = smoothstep(-0.12,0.45,dot(d,SOL));
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0, lar = mix(1.6,5.2,h.x*h.x), x = u*lar;
  float dob = 0.055*mix(0.7,1.5,g.x);
  vec3 p = uCab + d*(0.42+x) + COLA*dob*x*x, tg = d+COLA*2.0*dob*x, s = normalize(cross(tg,uOjo-p)+1e-5);
  float w = (0.030+0.13*x)*mix(0.5,1.5,h.y), px = 1.0/pxPorUnidad(p), w1 = max(w,px*1.2);
  vQ = vec2(u,lado); vD = vec3(luz*mix(0.35,1.0,h.z)*140.0/(uCuantas+30.0)*(w/w1)*smoothstep(0.3,1.2,dot(p-uOjo,uBase[2])), h.y*50.0, lar);
  if(luz < 0.004){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  gl_Position = proyectar(p+s*lado*w1);
}`;
const FS_CHORROS = `${COMUN} in vec2 vQ; in vec3 vD; out vec4 o;
void main(){
  float x = vQ.x*vD.z, n = ruido(vec3(vQ.y*1.6+vD.y, x*1.5-uT*0.45, vD.y)), m = uCalidad > 0 ? ruido(vec3(vQ.y*4.5+vD.y, x*3.2-uT*0.8, 7.0)) : n;
  float per = exp(-vQ.y*vQ.y*3.2)*(1.0-vQ.y*vQ.y), b = per*(0.25+1.3*smoothstep(0.25,0.8,n*0.65+m*0.35))*exp(-x*0.75)*(1.0-vQ.x);
  o = vec4(mix(vec3(1.0,0.93,0.76), vec3(0.72,0.80,0.68), smoothstep(0.0,2.5,x))*b*vD.x*0.62*baja(), 0.0);
}`;

// --- Cola de iones: haz de rayos rectos con nudos que se alejan ---
const VS_IONES = `${COMUN}
uniform float uTramos, uCuantas; out vec4 vQ; out vec2 vX;
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*7u+101u), g = h3(id*13u+55u); bool velo = gl_InstanceID < 3;
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0; u = u*u*0.75+u*0.25;
  float lar = LI*(velo ? 1.0 : mix(0.35,1.0,h.x)), x = u*lar, a = h.y*TAU, rr = sqrt(h.z)*(velo ? 0.35 : 1.0);
  float ab = 0.32+0.040*x; vec2 c = vec2(cos(a),sin(a))*rr*ab;
  c += (0.010*x)*vec2(sin(x*0.30-uT*0.35+g.x*2.0), cos(x*0.23-uT*0.28+g.x*2.0));     // ondulación que viaja con el viento solar
  vec3 p = uCab + COLA*(x+0.1) + ATRAS*c.x + CANTO*c.y, s = normalize(cross(COLA,uOjo-p)+1e-5);
  float w = velo ? ab*1.5 : (0.035+0.0065*x)*mix(0.5,2.2,g.y*g.y), z = dot(p-uOjo,uBase[2]), px = 1.0/pxPorUnidad(p), w1 = max(w*mix(0.2,1.0,smoothstep(0.5,8.0,z)),px*1.2);
  vQ = vec4(u, lado, g.z*60.0, velo ? 1.0 : 0.0); vX = vec2(x, 0.55+1.1*smoothstep(0.42,0.75,ruido(vec3(x*0.30-uT*0.55, 4.0, 2.0))));
  vQ.w = velo ? -0.092 : mix(0.25,1.0,g.x*g.x)*min(w/w1,1.0)*27.0/uCuantas;
  vQ.w *= smoothstep(1.0,7.0,z);
  gl_Position = proyectar(p+s*lado*w1);
}`;
const FS_IONES = `${COMUN} in vec4 vQ; in vec2 vX; out vec4 o;
void main(){
  bool velo = vQ.w < 0.0; float e = 1.0-vQ.y*vQ.y, per = e*e*exp(-vQ.y*vQ.y*(velo ? 1.5 : 2.5));
  if(per < 0.004) discard;
  float n = ruido(vec3(vX.x*0.55-uT*0.9, vQ.z, vQ.y*0.7)), f = velo || uCalidad == 0 ? n : ruido(vec3(vX.x*1.7-uT*1.6, vQ.z*1.7, 9.0));
  float b = (0.10+1.35*smoothstep(0.30,0.78,n*0.7+f*0.3))*vX.y;
  float cae = exp(-vQ.x*2.3)*(1.0-smoothstep(0.55,1.0,vQ.x))*smoothstep(0.0,0.02,vQ.x);
  vec3 c = mix(vec3(0.42,0.85,1.25), vec3(0.07,0.26,1.25), smoothstep(0.0,0.22,vQ.x)); c = mix(c, vec3(0.16,0.13,1.0), smoothstep(0.3,0.9,vQ.x));
  o = vec4(c*per*b*cae*abs(vQ.w)*3.0*mix(mix(0.22,1.0,smoothstep(0.02,0.25,vQ.x)),1.0,lejania())*baja(), 0.0);
}`;

// --- Cola de polvo: cintas anchas en abanico, con espesor, que comparten una misma trama de estrías ---
const VS_POLVO = `${COMUN}
uniform float uTramos, uCuantas; out vec4 vQ; out vec3 vR;
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*19u+401u), g = h3(id*23u+77u);
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0; u = u*u*0.7+u*0.3;
  float f = (float(gl_InstanceID)+h.x)/uCuantas-0.5, x = u*LP, esp = 0.22+0.055*x+0.75*x/(x+1.5), c = (h.y+h.z-1.0)*esp*1.3;
  vec3 p = enPolvo(x,f,c), q = enPolvo(x+0.05,f,c), tg = q-p, s = normalize(cross(tg,uOjo-p)+1e-6);
  float w = 0.30+0.50*esp+0.055*x*mix(0.7,1.4,g.x); vec3 df = enPolvo(x,f+0.01,c)-p; float z = dot(p-uOjo,uBase[2]);
  w *= mix(0.25,1.0,smoothstep(0.5,uCalidad > 0 ? 7.0 : 9.0,z));                       // junto a la cámara se afina: no llena la pantalla de velos invisibles
  float cruzaF = dot(s,df)/dot(df,df)*0.01*w*lado;
  vQ = vec4(u, lado, f+cruzaF, g.y*40.0);
  vR = vec3(smoothstep(0.6,6.0,z)*smoothstep(0.02,0.30,length(cross(normalize(tg),normalize(uOjo-p)))), x, 26.0/uCuantas);
  gl_Position = proyectar(p+s*lado*w);
}`;
const FS_POLVO = `${COMUN} in vec4 vQ; in vec3 vR; out vec4 o;
void main(){
  float e = 1.0-vQ.y*vQ.y, per = e*e, f = vQ.z, x = vR.y; if(abs(f) > 0.62) discard;
  float lejos = smoothstep(0.05,0.30,vQ.x)*(uCalidad > 0 ? 0.85 : 0.50)*(1.0-0.75*smoothstep(50.0,130.0,length(uOjo-uCab))), r1 = 0.5, b = 0.0;
  float cae = (0.75*exp(-vQ.x*11.0)+0.40*exp(-vQ.x*2.2))*(1.0-smoothstep(0.6,1.0,vQ.x))*smoothstep(0.0,0.012,vQ.x);
  float ab = (1.0-smoothstep(0.30,0.62,abs(f)))*mix(1.0,0.62,smoothstep(-0.4,0.5,f));
  float k = per*cae*ab*vR.x; if(k < 0.008) discard;                // lo que apenas suma no paga los ruidos
  k -= 0.008; r1 = ruido(vec3(f*13.0, x*0.045-uT*0.010, vQ.w*0.05));
  if(lejos < 0.84){ float r2 = ruido(vec3(f*37.0+x*0.10, x*0.09-uT*0.015, 5.0)); b += (1.0-lejos)*(0.22+1.5*cuad(smoothstep(0.22,0.80,r1*0.55+r2*0.45))); }   // rayos que salen de la cabeza
  if(lejos > 0.01){ float es = ruido(vec3(x*0.34+f*21.0-uT*0.02, f*1.5, 11.0)), es2 = uCalidad > 0 ? ruido(vec3(x*0.80+f*52.0-uT*0.03, f*2.0, 2.0)) : es;   // estrías: cruzan el abanico en diagonal
    b += lejos*(0.05+2.9*cuad(smoothstep(0.30,0.72,es*0.6+es2*0.4)))*(0.35+1.1*r1); }
  vec3 c = mix(vec3(1.0,0.76,0.42), vec3(1.0,0.48,0.13), smoothstep(0.0,0.20,vQ.x)); c = mix(c, vec3(0.80,0.26,0.10), smoothstep(0.35,1.0,vQ.x));
  o = vec4(c*k*b*vR.z*0.30*mix(mix(0.26,1.5,smoothstep(0.02,0.16,vQ.x)),1.0,lejania())*baja(), 0.0);
}`;

// --- Granos: los de toda la cola y, aparte, los que rodean a la cámara cuando pasa por dentro ---
const VS_GRANOS = `${COMUN}
uniform float uCerca, uAvance; out vec2 vE; out vec3 vC; out float vL;
vec2 pan(vec3 v){ return v.xy/(v.z*uFov)+uDesvio; }
void main(){
  uint id = uint(gl_InstanceID)*5u+901u+uint(uCerca)*70001u; vec3 h = h3(id), g = h3(id+2u); vec3 a, b; float br;
  if(uCerca < 0.5){
    float u = fract(h.x+uT*0.0015+uAvance*0.012); u = u*u; float x = 0.4+u*LP*0.92, f = (h.y-0.5)*0.95, c = (g.x+g.y-1.0)*(0.35+0.075*x+0.9*x/(x+1.5));
    a = enPolvo(x,f,c); b = enPolvo(x-0.03-0.5*uDentro,f,c); br = (0.5+0.5*exp(-u*4.0))*(1.0-smoothstep(0.7,1.0,u))*mix(1.0,0.35,uDentro);
  } else {
    const float K = 12.0; vec3 cen = uOjo+uBase[2]*5.2, d = normalize(COLA*1.0+ATRAS*0.62);  // corriente local del polvo
    vec3 r = (fract(h-(cen-uCab-d*(uAvance*3.0+uT*0.10))/K)-0.5)*K; a = cen+r; b = a-d*(0.06+1.5*uDentro);
    vec3 q = a-uCab; float x = dot(q,COLA), y = dot(q,ATRAS), c = dot(q,CANTO), me = curvaPolvo(x,0.0), an = 0.9+0.5*x*pow(max(x,0.0)/LP,0.55);
    br = smoothstep(0.3,2.0,x)*exp(-cuad((y-me)/an)*1.2-cuad(c/(0.6+0.13*max(x,0.0))))*(1.0-smoothstep(K*0.36,K*0.5,max(abs(r.x),max(abs(r.y),abs(r.z)))))*2.6;
  }
  vec3 va = (a-uOjo)*uBase, vb = (b-uOjo)*uBase; float z = va.z;
  if(z < 0.5 || br < 0.01){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  vb.z = max(vb.z,0.35); vec2 A = pan(va), B = pan(vb), d2 = A-B; float len = length(d2); vec2 dir = len > 1e-5 ? d2/len : vec2(1,0); len = min(len,0.55); B = A-dir*len;
  float px = 2.0/uRes.y, tam = mix(0.005,0.018,g.z*g.z*g.z), w0 = tam/(z*uFov), w = clamp(w0, px*0.95, px*4.5);
  vec2 e = esquina(); vL = len/w; vE = vec2(mix(-1.0,vL+1.0,e.x*0.5+0.5), e.y);
  vec2 P = B+dir*vE.x*w+vec2(-dir.y,dir.x)*e.y*w;
  float brillo = 0.30+2.2*pow(g.z,4.5); br *= brillo*smoothstep(0.5,1.8,z)*mix(1.0,0.60,smoothstep(1.0,14.0,vL))*clamp(w0/(px*0.6),0.35,1.0);
  vC = mix(vec3(1.0,0.55,0.18), vec3(1.0,0.86,0.62), g.y)*br*baja();
  gl_Position = vec4(P.x*uRes.y/uRes.x, P.y, (z-2.0*CERCA)/z, 1.0);
}`;
const FS_GRANOS = `in vec2 vE; in vec3 vC; in float vL; out vec4 o;
void main(){ float d = length(vec2(vE.x-clamp(vE.x,0.0,vL), vE.y)); o = vec4(vC*exp(-d*d*3.0)*mix(0.2,1.0,clamp(vE.x/max(vL,1e-3),0.0,1.0)), 0.0); }`;

// --- Órbita e hitos ---
const ORBITA = `${COMUN} uniform float uHitos[5];
float senal(float i){ return uFocoK*(1.0-step(0.5, abs(uFoco-i))); }
`;
// Seno con polinomio cerca de cero: el de algunas GPU tiene poca precisión y la línea temblaría al pasar junto a la cámara.
const VS_ORBITA = `${ORBITA} uniform float uTramos; uniform vec2 uCS;
float seno(float x){ float q = x*x; return abs(x) < 0.8 ? x*(1.0-q/6.0*(1.0-q/20.0*(1.0-q/42.0))) : sin(x); } out vec4 vQ; out float vZ;
void main(){
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0, v = u*2.0-1.0, da = PI*v*(0.12+0.88*v*v), a = uAng+da;   // la cabeza queda en v = 0, con más vértices cerca
  float sd = seno(da), cd = -2.0*cuad(seno(da*0.5));               // seno y coseno-1 de lo que falta desde la cabeza
  vec2 dif = vec2(uCS.x*cd-uCS.y*sd, uCS.y*cd+uCS.x*sd), cs = uCS+dif;
  vec3 p = uCab+EU*SEMI.x*dif.x+EV*SEMI.y*dif.y, s = normalize(cross(EV*SEMI.y*cs.x-EU*SEMI.x*cs.y, uOjo-p)); float px = 1.0/pxPorUnidad(p), w = px*clamp(0.11/px, 5.0, 11.0);
  vQ = vec4(a, lado*w/px, 0.022/px, (a-uAng)/TAU); vZ = dot(p-uOjo,uBase[2]); gl_Position = proyectar(p+s*lado*w);
}`;
const FS_ORBITA = `${ORBITA} in vec4 vQ; in float vZ; out vec4 o;
void main(){
  float d = abs(vQ.y), g = max(0.75,min(vQ.z,2.2)), fino = exp(-cuad(d/g)*0.9), halo = exp(-d/(1.4+g*1.2))*(1.0-smoothstep(3.0,5.0,d/max(1.0,g*0.9)));
  float hecho = vQ.w < 0.0 ? 1.0 : 0.0, rastro = hecho*exp(vQ.w*9.0)*smoothstep(0.012,0.05,-vQ.w), luz = 0.0;
  for(int i=0;i<5;i++){                                           // tramo que llega hasta el hito señalado
    float s = senal(float(i)); if(s <= 0.0) continue; float ini = i==0 ? uHitos[0]-0.45 : uHitos[i-1], an = vQ.x;
    an += TAU*floor((uHitos[i]-an)/TAU+0.5); float k = (an-ini)/(uHitos[i]-ini);
    float pul = exp(-cuad((fract(k-uT*0.35)-0.5)*5.0)); luz += s*smoothstep(-0.03,0.03,k)*(1.0-smoothstep(1.0,1.02,k))*(1.0+0.9*pul);
  }
  float cor = 0.75+0.5*exp(-cuad((fract(vQ.x/TAU*5.0-uT*0.03)-0.5)*7.0));       // una luz recorre despacio la ruta
  vec3 c = LILA*(0.55*fino+0.06*halo)*(0.65+0.45*hecho)*cor*(1.0-0.35*uFocoK*step(-0.5,uFoco)) + (LILA*1.6+0.35)*rastro*(fino*0.8+halo*0.12) + (LILA*2.4+0.5)*luz*(fino+halo*0.30);
  o = vec4(c*smoothstep(0.8,5.0,vZ)*smoothstep(0.007,0.016,abs(vQ.w)), 0.0);   // se funde al llegar al núcleo
}`;
const VS_HITOS = `${ORBITA} out vec2 vE; out vec4 vK;
void main(){
  int i = gl_InstanceID; vec3 p = enOrbita(uHitos[i]); float f = senal(float(i)), px = pxPorUnidad(p), r = max(0.85*(1.0+0.7*f), 10.0/px); vE = esquina();
  float z = dot(p-uOjo,uBase[2]); r = min(r, 0.16*uRes.y/px);
  vK = vec4(smoothstep(-0.05,0.03,uAng-uHitos[i]), f, r*px, smoothstep(1.0,5.0,z)*(1.0-0.45*uFocoK*step(-0.5,uFoco)*(1.0-f)));
  gl_Position = proyectar(p+(uBase[0]*vE.x+uBase[1]*vE.y)*r);
}`;
const FS_HITOS = `${ORBITA} in vec2 vE; in vec4 vK; out vec4 o;
void main(){
  float d = length(vE), aa = 1.6/vK.z; if(d > 1.0) discard;
  float g = max(0.022,aa), nuc = 1.0-smoothstep(0.11-aa,0.13+aa,d), aro = exp(-cuad((d-0.42)/g)), aro2 = exp(-cuad((d-0.74)/g))*vK.y, halo = pow(max(1.0-d,0.0),3.0);
  vec3 c = (LILA*1.6+0.9)*nuc*(0.55+0.9*vK.x+2.0*vK.y) + LILA*(aro*(0.75+0.7*vK.x+2.4*vK.y)+aro2*1.5+halo*(0.15+0.35*vK.x+1.5*vK.y));
  o = vec4(c*vK.w, 0.0);
}`;

let nucleo: Programa, coma: Programa, chorros: Programa, iones: Programa, polvo: Programa, granos: Programa, orbita: Programa, hitos: Programa;

// Cámara respecto a la cabeza del cometa: [p, ojo, a qué punto mira]. Se muestrea fino para que siga bien a la cabeza.
const T1 = enPolvo(11, -0.05, 0.4), T2 = enPolvo(7.5, 0.1, 0.9);
const guion = (g: readonly (readonly [number, V3, V3])[], p: number) => curva(g.map((x) => x[0]), g.map((x) => [...x[1], ...x[2]]), p);
const ANCHA = [
  [0, [6, 9, 33], [0, 0, 0]],
  [0.18, [5.0, 4.0, 13], [0, 0, 0]],
  [0.36, [2.4, -0.3, 4.4], [0, 0, 0]],
  [0.52, T2, [0, 0, 0]],
  [0.70, T1, [0, 0, 0]],
  [0.86, [2, 10, 18], [0, 0, 0]],
  [1, [6, 14, 26], [0, 0, 0]],
] as const satisfies readonly (readonly [number, V3, V3])[];
// En vertical la llegada mira desde el otro lado: las colas suben en vez de salirse por la izquierda.
const ALTA = ANCHA.map((g, i) => [g[0], ([[-11, 6, 36], [-2.5, 2.5, 14]] as V3[])[i] ?? ([[1, 9, 19], [11, 12, 29]] as V3[])[i - 5] ?? g[1], g[2]] as const);
const PS = Array.from({ length: 21 }, (_, i) => i / 20);
const toma = (p: number) => {
  const c = enOrbita(anguloDe(p)), v = guion(ANCHA, p), w = guion(ALTA, p);
  return { p, ojoV: suma(c, [w[0]!, w[1]!, w[2]!]), ojo: suma(c, [v[0]!, v[1]!, v[2]!]), mira: suma(c, [v[3]!, v[4]!, v[5]!]), desvio: [-0.18, -0.30] as const, desvioV: [0.16, 0.26] as const };
};

export const astro: Astro = {
  id: 'cometa',
  radio: 90,
  tono: [[0.34, 0.42, 0.95], [0.55, 0.40, 0.75]],
  tomas: PS.map(toma),
  preparar(k) {
    nucleo = k.programa('cometa-nucleo', null, FS_NUCLEO);
    coma = k.programa('cometa-coma', null, FS_COMA);
    chorros = k.programa('cometa-chorros', VS_CHORROS, FS_CHORROS);
    iones = k.programa('cometa-iones', VS_IONES, FS_IONES);
    polvo = k.programa('cometa-polvo', VS_POLVO, FS_POLVO);
    granos = k.programa('cometa-granos', VS_GRANOS, FS_GRANOS);
    orbita = k.programa('cometa-orbita', VS_ORBITA, FS_ORBITA);
    hitos = k.programa('cometa-hitos', VS_HITOS, FS_HITOS);
  },
  dibujar(k, m) {
    const n = m.calidad, uAng = anguloDe(m.p), uCab = enOrbita(uAng);
    // Núcleo: gira despacio sobre un eje inclinado; con p enseña otra cara.
    const g = m.t * 0.05 + m.p * 1.3 + 0.6, c = Math.cos(g), s = Math.sin(g), eje = unidad([0.35, 0.9, 0.2]), a = unidad(cruz(eje, [0, 0, 1])), b = cruz(eje, a);
    const x: V3 = suma(por(a, c), por(b, s)), y: V3 = suma(por(a, -s), por(b, c));
    const uGiro = [x, y, eje].flat();
    const d = { uCab, uAng, uGiro, uDentro: Math.exp(-(((m.p - 0.62) / 0.13) ** 2)), uHitos: HITOS, uAvance: m.p * 14 };
    k.cuerpo(coma, d, 7.6, uCab, 'libre');
    k.cuerpo(nucleo, d, 1.5, uCab, 'solido');
    const tr = [20, 40, 48][n]!, np = [10, 20, 28][n]!, ni = [14, 34, 44][n]!, nc = [22, 50, 80][n]!;
    k.cintas(polvo, { ...d, uTramos: tr, uCuantas: np }, tr, np);
    k.cintas(iones, { ...d, uTramos: tr, uCuantas: ni }, tr, ni);
    k.cintas(chorros, { ...d, uTramos: 10, uCuantas: nc }, 10, nc);
    k.sellos(granos, { ...d, uCerca: 0 }, [180, 1300, 2600][n]! * (1 - 0.85 * d.uDentro));
    if (d.uDentro > 0.01) k.sellos(granos, { ...d, uCerca: 1 }, [420, 1600, 2800][n]!);
    const to = [90, 180, 240][n]!;
    k.cintas(orbita, { ...d, uTramos: to, uCS: [Math.cos(uAng), Math.sin(uAng)] }, to);
    k.sellos(hitos, d, 5);
  },
};
