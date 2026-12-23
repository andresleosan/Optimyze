// El punto de partida: el arco de un mundo a contraluz, sus ciudades encendidas y, a lo lejos, un faro dorado.
// Todo es procedural y propio. Técnicas de dominio público: dispersión simple de Rayleigh y Mie con la masa de aire
// de Chapman aproximada, nubes por capas, luces en grafo de celdas. En el sombreador el radio del mundo es 1.
import type { Astro, Momento } from '../nucleo/motor';
import { clamp, mix, smooth } from '../nucleo/tiempo';
import { cruz, por, punto, suma, unidad, type V3 } from '../nucleo/mate';
import type { Pincel, Programa } from '../nucleo/pincel';
import type { Toma } from '../nucleo/recorrido';

const R = 30; // radio del mundo
const AIRE = 1.031; // techo de la atmósfera, en radios
const G = Math.PI / 180;
// Aire: altura de escala y profundidad óptica vertical de las moléculas (rojo, verde, azul), la bruma y el ozono.
const HR = 0.0042, HM = 0.0015;
const TR = [0.062, 0.15, 0.365], TM = 0.022, TO = [0.022, 0.062, 0.004];

/** Tabla con la luz del sol que atraviesa el aire, por altura (v) y altura del sol sobre el horizonte propio (u). */
function tablaSol(gl: WebGL2RenderingContext): WebGLTexture {
  const w = 192, h = 48, d = new Float32Array(w * h * 4);
  // Masa de aire hasta el espacio (Chapman aproximada); bajo el horizonte crece sin corte y hace de sombra del mundo.
  const masa = (r: number, mu: number, H: number) => {
    const c = Math.sqrt((Math.PI / 2) * (r / H)), e = Math.exp((1 - r) / H), m = c / ((c - 1) * Math.abs(mu) + 1);
    if (mu >= 0) return e * m;
    const r0 = r * Math.sqrt(1 - mu * mu);
    return 2 * Math.sqrt((Math.PI / 2) * (r0 / H)) * Math.exp(Math.min((1 - r0) / H, 30)) - e * m;
  };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const r = 1 + (AIRE - 1) * ((j + 0.5) / h) ** 2, mu = ((i + 0.5) / w - 0.5) / 2 - Math.sqrt(1 - 1 / (r * r));
    const r0 = r * Math.sqrt(1 - mu * mu), oz = 1 / Math.sqrt(Math.max(1 - (r0 / 1.016) ** 2, 0.012));
    for (let c = 0; c < 3; c++) d[(j * w + i) * 4 + c] = Math.exp(-TR[c]! * masa(r, mu, HR) - TM * 1.1 * masa(r, mu, HM) - TO[c]! * oz);
  }
  const t = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, d);
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
  return t;
}

// Rumbo: el de la escena siguiente, para que el viaje siga hacia el faro sin torcer.
const RUMBO = -21 * G;
const haciaAz = (az: number, el: number): V3 => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
const FRENTE = haciaAz(RUMBO, 0);
const EJE = unidad(cruz(FRENTE, [0, 1, 0])); // el mundo gira sobre él: el suelo viene hacia la cámara
const FARO: V3 = suma(por(haciaAz(RUMBO + 3 * G, -5 * G), 640), [0, R, 0]);

/** Cámara a `h` radios de altura, `pasado` grados más allá de la cumbre; mira a `az` y `el` grados respecto al rumbo. */
const vuelo = (p: number, pasado: number, h: number, az: number, el: number, giro: number, fov: number, desvioV: readonly [number, number]): Toma => {
  const a = pasado * G;
  const ojo = por(suma(por(FRENTE, Math.sin(a)), [0, Math.cos(a), 0]), R * (1 + h));
  return { p, ojo, mira: suma(ojo, por(haciaAz(RUMBO + az * G, el * G), 40)), fov, giro, desvioV };
};

const GLSL_AIRE = `
out vec4 o;
uniform vec3 uSol, uLuna, uFaro, uEje, uFrente; uniform mat3 uSuelo, uBajas, uAltas; uniform float uSolE;
const float HR = ${HR}, HM = ${HM}, TOPE = ${AIRE.toFixed(3)}, NUBE = 1.0034, CIRRO = 1.0092;
const vec3 BR = vec3(${TR})/HR, BM = vec3(${TM})/HM;
const vec3 SITIO = vec3(25.9,9.7,29.6);                               // qué costa se sobrevuela (elegida en un mapa)
const vec3 LUNA = vec3(0.24,0.43,0.95), ORO = vec3(1.0,0.56,0.15);

uniform sampler2D uTabla;
vec3 solEn(float r, float mu){                                       // luz del sol que llega a un punto (tabla de tablaSol())
  float h = clamp(r-1.0, 0.0, TOPE-1.0), x = mu + sqrt(1.0-1.0/((1.0+h)*(1.0+h)));
  return texture(uTabla, vec2(0.5+x*2.0, sqrt(h/(TOPE-1.0)))).rgb;
}
// Rayo del píxel y aire que atraviesa: dispersión simple, integrada con pocos pasos
vec3 rd, ro, Tv, aire; float tm, b2, tSuelo, fM; bool suelo;
void prepararRayo(){
  rd = rayo(gl_FragCoord.xy); ro = uOjo/${R.toFixed(1)};
  vec2 at = cortaEsfera(ro, rd, vec3(0), TOPE), su = cortaEsfera(ro, rd, vec3(0), 1.0);
  if(at.y <= 0.0) discard;
  tm = -dot(ro, rd); b2 = dot(ro,ro)-tm*tm;                          // punto más cercano al centro
  suelo = su.x > 0.0; tSuelo = su.x;
  float t0 = max(at.x, 0.0), t1 = suelo ? su.x : at.y;
  int N = uCalidad == 2 ? 14 : uCalidad == 1 ? 10 : 4; if(suelo) N = (N*2+1)/3;
  float dt = (t1-t0)/float(N), mu0 = dot(rd, uSol);
  vec3 sR = vec3(0), sM = vec3(0), sA = vec3(0); float oR = 0.0, oM = 0.0;
  for(int i=0;i<N;i++){
    vec3 q = ro + rd*(t0+(float(i)+0.5)*dt); float r = length(q), h = max(r-1.0, 0.0), mu = dot(q, uSol)/r;
    float dR = exp(-h/HR)*dt, dM = exp(-h/HM)*dt;
    vec3 vis = exp(-BR*(oR+dR*0.5) - BM*1.1*(oM+dM*0.5)), T = vis*solEn(r, mu);
    sR += T*dR; sM += T*dM; oR += dR; oM += dM;
    sA += vis*dR*(0.05*smoothstep(-0.17, 0.10, mu) + 0.0004);        // rebotes: el azul que queda tras ponerse el sol
  }
  Tv = exp(-BR*oR - BM*1.1*oM);
  float g = 0.78, fB = 1.0+g*g-2.0*g*mu0; fM = 0.119*(1.0-g*g)*(1.0+mu0*mu0)/((2.0+g*g)*fB*sqrt(fB));
  aire = uSolE*(sR*BR*0.0597*(1.0+mu0*mu0) + sM*BM*fM + sA*BR*vec3(0.50,0.52,1.0));
}
// Luminiscencia nocturna: un hilo verde dorado sobre el limbo, como en las fotos orbitales
vec4 revelar(vec3 col, float a){
  float bb = sqrt(max(b2, 0.0)), x = (bb-1.0240)/0.0030;
  if(tm > 0.0 && !suelo) col += vec3(0.10,0.17,0.075)*0.060*(x > 0.0 ? exp(-x*x) : exp(-x*x*0.10)*0.55+0.45*exp(-x*x))*smoothstep(0.9965, 1.004, bb);
  float trama = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))))-0.5;
  return vec4(max(col*(1.0+trama*0.02), 0.0), max(a, 1.0-dot(Tv, vec3(0.34,0.33,0.33))));
}
`;
const FS_AIRE = GLSL_AIRE + `void main(){ prepararRayo(); o = revelar(aire, 0.0); }`;

const FS_MUNDO = GLSL_AIRE + `
// fbm que se detiene en el tamaño del píxel (fp, en unidades del mundo)
float fbmL(vec3 x, float f, float fp, int oct){
  float s = 0.0, a = 0.5; x *= f;
  for(int i=0;i<9;i++){ if(i >= oct) { s += a; break; } float w = clamp(1.6-3.2*f*fp, 0.0, 1.0); if(w <= 0.0){ s += a; break; }
    s += a*mix(0.5, ruido(x), w); x = x.yzx*2.03+vec3(11.3,7.7,3.1); f *= 2.03; a *= 0.5; }
  return s;
}
float relieve(vec3 q, float fp, int oct){ return fbmL(q + (ruido4(q*4.0).xyz-0.5)*0.11, 5.2, fp, oct); }

float gCob;                                                          // cobertura barata, para el nivel bajo
vec3 dominioNube(vec3 q){ vec4 n = ruido4(q*6.0+9.0); gCob = n.w; return q + (n.xyz-0.5)*0.075; }
// Nubes bajas: masas grandes de ruido y, encima, lóbulos de coliflor
float nubes(vec3 q, float fp, int oct){
  float cob = gCob; if(uCalidad > 0){ vec4 b = ruido4(q*4.3+21.0); cob = b.x*0.7+b.y*0.3; } cob = smoothstep(0.25, 0.75, cob); float f = 15.0, a = 0.42, s = 0.0; vec3 x = q*f;
  for(int i=0;i<8;i++){ float w = i < oct ? clamp(1.6-3.2*f*fp, 0.0, 1.0) : 0.0; if(w <= 0.0){ s += a*1.25; break; }
    float n = ruido(x); if(i > 0) n = abs(n*2.0-1.0)*1.25+0.10; s += a*mix(0.5, n, w); x = x.yzx*2.13+vec3(11.3,7.7,3.1); f *= 2.13; a *= 0.60; }
  float d = clamp((s-mix(0.74, 0.39, cob))*2.3, 0.0, 1.0); return d*(1.6-0.6*d)*0.98;
}
float cirros(vec3 q, float fp, int oct){
  vec3 w = q + (ruido4(q*3.0+5.0).xyz-0.5)*0.12;
  return smoothstep(0.47, 0.82, fbmL(w*vec3(1.0,1.0,3.4), 7.0, fp, oct));
}

// Ciudades: nudos en celdas unidos por carreteras. Devuelve (red, focos).
vec2 nudo(ivec2 c){ uint h = pcg(uint(c.x+4096) + uint(c.y+4096)*8191u); return vec2(float(h&1023u), float((h>>10)&1023u))/1023.0; }
float tramo(vec2 p, vec2 a, vec2 b, float w){ vec2 d = b-a; float k = clamp(dot(p-a,d)/dot(d,d), 0.0, 1.0); float e = length(p-a-d*k); float l = length(d);
  return smoothstep(1.55, 0.7, l)*w/(w+e*e*6.0/w)*(0.35+0.65*abs(k*2.0-1.0)); }
vec2 red(vec2 p, float ancho){
  ivec2 c = ivec2(floor(p)); vec2 f = fract(p); vec2 n[9]; float luz = 0.0, foco = 0.0;
  for(int i=0;i<9;i++){ ivec2 g = ivec2(i%3-1, i/3-1); vec2 a = nudo(c+g); n[i] = vec2(g) + 0.12 + 0.76*a;
    float m = fract(a.x*17.3+a.y*31.7); m *= m*m; float d = length(f-n[i]); float k = d*(16.0-9.0*m); if(uCalidad == 0){ k = max(1.0-k*0.2, 0.0); k *= k; foco += (0.10+m)*k*k; } else foco += (0.10+m)*exp(-k); }
  for(int i=0;i<9;i++) if(i != 4 && (uCalidad > 0 || (i&1) == 1)) luz = max(luz, tramo(f, n[4], n[i], ancho));
  if(uCalidad > 0) luz = max(luz, max(max(tramo(f,n[1],n[3],ancho), tramo(f,n[1],n[5],ancho)), max(tramo(f,n[7],n[3],ancho), tramo(f,n[7],n[5],ancho))));
  return vec2(luz, foco);
}

vec3 pendiente(float h, vec3 P, vec3 n){                             // gradiente de h sobre la superficie, desde la pantalla
  vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, n), b = cross(n, dx); float det = dot(dx, a);
  vec3 g = (a*dFdx(h) + b*dFdy(h))*sign(det)/max(abs(det), 1e-12); float l = length(g); return g*min(1.0, 700.0/max(l, 1e-6));
}
void main(){
  prepararRayo();
  // --- suelo y capas de nubes ---
  float ts = suelo ? tSuelo : tm, px = 2.0*uFov/uRes.y;
  vec3 P = ro+rd*ts, n = normalize(P), Pc = P, nc = n; float den = 0.0, e = 0.0, fp = 1.0, cosv = 0.0; float somN = 0.0; vec3 q = n, dq = n;
  bool bajo = b2 < NUBE*NUBE;
  if(bajo){
    cosv = max(dot(n,-rd), 0.0); fp = ts*px/sqrt(max(cosv, 0.02));
    q = uSuelo*n;
    if(suelo) e = relieve(q + SITIO, fp, uCalidad == 2 ? 8 : uCalidad == 1 ? 7 : 3);
    vec2 cn = cortaEsfera(ro, rd, vec3(0), NUBE); Pc = ro+rd*cn.x; nc = normalize(Pc);
    dq = dominioNube(uBajas*nc);
    den = nubes(dq, cn.x*px/sqrt(max(dot(nc,-rd), 0.03)), uCalidad == 2 ? 7 : uCalidad == 1 ? 6 : 3);
    if(uCalidad > 0) somN = den - nubes(dq + uSuelo*uLuna*0.0038, max(fp, 0.0016), 6);
  }
  // El relieve sale de las derivadas en pantalla: no cuesta otra muestra de ruido.
  vec3 gE = pendiente(e, P, n);
  vec3 col = vec3(0); float a = 0.0;
  if(bajo){
    float muS = dot(n, uSol), noche = smoothstep(0.03, -0.07, muS);
    vec3 luzSol = sqrt(solEn(1.0, muS))*uSolE;                     // raíz: el alba llega más lejos que en la realidad
    vec3 crep = uSolE*mix(vec3(0.010,0.018,0.046), vec3(0.085,0.034,0.020), smoothstep(-0.09, 0.02, muS))*smoothstep(-0.20, 0.03, muS);
    vec3 dF = normalize(uFaro - n), urbe = vec3(0), luces = vec3(0); float lunaK = 0.12+0.88*smoothstep(0.0, 0.34, cosv);  // cerca del limbo manda el alba
    if(suelo){
      float mar = 0.485, orilla = max(0.004, fp*2.5), tierra = smoothstep(mar-orilla, mar+orilla, e), alt = max(e-mar, 0.0);
      vec4 v = ruido4((q+SITIO)*9.0+3.0);
      vec3 alb = mix(vec3(0.030,0.062,0.050), vec3(0.150,0.105,0.070), smoothstep(0.42, 0.66, v.x*0.7+v.y*0.3));
      alb = mix(alb, vec3(0.13,0.12,0.12), smoothstep(0.05, 0.11, alt)); alb = mix(alb, vec3(0.75,0.80,0.90), smoothstep(0.13, 0.18, alt+0.02*v.z));
      float somb = 1.0 - 0.80*(uCalidad > 0 ? nubes(dominioNube(uBajas*normalize(n + uLuna*0.008)), max(fp, 0.004), 3) : den);
      vec3 nE = normalize(n - gE*0.09);
      vec3 seco = alb*(LUNA*lunaK*0.34*max(dot(nE, uLuna), 0.0)*somb + luzSol*max(dot(nE,uSol), 0.0)*0.32 + crep);
      // Mar: casi negro, con el brillo de la luna, del faro y del sol sobre las olas
      float f1 = 1.0-cosv, f2 = f1*f1, fres = 0.02+0.98*f2*f2*f1;
      vec3 agua = vec3(0.0016,0.0065,0.0150)*(0.4+somb*0.6) + crep*fres*1.6;
      if(uCalidad > 0){
        vec3 ola = normalize(n + (ruido4(q*420.0+uT*0.05).xyz-0.5)*0.05*clamp(1.4-fp*420.0, 0.0, 1.0));
        agua += LUNA*0.16*pow(max(dot(ola,normalize(uLuna-rd)),0.0), 60.0)*somb
          + luzSol*(0.05+fres)*pow(max(dot(ola,normalize(uSol-rd)),0.0), 500.0)*7.0*smoothstep(-0.02, 0.01, muS)
          + ORO*0.5*(0.05+fres)*pow(max(dot(ola,normalize(dF-rd)),0.0), 700.0)*somb;
      }
      agua += vec3(0.003,0.014,0.017)*smoothstep(mar-0.026, mar, e)*somb;   // plataforma costera
      col = mix(agua, seco, tierra);
      // Ciudades
      vec2 m = vec2(asin(clamp(dot(q,uEje),-1.0,1.0)), atan(dot(q,uFrente), q.y)) + (v.zw-0.5)*0.03;
      float gente = smoothstep(0.36, 0.62, v.y*0.55+v.w*0.45)*tierra*smoothstep(0.13, 0.03, alt)*(0.60+0.40*smoothstep(0.06, 0.0, alt));
      if(gente*noche > 0.002){
        vec2 r1 = red(m*24.0, max(0.018, fp*24.0*0.8));
        float luz = r1.x*0.30 + r1.y*1.5;
        if(uCalidad > 0){ vec2 r2 = red(m*118.0+7.0, max(0.05, fp*118.0*0.8)); luz += (r2.x*0.8+r2.y*1.6)*(0.10+r1.y*1.6+r1.x*0.25)*clamp(1.5-fp*118.0, 0.25, 1.0); }
        float fino = clamp(1.6-fp*1500.0, 0.0, 1.0); if(fino > 0.0){ vec2 gr = rot(0.6)*m*1500.0; vec2 nu = nudo(ivec2(floor(gr))); float ch = nu.x; vec2 gf = fract(gr)-0.5-(nu.yx-0.5)*0.7;
        luz *= mix(1.0, 3.4*ch*ch*exp(-dot(gf,gf)*6.0)*1.5, fino*0.85); }
        luces = mix(vec3(1.0,0.50,0.15), vec3(1.0,0.78,0.46), clamp(luz*0.8, 0.0, 1.0))*luz*gente*noche*2.8;
        urbe = vec3(1.0,0.42,0.12)*(0.03+0.22*r1.y)*gente*noche;           // tiñe las nubes por debajo
      }
      a = 1.0;
    }
    // Nubes: relieve hacia la luna, borde dorado a contraluz
    float muC = dot(nc, uSol), rel = clamp(0.62+somN*1.9, 0.10, 1.7); vec3 solC = uCalidad == 0 ? luzSol : sqrt(solEn(NUBE, muC))*uSolE;
    vec3 cN = LUNA*lunaK*0.95*max(dot(nc, uLuna)+0.05, 0.0)*rel*(0.30+0.70*den) + crep*1.6 + urbe
      + solC*(1.5*max(muC+0.12, 0.0)*rel + 0.45*fM*(1.0-0.6*den*den)) + ORO*0.012*pow(max(dot(rd,dF),0.0), 6.0);
    float aN = 1.0-exp(-den*3.2);
    if(!suelo) aN *= smoothstep(0.0, 0.004, NUBE*NUBE-b2)*0.6;
    col = mix(col, cN, aN*0.97) + luces*(1.0-0.85*aN); a = max(a, aN);
  }
  if(uCalidad > 0 && b2 < CIRRO*CIRRO){                              // nubes altas: el nivel bajo prescinde de ellas
    vec2 ci = cortaEsfera(ro, rd, vec3(0), CIRRO);
    vec3 na = normalize(ro+rd*ci.x), qa = uAltas*na;
    float cv = max(dot(na,-rd), 0.0), fpa = ci.x*px/sqrt(max(cv, 0.03)), muA = dot(na, uSol);
    float d = cirros(qa, fpa, uCalidad == 2 ? 5 : 4), aC = 1.0-exp(-d*0.45/max(cv, 0.25));
    vec3 cC = LUNA*(0.02+0.055*smoothstep(0.0, 0.34, cv))*max(dot(na,uLuna),0.0) + solEn(CIRRO, muA)*uSolE*(0.020+0.16*fM) + uSolE*vec3(0.010,0.012,0.022)*smoothstep(-0.18, 0.04, muA);
    aC *= smoothstep(0.0, 0.004, CIRRO*CIRRO-b2);
    col = mix(col, cC, aC); a = max(a, aC);
  }
  col = col*Tv + aire;
  o = revelar(col, a);
}`;

// Cinta que cubre en pantalla la franja entre dos esferas (radios uBordes) vistas desde cerca; con uBordes.x = 0, desde
// abajo del todo. El borde sale de cortar el cono de cada esfera con cada columna: así no se sombrea el cielo vacío.
const VS_FRANJA = `
uniform vec2 uBordes;
float borde(float X, float rho){
  vec3 c = -normalize(uOjo)*uBase; float d2 = dot(uOjo,uOjo)/${(R * R).toFixed(1)}, k = 1.0-rho*rho/d2, m = c.x*X+c.z;
  float A = c.y*c.y-k, B = c.y*m, C = m*m-k*(X*X+1.0), D = sqrt(max(B*B-A*C, 0.0)), y1 = (-B+D)/A, y2 = (-B-D)/A;
  return m+c.y*y1 > 0.0 ? y1 : y2;
}
void main(){
  float x = float(gl_VertexID>>1)/64.0*2.0-1.0, asp = uRes.x/uRes.y, X = (x*asp-uDesvio.x)*uFov;
  float rho = (gl_VertexID&1) == 0 ? uBordes.x : uBordes.y;
  gl_Position = vec4(x, rho == 0.0 ? -1.0 : clamp(borde(X, rho)/uFov+uDesvio.y, -1.0, 1.0), 0.0, 1.0);
}`;

// Aurora: cortinas de verdad (cintas) alrededor de un polo, cortadas por el mundo.
const VS_AURORA = `
uniform vec3 uPolo; out vec2 vQ; out float vI;
vec4 n, m;
vec3 pie(float an, float c){                                         // por dónde pasa la cortina
  vec3 e1 = normalize(cross(uPolo, vec3(0.31,0.2,0.93))), e2 = cross(uPolo, e1); vec2 d = vec2(cos(an), sin(an));
  n = ruido4(vec3(d*2.2, c*3.7+uT*0.018)); m = ruido4(vec3(d*7.0, c*5.1+uT*0.05));
  float ro = 0.15+0.035*c + (n.x-0.5)*0.13 + (m.x-0.5)*0.035;
  return uPolo*cos(ro) + (e1*d.x+e2*d.y)*sin(ro);
}
void main(){
  float an = float(gl_VertexID>>1)/180.0*TAU, v = float(gl_VertexID&1), c = float(gl_InstanceID);
  vec3 b = pie(an+0.02, c), a = pie(an, c), P = a*mix(1.017, 1.040+0.032*n.y+0.012*m.y, v)*${R.toFixed(1)};
  float canto = abs(dot(normalize(b-a), normalize(P-uOjo)));         // de canto se apaga: no deja un corte recto
  vQ = vec2(an, v); vI = smoothstep(0.30, 0.68, n.z)*(1.0-0.25*c)*smoothstep(0.97, 0.75, canto);
  gl_Position = proyectar(P);
}`;
const FS_AURORA = `
in vec2 vQ; in float vI; out vec4 o;
void main(){
  vec2 c = vec2(cos(vQ.x), sin(vQ.x)); float ry = ruido(vec3(c*34.0, uT*0.12))*0.6+ruido(vec3(c*90.0, 4.0+uT*0.2))*0.4;
  float per = smoothstep(0.0, 0.10, vQ.y)*exp(-vQ.y*3.0)*smoothstep(1.0, 0.7, vQ.y);
  vec3 col = mix(vec3(0.08,0.80,0.42), vec3(0.42,0.16,0.85), smoothstep(0.15, 0.75, vQ.y));
  o = vec4(col*per*vI*(0.25+1.3*ry*ry)*0.40, 0.0);
}`;

// Sol: disco y destello. uVis = parte del disco que asoma.
const VS_LUZ = `
uniform vec3 uPos; uniform float uTam; out vec2 vQ;
void main(){ vec4 c = proyectar(uPos); vec2 e = esquina(); vQ = e*uTam; gl_Position = c.w > 0.0 ? vec4(c.xy/c.w + e*uTam*vec2(uRes.y/uRes.x, 1.0), 0.0, 1.0) : vec4(2.0,2.0,2.0,1.0); }`;
const FS_SOL = `
uniform float uDisco, uFuerza, uCapa; in vec2 vQ; out vec4 o;
void main(){
  float d = length(vQ), px = 2.0/uRes.y; vec3 c;
  if(uCapa < 0.5) c = vec3(1.0,0.80,0.52)*exp(-d*d/(uDisco*uDisco+px*px)*0.9)*34.0;
  else { float s = exp(-abs(vQ.y)/(0.0035+0.004*uFuerza))*exp(-abs(vQ.x)*3.4)*0.9, h = 0.0016/(0.0016+d*d)*0.8+exp(-d*4.5)*0.13;
    c = vec3(1.0,0.58,0.26)*(s+h); }
  o = vec4(c*uFuerza*smoothstep(1.0, 0.55, d/0.9), 0.0);
}`;

// Faro: núcleo, halo y destellos en cruz. vQ en medias alturas de pantalla.
const FS_FARO = `
uniform float uTamF, uFuerza, uLat; in vec2 vQ; out vec4 o;
void main(){
  float s = uTamF, d = length(vQ), px = 2.0/uRes.y; vec2 a = abs(vQ), g = abs(rot(0.7854)*vQ);
  float r = max(s*0.030, px*1.3);
  vec3 c = d < r*3.5 ? vec3(1.0,0.86,0.62)*36.0*exp(-d*d/(r*r)) : vec3(0);
  float w = max(s*0.0060, px*0.75), L = s*(0.92+0.10*uLat);
  // los destellos son finos: solo se calculan cerca de su eje
  if(min(a.x, a.y) < w*14.0){ vec2 k = exp(-a.yx/w*(0.55+0.45*smoothstep(0.0, L, a.xy)*3.0) - a.xy/(L*0.30)); c += vec3(1.0,0.66,0.27)*(k.x*0.85+k.y)*5.0; }
  if(min(g.x, g.y) < w*6.0){ vec2 k = exp(-g.yx/(w*0.8) - g.xy/(L*0.10)); c += vec3(1.0,0.60,0.22)*(k.x+k.y)*1.3; }
  float q = d/s;
  c += vec3(1.0,0.56,0.17)*(0.50*exp(-q*7.5) + 0.085*exp(-q*2.4))*(0.94+0.06*uLat);
  o = vec4(c*uFuerza*smoothstep(1.0, 0.5, d/(s*1.45)), 0.0);
}`;

/** Matriz (por columnas) que gira el mundo sobre EJE. */
const giraMundo = (a: number): number[] => {
  const c = Math.cos(a), s = Math.sin(a), e = EJE;
  return ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).flatMap((v, i) => suma(suma(por(v, c), por(cruz(e, v), s)), por(e, e[i]! * (1 - c))));
};

// El nivel bajo lleva su propia versión, con la calidad fijada: el compilador quita lo que no usa.
type Mundo = Record<'lejos' | 'cerca' | 'aire', Programa>;
const encargar = (k: Pincel, bajo: boolean): Mundo => {
  const f = (fs: string) => (bajo ? fs.replace(/uCalidad/g, '0') : fs);
  return {
    lejos: k.programa('horizonte-lejos', null, f(FS_MUNDO)),
    cerca: k.programa('horizonte-cerca', VS_FRANJA, f(FS_MUNDO)),
    aire: k.programa('horizonte-aire', VS_FRANJA, f(FS_AIRE)),
  };
};

let tabla: WebGLTexture, mundos: [Mundo?, Mundo?], enUso: Mundo, aurora: Programa, sol: Programa, faro: Programa;

export const astro: Astro = {
  id: 'horizonte',
  radio: 660, // el faro está lejos, y es de esta escena
  tono: [[0.30, 0.42, 0.85], [0.62, 0.36, 0.42]],
  tomas: [
    vuelo(0, 2, 0.1, -6, -19, 0.06, 0.5, [-0.15, -0.08]),
    vuelo(0.5, 5, 0.086, -5, -18.5, 0, 0.48, [-0.12, -0.06]),
    vuelo(1, 9, 0.074, -1, -15.5, -0.05, 0.45, [0, 0]),
  ],
  preparar(k: Pincel) {
    tabla = tablaSol(k.gl);
    mundos = [];
    const bajo = k.comunes.uCalidad === 0;
    mundos[bajo ? 0 : 1] = enUso = encargar(k, bajo);
    aurora = k.programa('horizonte-aurora', VS_AURORA, FS_AURORA);
    sol = k.programa('horizonte-sol', VS_LUZ, FS_SOL);
    faro = k.programa('horizonte-faro', VS_LUZ, FS_FARO);
  },
  dibujar(k: Pincel, m: Momento) {
    const { p, t } = m;
    const amanecer = clamp(p);
    const S = haciaAz(RUMBO - 14 * G, (-36 + 6.12 * amanecer ** 1.5) * G);
    const giro = -0.42 * p; // el suelo viene hacia la cámara
    const { ojo } = k.vista;
    // Cuánto asoma el disco: ángulo entre el sol y el limbo
    const D = Math.hypot(...ojo), haciaCentro = Math.acos(clamp(-(ojo[0] * S[0] + ojo[1] * S[1] + ojo[2] * S[2]) / D, -1, 1));
    const limbo = Math.asin(Math.min(1, (R * 1.002) / D)), radioSol = 0.0065;
    const asoma = smooth(clamp((haciaCentro - limbo) / (2 * radioSol) + 0.5)) * smooth(clamp((p - 0.2) / 0.4)) * (1 - smooth(clamp((p - 1.01) / 0.08)));
    const alza: V3 = m.vertical ? [0, 62 * (1 - 0.6 * amanecer), 0] : [0, 0, 0];
    const F = suma(FARO, alza);
    const lat = Math.sin(t * Math.PI * 2 * 0.3);
    const crece = clamp((p + 0.5) / 1.5);
    const tamF = (m.vertical ? 0.62 : 1) * mix(0.20, 0.62, crece * crece) * (p > 1 ? 1 + (p - 1) * 0.8 : 1);
    const fuerzaF = smooth(clamp((p + 0.95) / 0.7)) * (1 - smooth(clamp((p - 1.5) / 0.4)));
    const lejos = suma(ojo, por(S, 500));

    if (asoma > 0) k.sellos(sol, { uPos: lejos, uTam: 0.1, uDisco: radioSol / k.vista.fov, uFuerza: asoma, uCapa: 0 }, 1, 'libre');
    k.sellos(faro, { uPos: F, uTam: tamF * 1.45, uTamF: tamF, uFuerza: fuerzaF * (1 + 0.1 * lat), uLat: lat }, 1, 'libre');
    k.cintas(aurora, { uPolo: haciaAz(RUMBO - 44 * G, 50 * G) }, 180, m.calidad === 0 ? 1 : 3, 'libre');
    // Si cambia el nivel, se sigue con la versión anterior hasta que la nueva compile.
    const pedido = (mundos[m.calidad === 0 ? 0 : 1] ??= encargar(k, m.calidad === 0));
    if (pedido !== enUso && [pedido.lejos, pedido.cerca, pedido.aire].every((q) => k.usar(q))) enUso = pedido;
    const datos = { uTabla: tabla, uSol: S, uLuna: unidad([0.78, 0.48, 0.30]), uFaro: por(F, 1 / R), uEje: EJE, uFrente: FRENTE, uSuelo: giraMundo(giro), uBajas: giraMundo(giro + t * 0.0006), uAltas: giraMundo(giro + t * 0.0004), uSolE: p < 0 ? mix(34, 3.5, smooth(clamp(-p / 0.35))) : mix(34, 15, amanecer) };
    // De cerca (el limbo cruza la pantalla de lado a lado) se dibujan dos franjas ajustadas; de lejos, el globo entero.
    const abajo = punto(ojo, k.vista.ejes[1]) / D, coseno2 = 1 - (R / D) ** 2;
    if (abajo > 0 && abajo * abajo > coseno2 + 0.12) {
      k.cintas(enUso.cerca, { ...datos, uBordes: [0, 1.0092] }, 64, 1, 'libre');
      k.cintas(enUso.aire, { ...datos, uBordes: [1.0092, AIRE] }, 64, 1, 'libre');
    } else k.cuerpo(enUso.lejos, datos, R * AIRE, [0, 0, 0], 'libre');
    if (asoma > 0) k.sellos(sol, { uPos: lejos, uTam: 0.9, uDisco: 0, uFuerza: asoma * 1.6, uCapa: 1 }, 1, 'libre');
  },
};
