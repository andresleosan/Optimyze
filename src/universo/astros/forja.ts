// Forja: pilares de polvo donde nacen estrellas, una supernova lejana que se abre como una flor y dos galaxias que se rozan.
// La cáscara y el pilar se hornean una vez en texturas 3D; las galaxias salen de un encuentro de marea calculado al cargar.
// Procedencia: escrita para este proyecto. Expansión homóloga, mapa octaédrico, trazado por distancia y el problema
// restringido de tres cuerpos (puentes y colas de marea) son técnicas de dominio público.
import type { Astro } from '../nucleo/motor';
import type { V3 } from '../nucleo/mate';
import type { Pincel, Programa } from '../nucleo/pincel';

const suave = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const v3 = (v: readonly number[]) => `vec3(${v.map((n) => n.toFixed(3)).join(',')})`;
const uni = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };

// Cinco lóbulos repartidos alrededor del centro, unos hacia la cámara y otros hacia el fondo (foco = lóbulo).
const LOBULOS: readonly V3[] = ([[-0.42, 0.86, 0.30], [0.80, 0.52, 0.38], [0.66, -0.66, 0.34], [-0.36, -0.84, 0.42], [-0.93, -0.04, 0.36]] as V3[]).map(uni);
const RADIO_FINAL = 4.9;
// Pilares: centro, escala, giro, y a qué altura local queda la estrella que nace en su cabeza.
const PILARES: readonly { c: V3; e: number; g: number; nace: number }[] = [
  { c: [2.9, -5.0, 6.8], e: 1.0, g: 0.5, nace: 0.42 },
  { c: [3.6, -3.4, 20.5], e: 1.15, g: 2.5, nace: 0.10 },
  { c: [-4.6, -6.4, 22.5], e: 1.0, g: 4.3, nace: 0.02 },
];
const MEDIO: V3 = [1.7, 4.6, 1.7];
const CABEZA: V3 = [0.12, 3.35, 0.1]; // cabeza del pilar en su caja

const COMUN = `
const vec3 LOB[5] = vec3[5](${LOBULOS.map(v3).join(',')});
const vec3 MED = ${v3(MEDIO)};
const mat3 GIRO = mat3(0.36,0.48,-0.80, -0.80,0.60,0.0, 0.48,0.64,0.60);
const float RA = 0.30, RB = 1.15;                                              // tramo radial horneado de la cáscara
float campana(float x, float w){ x /= w; return exp(-x*x); }
#define trama() fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))))
`;

// --- Horneado 1: la cáscara son cuatro superficies arrugadas, una por elemento (R azufre, G oxígeno, B silicio, A oro), en mapa
// octaédrico. uQue 0: a qué radio está cada una. uQue 1: el dibujo de sus hilos. ---
const FS_FLOR = `${COMUN}
uniform float uLado2, uQue; out vec4 o;
float hebra(vec3 x, float w){ return campana(ruido(x)-0.5, w); }                  // corte fino por la mitad del ruido: un hilo sobre la esfera
void main(){
  vec2 u = (gl_FragCoord.xy-0.5)/(uLado2-1.0)*2.0-1.0;
  vec3 d = vec3(u, 1.0-abs(u.x)-abs(u.y)); if(d.z < 0.0) d.xy = (1.0-abs(d.yx))*vec2(d.x<0.0?-1.0:1.0, d.y<0.0?-1.0:1.0);
  d = normalize(d);
  float b = 0.0; for(int i=0;i<5;i++) b += exp((dot(d,LOB[i])-1.0)*(8.0+float(i%3)*2.0))*(0.85+0.15*float((i*2)%3)); b = min(b, 1.1);
  vec3 g = GIRO*d, w1 = ruido4(g*2.1+3.0).xyz-0.5, w2 = ruido4(g*5.3+8.0).xyz-0.5;
  if(uQue < 0.5){
    float Rl = 0.56+0.42*b+w1.x*0.16; vec4 w4 = ruido4(g*8.0+20.0)-0.5;
    vec4 H = Rl*(vec4(0.93,0.79,1.03,0.68)+vec4(w2.y,w1.z*1.3,w2.z*0.5,w1.y*1.3)*0.20+w4*vec4(0.09,0.09,0.04,0.09));
    o = clamp((H-RA)/(RB-RA), 0.0, 1.0); return;
  }
  vec3 w3 = ruido4(g*13.0+1.0).xyz-0.5, q = g+w1*0.40+w2*0.17+w3*0.055;
  float grumo = fbm(g*8.0+w2*2.0, 4), zona = smoothstep(0.34,0.62,fbm(g*2.2+13.0, 3)), nudo = smoothstep(0.38,0.68,grumo), perla = 0.60+0.85*smoothstep(0.35,0.75,ruido(g*46.0+w3*3.0));
  float rj = max(hebra(q*3.1+4.0, 0.030), 0.75*hebra(q*6.3+9.0, 0.038))+0.40*hebra(q*13.0+2.0, 0.055)+0.20*hebra(q*27.0+6.0, 0.08);
  float vd = max(hebra(q*3.7+vec3(17.0,2.0,9.0), 0.028), 0.7*hebra(q*8.3+vec3(1.0,12.0,4.0), 0.042))+0.25*hebra(q*21.0, 0.07);
  float az = max(hebra(q*4.6+vec3(3.0,21.0,5.0), 0.034), 0.6*hebra(q*10.0+vec3(7.0,1.0,15.0), 0.045))+0.25*hebra(q*24.0+3.0, 0.07);
  float or = hebra(q*4.4+vec3(9.0,5.0,31.0), 0.035)+0.4*hebra(q*11.0+5.0, 0.05);
  o = vec4(rj*(0.05+1.2*nudo*nudo)*(0.30+0.70*zona)*perla+0.020*grumo*zona, vd*(0.02+nudo*nudo)*(1.0-0.9*zona)*perla, az*(0.03+0.9*nudo*nudo)*smoothstep(0.62,0.34,fbm(g*2.6+31.0,3))*perla+0.010*grumo, or*(0.03+nudo*nudo)*perla*(0.15+0.85*b));
  o = sqrt(clamp(o, 0.0, 1.0));
}`;

// --- Horneado 2: pilar. R distancia a la superficie (-0.25..0.75), G grano, B jirones que se evaporan, A distancia lejana (0..3) ---
const FS_PILAR = `${COMUN}
uniform vec3 uDim; uniform float uCapa; out vec4 o;
float mas(float a, float b, float k){ float h = max(k-abs(a-b), 0.0)/k; return min(a,b)-h*h*k*0.25; }
float cono(vec3 q, vec3 a, vec3 b, float ra, float rb){ vec3 d = b-a; float h = clamp(dot(q-a,d)/dot(d,d), 0.0, 1.0);
  return length(q-a-d*h)-mix(ra, rb, smoothstep(0.0,0.85,h))-rb*0.5*campana(h-0.96, 0.07); }
void main(){
  vec3 q = (vec3(gl_FragCoord.xy, uCapa+0.5)/uDim*2.0-1.0)*MED, g = GIRO*q;
  vec3 w1 = ruido4(g*0.55+2.0).xyz-0.5, w2 = ruido4(g*1.4+6.0).xyz-0.5, w3 = ruido4(g*3.3).xyz-0.5;
  vec3 s = q + w1*vec3(1.0,0.5,1.0) + w2*0.42 + w3*0.16;
  float d = cono(s, vec3(-0.15,-5.2,0.0), vec3(0.1,3.4,0.1), 1.05, 0.25);
  d = mas(d, cono(s, vec3(-0.2,-2.6,0.1), vec3(-0.85,1.7,-0.25), 0.62, 0.17), 0.35);
  d = mas(d, cono(s, vec3(0.1,-3.0,-0.1), vec3(0.95,0.3,0.35), 0.60, 0.15), 0.35);
  d = mas(d, cono(s, vec3(0.1,0.6,0.1), vec3(0.62,2.35,-0.3), 0.30, 0.09), 0.25);
  // estrías a lo largo y mordiscos: mechones y agujas, no dedos lisos
  vec3 e = q + w2*0.35 + w3*0.2; float grano = fbm(g*2.6+w2, 4);
  float mecha = crestas(e*vec3(2.3,0.62,2.3)+5.0, 3), aguja = crestas(e*vec3(5.0,1.7,5.0)+1.0, 3);
  d += (0.44-mecha)*0.50 + (0.42-aguja)*0.27 + (0.47-grano)*0.34;
  float jiron = pow(smoothstep(0.42,0.85,crestas(e*vec3(1.7,0.8,1.7)+11.0, 4)), 1.5)*exp(-max(d,0.0)*3.2)*smoothstep(-3.0,1.0,q.y);
  vec3 m = abs(q)/MED; float bor = smoothstep(1.0, 0.86, max(m.x,m.z))*smoothstep(1.0,0.95,q.y/MED.y);
  d = mix(0.75, d, bor); 
  o = vec4(clamp(d+0.25, 0.0, 1.0), grano, jiron*bor, clamp(d/3.0, 0.0, 1.0));
}`;

// --- Fondo lejano a baja resolución: gas rubí y violeta que hace de contraluz, y el eco de luz que lo recorre ---
const FS_VELO = `${COMUN}
uniform float uEco; uniform vec3 uLado; out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy); o = vec4(0.0); float z = -13.0; if(rd.z > -0.05 || uOjo.z < z+0.5) return;
  vec3 q = uOjo + rd*((z-uOjo.z)/rd.z); vec2 v = q.xy;
  float env = exp(-dot((v-uLado.xy)*vec2(0.075,0.115), (v-uLado.xy)*vec2(0.075,0.115)))*smoothstep(-11.0, 1.0, v.x-uLado.z)*smoothstep(0.5, 11.0, uOjo.z-z);
  float r = length(v), eco = campana(r-uEco, 0.9)+0.35*campana(r-uEco*0.72, 0.6); eco *= smoothstep(26.0, 10.0, uEco);
  float lejos = smoothstep(24.0, 12.0, r); if(env < 0.004 && eco*lejos < 0.01) return;
  vec3 x = vec3(v*vec2(0.17,0.12), 3.0); vec4 n1 = ruido4(x*1.3+5.0), n2 = ruido4(x*3.1+n1.yzw);
  x += (n1.xyz-0.5)*0.8+(n2.xyz-0.5)*0.25;
  float c = crestas(x*2.2+uT*0.002, uCalidad > 0 ? 5 : 3), n = fbm(x*1.6+9.0, uCalidad > 0 ? 3 : 2), veta = smoothstep(0.30, 0.62, n);
  float gas = pow(smoothstep(0.22,0.82,c), 1.7)*veta + 0.16*veta*veta;
  vec3 col = mix(vec3(0.70,0.022,0.060), vec3(0.15,0.045,0.50), smoothstep(0.36,0.64,n1.y+0.03*(v.y+3.0)));
  col = mix(col, vec3(1.0,0.16,0.13), 0.5*smoothstep(0.55,0.85,c)*veta);
  float calma = uRes.x < uRes.y ? mix(0.25, 1.0, smoothstep(0.22, 0.56, gl_FragCoord.y/uRes.y)) : 1.0;   // en vertical, el texto va debajo
  o = vec4(calma*col*gas*env*0.62 + vec3(0.20,0.30,0.95)*eco*lejos*pow(smoothstep(0.34,0.80,c),1.6)*0.13, 0.0);
}`;

// --- La supernova: el rayo cruza las cuatro superficies (por delante y por detrás) y lee el hilo justo donde las corta ---
const FS_CASCARA = `${COMUN}
uniform sampler2D uAltura, uHilo; uniform float uR, uAbre, uTuerce, uGan, uDentro; out vec4 o;
vec2 octa(vec3 d, float n){ vec3 e = d/(abs(d.x)+abs(d.y)+abs(d.z)); if(e.z < 0.0) e.xy = (1.0-abs(e.yx))*vec2(e.x<0.0?-1.0:1.0, e.y<0.0?-1.0:1.0); return (0.5+(e.xy*0.5+0.5)*(n-1.0))/n; }
vec3 tuerce(vec3 q, float r){ float a = uTuerce*(1.25-r); return vec3(mat2(1.0-a*a*0.5, a, -a, 1.0-a*a*0.5)*q.xy, q.z)/r; }
const vec3 TINTE[4] = vec3[4](vec3(1.0,0.035,0.055), vec3(0.05,0.62,0.42), vec3(0.17,0.19,0.95), vec3(1.15,0.48,0.10));
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo/uR; o = vec4(0.0);
  vec2 k = cortaEsfera(ro, rd, vec3(0.0), RB); k.x = max(k.x, 0.02); if(k.y <= k.x) return;
  float b = -dot(ro,rd), h2 = dot(ro,ro)-b*b; vec2 kh = cortaEsfera(ro, rd, vec3(0.0), RA);   // el centro está casi vacío: se salta de una vez
  o.rgb = uDentro*vec3(0.09,0.06,0.50)*exp(-h2*6.0)*smoothstep(-0.4,0.4,b);
  float dt = (uCalidad == 2 ? 0.060 : uCalidad == 1 ? 0.072 : 0.13)*(1.0+0.7*smoothstep(2.6,1.3,length(ro))), t = k.x, r0 = 0.0, T = 1.0, nA = float(textureSize(uAltura,0).x), nH = float(textureSize(uHilo,0).x);
  float hueLod = log2(nH/3.1416*2.0*uFov*max(b, 0.3)/uRes.y)-0.35;
  vec3 F = uFoco >= 0.0 ? LOB[int(uFoco+0.5)] : vec3(0.0), L = vec3(0.0), q0; vec4 hA; bool hay = false;
  for(int i=0;i<44;i++){
    if(t > k.y+dt || T < 0.03) break;
    if(kh.x > 0.0 && t > kh.x && t < kh.y){ t = kh.y; hay = false; }
    vec3 q = ro+rd*t; float r = max(length(q), 0.05); vec4 H = RA+(RB-RA)*textureLod(uAltura, octa(tuerce(q,r), nA), 0.0);
    vec4 h = r-(0.86+(H-0.86)/uAbre);                                              // al principio la flor está cerrada: sin relieve
    if(hay) for(int j=0;j<4;j++){
      if((hA[j] > 0.0) == (h[j] > 0.0)) continue;
      vec3 x = mix(q0, q, hA[j]/(hA[j]-h[j])); float rx = length(x);
      float c = textureLod(uHilo, octa(tuerce(x,rx), nH), hueLod)[j]; c *= c;
      float canto = min(length(q-q0)/abs(h[j]-hA[j]), 3.0), luz = 1.0;             // de canto se ve más gas: borde encendido
      if(uFocoK > 0.0){ float f = smoothstep(0.70, 0.93, dot(x/rx,F)); luz = mix(1.0, mix(0.27, 3.6, f), uFocoK); }
      vec3 em = TINTE[j]*c + vec3(1.0,0.45,0.36)*c*c*c*0.55;
      L += T*em*luz*(0.45+0.55*canto)*mix(0.40, 1.15, smoothstep(0.6,-0.6, dot(x,rd)));   // la mitad del fondo, más apagada: se lee el volumen
      T *= exp(-c*0.9);
    }
    hay = true; hA = h; q0 = q; t += dt;
  }
  o.rgb += L*uGan;
}`;
const FS_AMPLIA = `uniform sampler2D uTex; out vec4 o; void main(){ o = texture(uTex, gl_FragCoord.xy/uRes); }`;

// --- Pilares: se avanza a saltos con la distancia horneada y se integra solo el borde ---
const FS_PILARES = `${COMUN}
uniform sampler3D uPilar; uniform vec4 uSitio; uniform float uGiroP, uLuzSN, uNace, uBrilla; uniform vec3 uCab; out vec4 o;
vec3 gira(vec3 v){ v.xz = rot(uGiroP)*v.xz; return v; }
vec4 lee(vec3 q){ return textureLod(uPilar, q/(2.0*MED)+0.5, 0.0); }
void main(){
  vec3 rd = gira(rayo(gl_FragCoord.xy)), ro = gira(uOjo-uSitio.xyz)/uSitio.w, inv = 1.0/rd, a = (-MED-ro)*inv, b = (MED-ro)*inv, mn = min(a,b), mx = max(a,b);
  float t = max(max(max(mn.x,mn.y),mn.z), 0.12), t1 = min(min(mx.x,mx.y),mx.z); o = vec4(0.0); if(t1 <= t) return;
  vec3 sn = gira(-uSitio.xyz)/uSitio.w; float T = 1.0, n = trama(), fino = uCalidad == 2 ? 0.030 : uCalidad == 1 ? 0.045 : 0.085; vec3 L = vec3(0.0);
  int pasos = uCalidad == 2 ? 52 : uCalidad == 1 ? 38 : 24; float dt = fino*n; t += dt;
  for(int i=0;i<pasos;i++){
    if(t > t1 || T < 0.02) break;
    vec3 q = ro+rd*t; vec4 D = lee(q); float d = D.r-0.25; if(D.r > 0.97) d = max(d, D.a*3.0);
    if(d > 0.30){ t += d*0.72; continue; }
    dt = max(fino, d*0.45); if(d > 0.17 && D.b < 0.10){ t += dt; continue; }      // aún no hay nada que iluminar
    float pie = smoothstep(-4.5, -2.6, q.y);                                       // el pie se disuelve en negro
    vec3 lu = normalize(sn-q);
    float det = ruido(q*7.0+D.g*2.0), dd = d+(det-0.5)*0.11; if(uCalidad > 0) dd += (ruido(q*17.0)-0.5)*0.045;
    float dens = smoothstep(0.035, -0.075, dd);
    float l1 = lee(q+lu*0.20).r-0.25, l2 = lee(q+lu*0.55).r-0.25;
    float luz = smoothstep(-0.10, 0.17, l1)*smoothstep(-0.12, 0.30, l2);           // sombra propia hacia la supernova
    float frente = campana(dd-0.03, 0.050);                                        // piel ionizada: manda la cara que mira a la supernova
    vec3 nor = vec3(lee(q+vec3(0.12,0,0)).r, lee(q+vec3(0,0.12,0)).r, lee(q+vec3(0,0,0.12)).r)-D.r; float cara = dot(nor, lu)/(length(nor)+0.01);
    luz *= (0.16+0.84*smoothstep(-0.35,0.8,cara))*exp(-max(uCab.y-q.y,0.0)*0.24)*1.45;
    vec3 v = q-uCab; float cuna = uNace*exp(-dot(v,v)*5.0);                         // la estrella que nace calienta su capullo
    vec3 em = vec3(1.0,0.085,0.085)*frente*luz*3.0 + vec3(1.0,0.42,0.33)*frente*luz*luz*luz*2.2 + vec3(0.24,0.07,0.75)*D.b*luz*0.9
            + vec3(1.0,0.16,0.10)*cuna*(dens*1.6+frente*2.0+0.10)*(0.4+D.g) + vec3(0.020,0.006,0.022)*dens*(0.3+D.g);
    float sig = dens*17.0 + D.b*0.5, s = exp(-sig*dt*pie);
    L += T*em*uBrilla*dt*pie; T *= s; t += dt;
  }
  o = vec4(L, 1.0-T);
}`;

// --- Fragmentos con estela radial: cada nudo viaja en línea recta desde el centro ---
const VS_NUDO = `${COMUN}
uniform float uR, uSale; out vec2 vQ; flat out vec3 vCol;
void main(){
  uint id = uint(gl_InstanceID)*5u+90u; vec3 h = h3(id), g = h3(id+1u); int l = gl_InstanceID%5; bool suelto = g.x > 0.72;
  vec3 d = suelto ? enEsfera(id+2u) : normalize(LOB[l]+(enEsfera(id+2u))*0.62*sqrt(h.z));
  float cerca = suelto ? 0.0 : smoothstep(0.75,1.0,dot(d,LOB[l])), v = 0.62+0.24*h.x+cerca*0.26+0.14*h.y*h.x;
  vec4 a = proyectar(d*uR*v), b = proyectar(d*uR*v*(0.94-0.09*g.z)); vec2 e = esquina(), asp = vec2(uRes.x/uRes.y,1.0);
  vec2 A = a.xy/a.w*asp, B = b.xy/b.w*asp, dir = A-B; float len = length(dir); dir = len > 1e-5 ? dir/len : vec2(1.0,0.0);
  float w = max(0.008*(0.5+h.y)*uR/5.0*(uRes.y/(2.0*uFov*a.w)), 0.62+0.4*h.y)*2.0/uRes.y*1.5;
  vec2 P = mix(B-dir*w, A+dir*w, e.x*0.5+0.5)+vec2(-dir.y,dir.x)*w*e.y;
  gl_Position = a.z > 0.0 && b.z > 0.0 ? vec4(P/asp, 0.0, 1.0) : vec4(2.0,2.0,2.0,1.0);
  vQ = vec2(e.x*0.5+0.5, e.y);
  vec3 c = g.y < 0.52 ? vec3(1.0,0.07,0.08) : g.y < 0.66 ? vec3(1.1,0.50,0.14) : g.y < 0.92 ? vec3(0.24,0.36,1.2) : vec3(0.10,0.80,0.52);
  float f = suelto || abs(uFoco-float(l)) > 0.5 ? 0.0 : 1.0;
  vCol = c*(0.10+1.5*h.y*h.y*h.y*h.y)*uSale*mix(1.0, mix(0.35,3.0,f), uFoco >= 0.0 ? uFocoK : 0.0)*mix(0.6,1.1,smoothstep(-0.6,0.6,dot(d,-uBase[2])));
}`;
const FS_NUDO = `in vec2 vQ; flat in vec3 vCol; out vec4 o; void main(){ float x = vQ.x; o = vec4(vCol*exp(-vQ.y*vQ.y*3.2)*(x*x*0.55+1.3*campana_(x))*smoothstep(1.0,0.96,x), 0.0); }`.replace('campana_(x)', 'exp(-(x-0.93)*(x-0.93)*420.0)');

// --- Galaxias en interacción: posiciones de la simulación, entre dos instantáneas ---
const ANCHO = 128, FOTOS = 10;
const VS_GAL = `${COMUN}
uniform sampler2D uMarea; uniform float uFila, uTiempo, uLejos, uPar, uGas; uniform vec3 uGal; uniform mat3 uOrienta;
out vec2 vQ; flat out vec3 vCol;
vec4 sitio(int f){ return texelFetch(uMarea, ivec2(gl_InstanceID%${ANCHO}, gl_InstanceID/${ANCHO}+f*int(uFila)), 0); }
void main(){
  float tt = clamp(uTiempo, 0.0, ${(FOTOS - 1).toFixed(1)}-0.001); int f = int(tt); vec4 a = sitio(f), b = sitio(f+1); vec3 h = h3(uint(gl_InstanceID)*3u+7u);
  vec3 q = mix(a.xyz, b.xyz, fract(tt)); vec4 c = proyectar(uGal+uOrienta*q); vec2 e = esquina();
  bool dos = a.w > 1.5; float r0 = dos ? a.w-2.0 : a.w; bool gas = uGas > 0.5;
  float px = gas ? max(uLejos*0.17*(0.5+h.y)*pxPorUnidad(uGal), 2.0) : 0.85+1.0*h.y*h.y*h.y; px = min(px, uRes.y*0.05);
  gl_Position = c.z > 0.0 ? vec4(c.xy+e*px*2.0/uRes*c.w, 0.0, c.w) : vec4(2.0,2.0,2.0,1.0); vQ = e*1.7;
  vec3 fuera = dos ? vec3(1.0,0.42,0.34) : vec3(0.26,0.42,1.25), dentro = dos ? vec3(1.15,0.70,0.36) : vec3(1.0,0.74,0.58);
  vec3 col = mix(dentro, fuera, smoothstep(0.25, dos ? 0.62 : 0.60, r0)); if(h.z > 0.955) col = vec3(1.3,0.12,0.26);
  vCol = col*uPar*(dos ? 0.6 : 1.0)*(gas ? 0.050 : 0.09+0.55*h.y*h.y*h.y*h.y);
}`;
const FS_GAL = `in vec2 vQ; flat in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol*max(exp(-dot(vQ,vQ)*1.7)-0.007,0.0), 0.0); }`;

// --- Luces puntuales: la estrella que estalla (y lo que queda de ella), las recién nacidas y los dos bulbos ---
const VS_LUZ = `${COMUN}
uniform vec3 uSitioL; uniform float uRadL, uPxL; out vec2 vQ; flat out float vPx;
void main(){ vec4 c = proyectar(uSitioL); vec2 e = esquina(); float R = min(max(uRadL*pxPorUnidad(uSitioL), uPxL), uRes.y*0.4); vQ = e; vPx = R;
  gl_Position = c.z > 0.0 ? vec4(c.xy+e*R*2.0/uRes*c.w, 0.0, c.w) : vec4(2.0,2.0,2.0,1.0); }`;
const FS_LUZ = `in vec2 vQ; flat in float vPx; uniform vec3 uColL; out vec4 o;
void main(){ float r = length(vQ), px = r*vPx; if(r > 1.0) discard; float f = 1.0-r; f *= f;
  float s = 0.0; for(int i=0;i<2;i++){ vec2 q = vQ*rot(float(i)*PI*0.5+0.35); s += exp(-cuad(abs(q.y)*vPx/0.7))*f*f/(0.08+abs(q.x)*3.0); }
  o = vec4(mix(uColL, vec3(luma(uColL)), 0.5*exp(-px*0.35))*(6.0*exp(-px*px*0.55)+0.05*f*f/(0.02+r*2.0)+0.20*s), 0.0); }`;

// --- Encuentro de marea: dos centros en órbita y miles de estrellas sin masa que los siguen ---
interface Marea { x: Float64Array; v: Float64Array; r0: Float32Array; c: number[]; fotos: Float32Array; paso: number; n: number; filas: number }
const DT = 0.025, INICIO = 205, CADA = 6, PASOS_MAREA = INICIO + CADA * (FOTOS - 1);
function nuevaMarea(n: number): Marea {
  let s = 20261223;
  const azar = () => { s = (s + 0x6d2b79f5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
  const M = 1.6, q = 1.15, nu = -2.05, r = (2 * q) / (1 + Math.cos(nu)), h = Math.sqrt(2 * q * M), vr = (M / h) * Math.sin(nu), vt = h / r, k = 0.9;
  const ex = [Math.cos(nu), Math.sin(nu)], rx = r * ex[0]!, ry = r * ex[1]!, vx = (vr * ex[0]! - vt * ex[1]!) * k, vy = (vr * ex[1]! + vt * ex[0]!) * k, a = 0.6 / M, b = 1 / M;
  const c = [-rx * a, -ry * a, 0, rx * b, ry * b, 0, -vx * a, -vy * a, 0, vx * b, vy * b, 0];
  const m: Marea = { x: new Float64Array(n * 3), v: new Float64Array(n * 3), r0: new Float32Array(n), c, paso: 0, n, filas: Math.ceil(n / ANCHO), fotos: new Float32Array(ANCHO * Math.ceil(n / ANCHO) * FOTOS * 4) };
  for (let i = 0; i < n; i++) {
    const dos = azar() < 0.36, masa = dos ? 0.6 : 1, r0 = dos ? 0.04 + 0.70 * Math.pow(azar(), 0.7) : 0.05 + 1.08 * Math.pow(azar(), 0.62), f = azar() * Math.PI * 2, w = Math.sqrt(masa) / Math.pow(r0 * r0 + 0.03, 0.75);
    const inc = dos ? 0.75 : 0.25, ci = Math.cos(inc), si = Math.sin(inc), gro = (azar() + azar() - 1) * 0.05, o = dos ? 3 : 0;
    const p = [r0 * Math.cos(f), r0 * Math.sin(f), gro], u = [-r0 * w * Math.sin(f), r0 * w * Math.cos(f), 0];
    m.x.set([p[0]! + c[o]!, p[1]! * ci - p[2]! * si + c[o + 1]!, p[1]! * si + p[2]! * ci + c[o + 2]!], i * 3);
    m.v.set([u[0]! + c[o + 6]!, u[1]! * ci + c[o + 7]!, u[1]! * si + c[o + 8]!], i * 3);
    m.r0[i] = r0 + (dos ? 2 : 0);
  }
  return m;
}
function avanzarMarea(m: Marea, pasos: number): boolean {
  const { x, v, c, n } = m;
  for (; pasos > 0 && m.paso <= PASOS_MAREA; pasos--) {
    if (m.paso >= INICIO && (m.paso - INICIO) % CADA === 0) {
      const base = ((m.paso - INICIO) / CADA) * m.filas * ANCHO * 4;
      for (let i = 0; i < n; i++) m.fotos.set([x[i * 3]!, x[i * 3 + 1]!, x[i * 3 + 2]!, m.r0[i]!], base + i * 4);
      if (m.paso === PASOS_MAREA) m.paso++;
    }
    if (m.paso > PASOS_MAREA) break;
    const dx = c[3]! - c[0]!, dy = c[4]! - c[1]!, g = DT / Math.pow(dx * dx + dy * dy + 0.09, 1.5);
    c[6]! += dx * g * 0.6; c[7]! += dy * g * 0.6; c[9]! -= dx * g; c[10]! -= dy * g;
    for (const j of [0, 1, 3, 4]) c[j]! += c[j + 6]! * DT;
    const ax = c[0]!, ay = c[1]!, bx = c[3]!, by = c[4]!;
    for (let i = 0; i < n * 3; i += 3) {
      const X = x[i]!, Y = x[i + 1]!, Z = x[i + 2]!, a1 = ax - X, a2 = ay - Y, b1 = bx - X, b2 = by - Y, ra = a1 * a1 + a2 * a2 + Z * Z + 0.03, rb = b1 * b1 + b2 * b2 + Z * Z + 0.03;
      const ga = DT / (ra * Math.sqrt(ra)), gb = (0.6 * DT) / (rb * Math.sqrt(rb));
      v[i]! += a1 * ga + b1 * gb; v[i + 1]! += a2 * ga + b2 * gb; v[i + 2]! -= Z * (ga + gb);
      x[i] = X + v[i]! * DT; x[i + 1] = Y + v[i + 1]! * DT; x[i + 2] = Z + v[i + 2]! * DT;
    }
    m.paso++;
  }
  return m.paso > PASOS_MAREA;
}

interface Taller {
  p: Record<'flor' | 'pilar' | 'velo' | 'cascara' | 'amplia' | 'pilares' | 'nudo' | 'gal' | 'luz', Programa>;
  tex: WebGLTexture[]; lado: number[]; dim: V3; fbo: WebGLFramebuffer | null; capa: number; marea: Marea; texMarea: WebGLTexture | null;
  mini: { fbo: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number } | null;
}
const talleres = new WeakMap<Pincel, Taller>();
const UNIDAD = 7; // unidad de textura que el motor no usa
const TALLAS: readonly (readonly [V3, number])[] = [[[44, 120, 44], 512], [[60, 164, 60], 768], [[76, 206, 76], 1024]]; // pilar y lado del dibujo de los hilos
const EXTREMOS = (gl: WebGL2RenderingContext, tipo: number) => { for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(tipo, q, v); };

/** Prepara texturas y galaxias por tandas, para no dar un tirón. Devuelve true al terminar. */
function hornear(k: Pincel, h: Taller, calidad: 0 | 1 | 2): boolean {
  const gl = k.gl;
  if (!h.fbo) {
    const [dim, lado] = TALLAS[calidad]!;
    h.dim = dim;
    h.lado = [256, lado];
    h.fbo = gl.createFramebuffer();
    h.tex = [0, 1, 2].map((i) => {
      const t = gl.createTexture()!, tipo = i < 2 ? gl.TEXTURE_2D : gl.TEXTURE_3D;
      gl.activeTexture(gl.TEXTURE0 + UNIDAD);
      gl.bindTexture(tipo, t);
      if (i < 2) gl.texStorage2D(tipo, i ? Math.floor(Math.log2(lado)) + 1 : 1, gl.RGBA8, h.lado[i]!, h.lado[i]!);
      else gl.texStorage3D(tipo, 1, gl.RGBA8, dim[0], dim[1], dim[2]);
      EXTREMOS(gl, tipo);
      return t;
    });
  }
  if (!h.texMarea) {
    if (!avanzarMarea(h.marea, 12)) return false;
    h.texMarea = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, h.texMarea);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, ANCHO, h.marea.filas * FOTOS, 0, gl.RGBA, gl.FLOAT, h.marea.fotos);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
  }
  // Tandas: 0 alturas, 1..8 franjas del dibujo de los hilos, y después las capas del pilar.
  const total = 9 + h.dim[2];
  if (h.capa >= total) return true;
  const previo = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  gl.bindFramebuffer(gl.FRAMEBUFFER, h.fbo);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  for (let tanda = 3; tanda > 0 && h.capa < total; tanda--) {
    const c = h.capa, i = c === 0 ? 0 : c < 9 ? 1 : 2, lado = h.lado[i] ?? 0;
    if (!k.usar(i < 2 ? h.p.flor : h.p.pilar, i < 2 ? { uLado2: lado, uQue: i } : { uDim: h.dim, uCapa: c - 9 })) break;
    if (i < 2) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, h.tex[i]!, 0);
    else gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, h.tex[2]!, 0, c - 9);
    gl.viewport(0, 0, i < 2 ? lado : h.dim[0], i < 2 ? lado : h.dim[1]);
    if (i === 1) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, ((c - 1) * lado) / 8, lado, lado / 8); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    h.capa++;
    if (c === 8) {
      gl.activeTexture(gl.TEXTURE0 + UNIDAD);
      gl.bindTexture(gl.TEXTURE_2D, h.tex[1]!);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, previo);
  gl.viewport(0, 0, k.ancho, k.alto);
  return h.capa >= total;
}
/** Une la textura 3D del pilar (los uniformes de Pincel solo admiten texturas 2D). */
function ligarPilar(k: Pincel, h: Taller) {
  if (!k.usar(h.p.pilares)) return;
  k.gl.activeTexture(k.gl.TEXTURE0 + UNIDAD);
  k.gl.bindTexture(k.gl.TEXTURE_3D, h.tex[2]!);
  k.gl.uniform1i(h.p.pilares.donde.get('uPilar')!.loc, UNIDAD);
}
/** Dibuja en un búfer reducido y lo suma ampliado: el gas es difuso y no necesita todos los píxeles. */
function reducido(k: Pincel, h: Taller, escala: number, pinta: (res: number[]) => void) {
  const gl = k.gl, W = k.ancho, H = k.alto, w = Math.ceil(W * escala), alto = Math.ceil(H * escala);
  const previo = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  if (!h.mini || h.mini.w !== w || h.mini.h !== alto) {
    if (h.mini) { gl.deleteTexture(h.mini.tex); gl.deleteFramebuffer(h.mini.fbo); }
    const tex = gl.createTexture()!, fbo = gl.createFramebuffer()!;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : gl.RGBA8, w, alto);
    EXTREMOS(gl, gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    h.mini = { fbo, tex, w, h: alto };
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, h.mini.fbo);
  gl.viewport(0, 0, w, alto);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  k.ancho = w; k.alto = alto;
  pinta([w, alto]);
  k.ancho = W; k.alto = H;
  gl.bindFramebuffer(gl.FRAMEBUFFER, previo);
  gl.viewport(0, 0, W, H);
  k.pantalla(h.p.amplia, { uTex: h.mini.tex });
}

// Orientación del plano del encuentro respecto a la cámara (columnas) y tamaño de las galaxias.
const TALLA_GAL = 6.6;
const orienta = (rueda: number) => { // rueda: giro en pantalla de la pareja
  const a = 2.2, i = 0.6, ca = Math.cos(a), sa = Math.sin(a), ci = Math.cos(i), si = Math.sin(i), cr = Math.cos(rueda) * TALLA_GAL, sr = Math.sin(rueda) * TALLA_GAL;
  return [[ca, sa * ci, sa * si], [-sa, ca * ci, ca * si], [0, -si, ci]].flatMap(([x, y, z]) => [x! * cr - y! * sr, x! * sr + y! * cr, z! * TALLA_GAL]);
};

export const astro: Astro = {
  id: 'forja',
  radio: 80,
  tono: [[0.16, 0.10, 0.42], [0.42, 0.06, 0.16]],
  tomas: [
    { p: 0, ojo: [-1.4, -0.6, 33], mira: [0, 0, 0], fov: 0.5, giro: -0.04, desvio: [0.28, 0.04], desvioV: [0, 0.4] },
    { p: 0.4, ojo: [-1.0, 0.1, 24.5], mira: [0.1, 0, 0], fov: 0.5, giro: 0.01, desvio: [0.29, 0.04], desvioV: [0, 0.4] },
    { p: 0.7, ojo: [-1.2, 0.9, 18.5], mira: [0, 0, 0], fov: 0.5, giro: 0.04, desvio: [0.30, 0.03], desvioV: [0, 0.4] },
    { p: 1, ojo: [-0.6, 1.3, 14.8], mira: [0, 0, 0], fov: 0.52, giro: 0.02, desvio: [0.30, 0.02], desvioV: [0, 0.4] },
  ],
  preparar(k) {
    talleres.set(k, {
      p: {
        flor: k.programa('forja-flor', null, FS_FLOR), pilar: k.programa('forja-pilar', null, FS_PILAR), velo: k.programa('forja-velo', null, FS_VELO), cascara: k.programa('forja-cascara', null, FS_CASCARA),
        amplia: k.programa('forja-amplia', null, FS_AMPLIA), pilares: k.programa('forja-pilares', null, FS_PILARES), nudo: k.programa('forja-nudo', VS_NUDO, FS_NUDO), gal: k.programa('forja-galaxias', VS_GAL, FS_GAL), luz: k.programa('forja-luz', VS_LUZ, FS_LUZ),
      },
      tex: [], lado: [], dim: [1, 1, 1], fbo: null, capa: 0, marea: nuevaMarea(2100), texMarea: null, mini: null,
    });
  },
  adelantar: (k, calidad) => hornear(k, talleres.get(k)!, calidad),
  dibujar(k, m) {
    const h = talleres.get(k)!, { p } = h;
    if (!h.texMarea || h.capa < 9 + h.dim[2]) return;
    const x = Math.max(0, (m.p - 0.1) / 0.85), R = 0.12 + RADIO_FINAL * (1 - Math.exp(-1.7 * x)) / (1 - Math.exp(-1.7)); // se frena, pero no se para
    const abre = suave(0.12, 0.26, m.p);
    const gal: V3 = m.vertical ? [9, 19, -46] : [24, 14.5, -46];

    // Fondo: galaxias. El gas va al búfer reducido; las estrellas, a tamaño completo.
    const nGal = [500, 1500, 2100][m.calidad]!, nGas = [260, 480, 600][m.calidad]!;
    const datosGal = { uMarea: h.texMarea!, uFila: h.marea.filas, uTiempo: ((m.p + 0.4) / 1.8) * (FOTOS - 1), uLejos: TALLA_GAL, uGal: gal, uOrienta: orienta(m.vertical ? -0.6 : -0.85) };
    k.sellos(p.gal, { ...datosGal, uPar: 2800 / nGal, uGas: 0 }, nGal, 'libre');

    // En medio: contraluz y supernova. El gas, en búfer reducido; los nudos y la estrella, a tamaño completo.
    const viva = 1 - suave(0.12, 0.62, m.p);
    const gas = (uRes: number[]) => {
      k.pantalla(p.velo, { uRes, uEco: 5 + 15 * x, uLado: [5, -6, -2] });
      k.sellos(p.gal, { ...datosGal, uRes, uPar: 600 / nGas, uGas: 1 }, nGas, 'libre');
      if (abre > 0) k.cuerpo(p.cascara, { uRes, uAltura: h.tex[0]!, uHilo: h.tex[1]!, uR: R, uAbre: 1 + 1.6 * (1 - suave(0.12, 0.75, m.p)), uTuerce: 1.1 * (1 - suave(0.1, 1.0, m.p)) + 0.05 * Math.sin(m.t * 0.05), uGan: abre * (0.55 + 0.45 * suave(5, 13, m.dist)) * (1.25 + 1.0 * Math.exp(-3.5 * x)), uDentro: 0.16 * abre }, R * 1.15, [0, 0, 0], 'libre');
    };
    const luces = () => {
      k.sellos(p.nudo, { uR: R, uSale: abre }, abre > 0 ? [80, 320, 520][m.calidad]! : 0, 'libre');
      k.sellos(p.luz, { uSitioL: [0, 0, 0], uColL: [0.35 + 1.3 * viva, 0.42 + 1.25 * viva, 0.7 + 1.5 * viva], uRadL: 0.5 + 2.6 * viva, uPxL: 9 }, 1, 'libre');
    };
    // Cerca: pilares, de lejos a cerca, y la estrella que nace en cada cabeza.
    ligarPilar(k, h);
    const nace = (q: (typeof PILARES)[number]) => suave(q.nace, q.nace + 0.2, m.p);
    const pilares = (uRes: number[]) => {
      for (const q of PILARES) k.cuerpo(p.pilares, { uRes, uSitio: [...q.c, q.e], uGiroP: q.g, uNace: nace(q), uBrilla: 1 - 0.3 * (k.comunes.uFocoK as number), uCab: CABEZA }, MEDIO[1] * 1.13 * q.e, q.c, 'libre');
    };
    luces(); // todo lo que solo suma se puede dibujar en cualquier orden, mientras los pilares vayan después
    if (m.calidad === 0) reducido(k, h, 0.36, (r) => { gas(r); pilares(r); }); // equipos modestos: también los pilares, en el búfer reducido
    else {
      reducido(k, h, 0.5, gas);
      pilares([k.ancho, k.alto]);
    }
    for (const q of PILARES) {
      const n = nace(q), c = Math.cos(q.g), s = Math.sin(q.g);
      const sitio: V3 = [q.c[0] + q.e * (c * CABEZA[0] + s * CABEZA[2]), q.c[1] + q.e * CABEZA[1], q.c[2] + q.e * (-s * CABEZA[0] + c * CABEZA[2])];
      k.sellos(p.luz, { uSitioL: sitio, uColL: [0.9 * n, 0.62 * n, 0.66 * n], uRadL: 0.5, uPxL: 5 }, n > 0 ? 1 : 0, 'libre');
    }
  },
};
