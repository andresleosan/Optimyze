// La revelación: se atraviesa el brazo de una galaxia, la vista se abre y resulta ser una entre miles alrededor de un agujero
// negro inmenso. Tres capas de galaxias: la que se cruza (estrellas, nubes y polvo en 3D), cientos cercanas con paralaje
// (sellos con lente por vértice) y miles lejanas por dirección, leídas con el rayo ya curvado.
import { clamp, smooth } from '../nucleo/tiempo';
import type { Astro } from '../nucleo/motor';
import { cruz, por, resta, suma, unidad, type V3 } from '../nucleo/mate';
import type { Malla, Pincel, Programa } from '../nucleo/pincel';
import { GLSL_AGUJERO, baseDisco, tabla } from './_agujero-comun';

const LENTE = 26;
const TOMAS = [
  { p: 0, ojo: [3, 0, 137], mira: [-1.5, 0.4, 118], fov: 0.5, giro: -0.16 },
  { p: 0.12, ojo: [2.2, -1.2, 124], mira: [-0.6, 1.6, 113], fov: 0.54, giro: -0.10 },
  { p: 0.23, ojo: [1.1, 1.0, 116.5], mira: [0.3, 3.7, 110], fov: 0.6, giro: 0.02 },
  { p: 0.33, ojo: [1.0, 3.8, 109.5], mira: [-0.6, 6.2, 98], fov: 0.62, giro: 0.07 },
  { p: 0.42, ojo: [1.8, 5, 101], mira: [0, 0, 20], fov: 0.62, giro: 0.06 },
  { p: 0.7, ojo: [13, -9, 45], fov: 0.46, giro: 0.02, desvio: [0, 0.06] },
  { p: 1, ojo: [2.5, -1.5, 23], fov: 0.215, giro: 0, desvio: [-0.42, 0.12], desvioV: [0, 0.38] },
] as const satisfies Astro['tomas'];

// Normal del disco: en la toma final se ve casi de canto y en diagonal, desde un poco por debajo: así el gas que pasa por
// delante cruza la mitad de arriba de la sombra y la de abajo queda limpia para el texto.
const NORMAL: V3 = (() => {
  const e = unidad(TOMAS[6].ojo), der = unidad(cruz(por(e, -1), [0, 1, 0])), arr = cruz(der, por(e, -1));
  const canto = 0.085, diag = 0.30;
  return suma(por(suma(por(arr, Math.cos(diag)), por(der, -Math.sin(diag))), Math.cos(canto)), por(e, -Math.sin(canto)));
})();

// Cámara de la toma final, para colocar a su alrededor las galaxias grandes.
const FINAL = (() => {
  const o = TOMAS[6].ojo, f = unidad(por(o, -1)), d = unidad(cruz(f, [0, 1, 0]));
  return { uFinO: [...o], uFinB: [...d, ...cruz(d, f), ...f], uFinal: [0, 0, 0, TOMAS[6].fov] };
})();

// Galaxia que se atraviesa: centro y ejes (x, normal, z).
const G0: V3 = [-6, 1, 118];
const G0_BASE = baseDisco([0.12, 0.90, 0.42]);
const G0_R = 17;
// Nidos de estrellas (hidrógeno rosa) a los lados del camino: centro en el mundo y radio.
const NIDOS = ([[-2.2, 3.5, 112, 1.1], [4.0, 3.9, 109, 1.4], [3.9, 0.6, 115.5, 0.9], [-2.4, 6.3, 105, 1.4]] as const).flatMap(([x, y, z, r]) => {
  const q = resta([x, y, z], G0), B = G0_BASE;
  return [0, 3, 6].map((c) => q[0] * B[c]! + q[1] * B[c + 1]! + q[2] * B[c + 2]!).concat(1 / r);
});

// ---------- Galaxias lejanas: rejilla de celdas por dirección ----------
const GLSL_LEJANAS = `
uniform float uVer;                                                            // 0..1: cuántas se ven ya
vec3 matiz(float h, float k){                                                  // de elíptica dorada y roja lejana a espiral azul
  vec3 c = h < 0.30 ? mix(vec3(1.0,0.30,0.10), vec3(1.0,0.66,0.34), h/0.30) : h < 0.55 ? mix(vec3(1.0,0.80,0.58), vec3(0.72,0.84,1.0), (h-0.30)/0.25) : mix(vec3(0.24,0.52,1.0), vec3(0.58,0.32,1.0), (h-0.55)/0.45);
  return c*k;
}
vec3 capaGalaxias(vec2 q, float n, uint id, float pxCelda, float rMax){
  vec2 g = q*n; ivec2 c = ivec2(floor(g)); vec2 f = fract(g);
  uint s = pcg(uint(c.x+512) + uint(c.y+512)*4099u + id*65537u); vec3 h = h3(s);
  float aparece = smoothstep(h.z, h.z+0.12, uVer*1.12); if(aparece <= 0.0) return vec3(0.0);
  uint s2 = pcg(s^0x9e37u); vec4 k = vec4(s2&255u, (s2>>8)&255u, (s2>>16)&255u, s2>>24)/255.0;
  float r0 = mix(0.05, rMax, h.x*h.x*h.x), rad = max(r0, 1.5/pxCelda);
  vec2 e = (f - 0.5 - (vec2(h.y, k.w)-0.5)*(1.0-2.0*rad))/rad;
  if(dot(e,e) > 1.0) return vec3(0.0);
  float a = k.x*TAU, eje = mix(0.20, 1.0, k.y); e = rot(a)*e; e.y /= eje;
  float r = length(e); if(r > 1.0) return vec3(0.0);
  float px = rad*pxCelda, cae = 1.0-r*r; cae *= cae;
  float nucleo = exp(-r*r*mix(9.0, 60.0, smoothstep(2.0, 14.0, px))), luz = r0*r0/(rad*rad);
  vec3 tinte = matiz(k.z, 1.0), col;
  if(px < 5.0 || k.z < 0.34) col = tinte*(exp(-r*4.2)*0.9*cae) + mix(tinte, vec3(1.0,0.9,0.75), 0.5)*nucleo;            // elíptica, o demasiado pequeña
  else {
    float m = k.w < 0.7 ? 2.0 : 3.0, th = atan(e.y, e.x)*(k.x < 0.5 ? 1.0 : -1.0), br = 0.5+0.5*cos(m*(th - 3.1*log(r+0.10)));
    br = mix(0.45, br*br*1.5, smoothstep(0.08, 0.3, r)*smoothstep(5.0, 10.0, px));
    col = tinte*br*exp(-r*2.7)*cae*0.95 + vec3(1.0,0.80,0.55)*(nucleo + 0.35*exp(-r*9.0));
  }
  return col*luz*aparece*mix(0.35, 1.25, h.y*h.y)/mix(0.75, 1.0, eje);
}
vec3 lejanas(vec3 d){
  vec3 a = abs(d); vec2 uv; uint cara;
  if(a.x>=a.y && a.x>=a.z){ uv = d.yz/a.x; cara = d.x>0.0?0u:1u; }
  else if(a.y>=a.z){ uv = d.zx/a.y; cara = d.y>0.0?2u:3u; }
  else { uv = d.xy/a.z; cara = d.z>0.0?4u:5u; }
  float pxRad = uRes.y/(2.0*uFov), px = pxRad*2.0*(1.0+0.4*dot(uv,uv)); vec2 q = uv*0.5+0.5;
  vec3 c = capaGalaxias(q, 24.0, cara, px/24.0, 0.42)*1.35 + capaGalaxias(q+0.137, 61.0, cara+8u, px/61.0, 0.36)*0.95;
#ifndef BAJA
  c += capaGalaxias(q+0.071, 150.0, cara+16u, px/150.0, 0.34)*0.5;
#endif
  return c;
}`;

const FS_AGUJERO = `
uniform float uHondo, uCalma; uniform mat3 uGiro; out vec4 o;
${GLSL_AGUJERO}
${GLSL_LEJANAS}
void main(){
  vec3 rd = rayo(gl_FragCoord.xy); Lente l = lente(rd);
  float k = smoothstep(${LENTE}.0, 10.0, l.b)*step(0.0, -dot(rd, l.er)), sb = sombra(l), nitidez = smoothstep(0.05, 0.9, l.b-BC);
  vec3 v = k > 0.0 ? curvado(l, k) : rd, c = vec3(0.0); vec4 s = vec4(0.0);
  if(sb < 1.0){
    if(uHondo > 0.0){                                                          // bruma del fondo: azul noche y violeta
      vec3 w = v.yzx*1.7+v*1.6+1.7;
#ifdef BAJA
      vec4 a = ruido4(w*1.6); float n = 0.20+a.x*0.45, m = a.y;
#else
      w = torcer(w, 0.8); float n = fbm(w, 3), m = ruido(w*0.8+9.0);
#endif
      c += mix(vec3(0.008,0.018,0.062), vec3(0.050,0.012,0.060), smoothstep(0.35, 0.65, m))*smoothstep(0.28, 0.82, n)*uHondo*nitidez; }
    if(uVer > 0.0) c += lejanas(uGiro*v)*nitidez;    // todo el campo gira muy despacio en torno al agujero
    c *= 1.0-uCalma*smoothstep(0.40, 0.28, gl_FragCoord.y/uRes.y);                // en vertical, el texto va debajo: ahí el campo se apaga un poco
    // El cielo del motor ya está pintado sin curvar: se resta y, donde toca, se suma curvado. En calidad baja se deja como está.
#ifndef BAJA
    float quita = uHondo;
#ifdef CIELO
    if(k > 0.0){ c += cielo(v)*nitidez*(1.0-uHondo); quita = 1.0; }
#endif
    c -= cielo(rd)*quita;
#endif
  }
  if(k > 0.0) s = discoYAnillo(l);
  o = vec4(s.rgb + (1.0-s.a)*(1.0-sb)*c + halo(l)*k + negro(sb)*k, s.a + (1.0-s.a)*sb*step(0.001, k));
}`;

// ---------- Galaxias cercanas: tiras de 8 tramos; cada vértice pasa por la ecuación de la lente, y las de detrás se arquean ----------
const VS_CERCANAS = `
uniform float uVer, uDetras, uCalma, uTramos; uniform vec3 uEjeD, uFinO; uniform mat3 uFinB; uniform vec4 uFinal; const int PRINCIPALES = 40;
out vec2 vQ; flat out vec4 vA; flat out vec3 vTinte, vN; flat out float vPx; out float vLuz;
void main(){
  uint id = uint(gl_InstanceID)*13u+5u; vec3 h = h3(id), g = h3(id+4u), w = h3(id+8u);
  float dist = 15.0+100.0*pow(h.x, 1.25), z; vec3 P = enEsfera(id+2u)*dist; P.y *= 0.8; P.z += 6.0*g.z;
  float R = mix(0.34, 3.0, pow(g.x, 2.7)); if(gl_InstanceID < PRINCIPALES){                    // las grandes: alrededor del encuadre final, algo por delante del agujero para que la lente no las rompa
    float i = float(gl_InstanceID), a = i*2.39996+0.35, lejos = mix(15.0, 21.5, h.y), rad = mix(1.0, 2.0, fract(i*0.618))*uFinal.w*lejos;
    P = uFinO + uFinB*vec3(cos(a)*rad*1.25, sin(a)*rad*0.95+0.1*uFinal.w*lejos, lejos); P = girarEje(P, uEjeD, (uP-1.0)*0.35*(0.6+h.z) + uT*0.004);
    R = mix(0.22, 0.78, g.x*g.x)*uFinal.w/0.215; }
  if(gl_InstanceID >= PRINCIPALES) P = girarEje(P, uEjeD, uT*0.10*pow(dist/15.0, -1.5) + uP*1.6*pow(dist/15.0, -1.0));  // orbitan: más deprisa cuanto más cerca
  vec3 q = P-uOjo; z = dot(q, uBase[2]); float D = length(uOjo); vec3 h0 = -uOjo/D; float detras = dot(q, h0)-D;
  float aparece = smoothstep(w.x*0.8, w.x*0.8+0.2, uVer), px = R*pxPorUnidad(P);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  if(aparece <= 0.0 || z < R*4.0 || (detras > 0.0 ? 1.0 : 0.0) != uDetras) return;
  vec2 e = vec2(float(gl_VertexID>>1)/uTramos, float(gl_VertexID&1))*2.0-1.0;
  vec3 N = enEsfera(id+3u), eje = normalize(q); float ci = abs(dot(N, eje));                                  // disco inclinado: eje menor = normal proyectada
  vec3 menor = normalize(N - eje*dot(N, eje) + 1e-4), mayor = cross(eje, menor);
  float alto = clamp(ci+0.30, 0.42, 1.0); vec3 V = P + (mayor*e.x + menor*e.y*alto)*R;
  if(detras > 0.0){
    vec3 a = V-uOjo; float zl = dot(a, h0); vec3 lat = a-h0*zl; float be = length(lat)/zl, tE2 = 2.0*(zl-D)/(D*zl);
    float raiz = sqrt(be*be+4.0*tE2), te = 0.5*(be+raiz); V = uOjo + h0*zl + lat*min(te/max(be, 1e-4), 7.0);
  }
  gl_Position = proyectar(V); vQ = vec2(e.x, e.y*alto); vN = vec3(ci, 0.0, 0.0);
  vA = vec4(g.y, w.y, w.z, h.y); vPx = px;
  float t = g.z; vTinte = t < 0.35 ? mix(vec3(1.0,0.46,0.18), vec3(1.0,0.76,0.48), t/0.35) : mix(vec3(0.20,0.46,1.0), vec3(0.62,0.34,1.0), (t-0.35)/0.65);
  vLuz = aparece*smoothstep(R*4.0, R*11.0, z)*mix(0.55, 1.25, w.y)*smoothstep(150.0, 60.0, z)*(1.0-uCalma*smoothstep(-0.20, -0.44, gl_Position.y/gl_Position.w));
}`;
const FS_CERCANAS = `
in vec2 vQ; flat in vec4 vA; flat in vec3 vTinte, vN; flat in float vPx; in float vLuz; out vec4 o;
void main(){
  float ci = vN.x, y = vQ.y/sqrt(ci*ci+0.012); vec2 e = vec2(vQ.x, y); float r = length(e), rb = length(vQ);
  if(r > 1.0 && rb > 0.6) discard;
  float tipo = vA.x, det = smoothstep(4.0, 14.0, vPx); vec3 c;
  float cae = max(1.0-r, 0.0); cae = cae*cae*(3.0-2.0*cae);
  vec4 n = ruido4(vec3(e*4.2, vA.y*90.0)), n2 = ruido4(vec3(e*11.0, vA.y*70.0+5.0));
  float bulbo = exp(-rb*rb*90.0)*1.6 + exp(-rb*13.0)*0.75; vec3 calido = vec3(1.0,0.76,0.48);
  if(tipo < 0.20) c = vTinte.r > 0.95 ? vTinte*(exp(-r*5.0)*1.1*cae + bulbo) : mix(calido, vTinte, 0.25)*(exp(-r*5.0)*cae + bulbo);      // elíptica
  else if(tipo < 0.30){ float m = smoothstep(0.42, 0.88, n.x*0.42+n2.y*0.26+n2.w*0.16+0.34*(1.0-r)); c = vTinte*m*cae*exp(-r*1.6)*1.1 + vec3(1.0,0.32,0.48)*pow(n2.z, 6.0)*cae*1.6*det; }   // irregular
  else {
    float giro = vA.z < 0.5 ? 1.0 : -1.0, m = vA.w < 0.68 ? 2.0 : vA.w < 0.88 ? 3.0 : 4.0, th = atan(e.y, e.x)*giro;
    float apriete = mix(2.3, 4.6, vA.y), fase = m*(th - apriete*log(r+0.06)) + (n.x-0.5)*2.2;
    float br = 0.5+0.5*cos(fase), veta = 0.5+0.5*cos(fase+1.1);
    bool barrada = tipo > 0.80; float ra = barrada ? 0.24 : 0.07;
    float brazo = mix(0.30, 0.10+1.5*br*br*br*(0.55+0.9*n2.x), smoothstep(ra*0.6, ra*2.0, r)*det);
    c = mix(vec3(1.0,0.80,0.60), vTinte, smoothstep(0.03, 0.42, r))*brazo*exp(-r*2.5)*cae*1.45;
    c += vec3(1.0,0.26,0.42)*pow(n2.z, 5.0)*br*br*cae*smoothstep(0.15, 0.4, r)*2.0*det;                       // regiones donde nacen estrellas
    c *= 1.0-0.62*det*pow(veta, 5.0)*smoothstep(0.9, 0.3, r)*smoothstep(0.05, 0.16, r);                        // polvo
    if(barrada){ vec2 b = rot(vA.y*3.0)*e; c += calido*exp(-b.x*b.x*26.0-b.y*b.y*300.0)*0.75; }
    c += mix(calido, vec3(1.0,0.92,0.80), 0.4)*bulbo;
    float canto = smoothstep(0.34, 0.12, ci); c *= 1.0-0.80*canto*det*exp(-cuad((vQ.y-0.012)*46.0))*smoothstep(1.0, 0.2, abs(vQ.x));   // franja de polvo de las que se ven de canto
  }
  o = vec4(c*vLuz*smoothstep(1.0, 0.86, max(abs(vQ.x), rb)), 0.0);
}`;

// ---------- La galaxia que se atraviesa ----------
const GLSL_G0 = `
uniform vec3 uG0; uniform mat3 uG0B; uniform float uG0R, uLuzG;
float brazoEn(float r, float cual){ return -2.35*log(r/13.0+0.10) + cual*PI - 1.317; }                            // ángulo del brazo a radio r
`;
// Gas y polvo de su disco: volumen de verdad, con más pasos cerca de la cámara. De lejos es la galaxia entera; de cerca, el brazo.
const FS_BRAZO = `
${GLSL_G0}
uniform vec4 uNidos[4];
out vec4 o;
void main(){
  vec3 ro = (uOjo-uG0)*uG0B, rd = rayo(gl_FragCoord.xy)*uG0B; const float H = 1.2;
  float iy = 1.0/(abs(rd.y) < 1e-4 ? 1e-4 : rd.y); vec2 ty = vec2(-H-ro.y, H-ro.y)*iy; if(ty.x > ty.y) ty = ty.yx;
  float a = dot(rd.xz, rd.xz), b = dot(ro.xz, rd.xz), dd = b*b-a*(dot(ro.xz, ro.xz)-uG0R*uG0R);
  float ap = max(-dot(ro, rd), 0.0), db = dot(ro+rd*ap, ro+rd*ap); vec3 cb = vec3(1.0,0.68,0.38)*(exp(-db*0.5)*0.9+exp(-db*3.0)*1.1);          // bulbo: integral cerrada
  o = vec4(cb*uLuzG, 0.0); if(dd < 0.0) return; dd = sqrt(dd);
  float t0 = max(max(ty.x, (-b-dd)/a), 0.05), t1 = min(ty.y, (-b+dd)/a); if(t1 <= t0) return;
  int N = uCalidad == 0 ? 8 : uCalidad == 1 ? 12 : 20; float j = h1(uint(gl_FragCoord.x)+uint(gl_FragCoord.y)*8192u), T = 1.0, L = t1-t0; vec3 c = vec3(0.0);
  bool bulbo = false;
  for(int i=0;i<N;i++){
    float s = (float(i)+j)/float(N), t = t0+L*s*s, dt = L*2.0*s/float(N); vec3 q = ro+rd*t;                                          // pasos densos junto a la cámara
    if(!bulbo && t > ap){ bulbo = true; c += T*cb; }
    float r = length(q.xz), inv = 1.0/max(r, 0.03), fin = smoothstep(uG0R, uG0R*0.5, r);
    vec4 n = ruido4(q*vec3(0.42,0.9,0.42)+7.0), m = ruido4(q*vec3(1.25,1.9,1.25)+(n.xyz-0.5)*1.6);
    if(uCalidad > 0 && t < 7.0) m = mix(m, m*0.5+ruido4(q*4.7+(m.yzx-0.5)*1.5)*0.5, smoothstep(8.0, 3.0, t));
    m = mix(m, vec4(0.5), 0.75*smoothstep(1.0, 2.8, dt));                                                                            // lejos los pasos son largos: sin detalle no hay grano
    vec2 u = q.xz*inv, dos = vec2(u.x*u.x-u.y*u.y, 2.0*u.x*u.y); float f = 2.0*brazoEn(r, 0.0)+(n.x-0.5)*2.2, cf = cos(f), sf = sin(f);  // cos y sen de 2θ sin arcotangente
    float br = 0.5+0.5*(dos.x*cf+dos.y*sf), bp = 0.5+0.5*(dos.x*(cf*0.5817-sf*0.8134)+dos.y*(sf*0.5817+cf*0.8134));                  // el polvo va por el borde interior del brazo
    float y1 = q.y+(n.w-0.5)*0.7, fino = 1.0/(1.0+y1*y1*4.0), hueco = smoothstep(0.37, 0.66, n.y*0.42+m.x*0.58); fino *= fino*fino;
    float gas = (0.09+br*br*br*1.35)*(0.05+1.25*hueco)*fino*fin*smoothstep(0.3, 3.4, t);
    float nido = 0.0; if(t < 24.0) for(int k=0;k<4;k++){ vec3 h = (q-uNidos[k].xyz)*uNidos[k].w; float e = max(1.0-dot(h, h)*0.5, 0.0); nido += e*e; }
    float hebra = 1.0-abs(m.y*2.0-1.0), ceniza = (0.10+bp*bp)*smoothstep(0.50, 0.86, hebra*0.74+n.z*0.42)*max(1.0-q.y*q.y*2.6, 0.0)*fin*smoothstep(0.8, 2.6, r)*smoothstep(0.8, 3.6, t);
    float rosa = smoothstep(0.56, 0.72, n.z*0.55+m.z*0.45)*br*br;
    vec3 luz = mix(vec3(1.0,0.62,0.36), mix(vec3(0.16,0.40,1.0), vec3(0.42,0.30,0.95), n.w*n.w*1.4), smoothstep(1.2, 5.0, r))*gas*0.46 + vec3(1.0,0.13,0.26)*(rosa*gas*1.5 + nido*fino*smoothstep(0.25, 0.85, m.x*0.6+m.z*0.4)*2.4*smoothstep(0.3, 2.4, t)) + vec3(1.0,0.62,0.36)*fino*fin*(inv*inv*0.05+0.030);
    luz *= 1.0-0.6*min(ceniza*2.0, 1.0);
    float k = exp(-(ceniza*4.2+gas*0.06)*dt); c += T*luz*dt*(0.5+0.5*k); T *= k; if(T < 0.04) break;
  }
  if(!bulbo) c += T*cb;
  o = vec4(c, 1.0-T)*uLuzG;
}`;
// Amplía el volumen y le pone, ya nítidas, las estrellas que no se distinguen una a una: grano fino que sigue a la luz del brazo.
const FS_REVELAR = `
uniform sampler2D uMedia; uniform mat3 uG0B; out vec4 o;
void main(){
  o = texture(uMedia, gl_FragCoord.xy/uRes); float lz = luma(o.rgb); if(lz < 0.004) return;
  vec3 rd = rayo(gl_FragCoord.xy)*uG0B, g = abs(rd); bool x = g.x > g.z; vec2 uv = (x ? rd.yz/g.x : rd.xy/g.z)*0.5+0.5; float pr = uRes.y/(2.0*uFov);
  o.rgb = o.rgb*1.15 + (capaEstrellas(uv, 170.0, x ? 31 : 32, pr, 1.0)+capaEstrellas(uv, 75.0, x ? 33 : 34, pr, 1.0))*6.0*min(lz*1.5, 0.8);
}`;
// Cada estrella son 4 vértices iguales de una malla (posición; tinte, brillo, es del bulbo): el sombreador solo los separa.
const VS_SOLES = `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; uniform vec2 uTramo; uniform float uLuzG; out vec2 vQ; flat out vec3 vC;
void main(){
  float z = dot(aPos-uOjo, uBase[2]); gl_Position = vec4(2.0,2.0,2.0,1.0); if(z < uTramo.x || z >= uTramo.y || z < 0.12) return;
  float F = aNor.y*230.0/(z*z), px = clamp(0.9+0.42*log(1.0+F*1.5), 0.9, 4.0), h = aNor.x; vec2 e = vec2(float(gl_VertexID&1), float((gl_VertexID>>1)&1))*2.0-1.0;
  vC = (aNor.z > 0.5 ? vec3(1.0,0.78,0.50) : h < 0.62 ? mix(vec3(0.50,0.66,1.0), vec3(0.85,0.90,1.0), h/0.62) : mix(vec3(1.0,0.90,0.76), vec3(1.0,0.56,0.30), (h-0.62)/0.38))
    *uLuzG*min(F, 5.0)*smoothstep(0.12, 0.8, z)*0.55/(1.0+0.12*px*px);
  vec4 c = proyectar(aPos); c.xy += e*px*3.0/uRes*c.w; gl_Position = c; vQ = e*3.0;
}`;
const FS_SOLES = `
in vec2 vQ; flat in vec3 vC; out vec4 o;
void main(){ float d = dot(vQ,vQ); o = vec4(vC*(exp(-d*2.4)*1.7+0.05*exp(-d*0.55)), 0.0); }`;
/** Estrellas repartidas por los dos brazos, el halo y el bulbo. Reparto fijo: siempre las mismas. */
function crearSoles(k: Pincel, n: number, semilla: number): Malla {
  let a = semilla;
  const az = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pos: number[] = [], nor: number[] = [], ind: number[] = [], B = G0_BASE;
  for (let i = 0; i < n; i++) {
    const clase = az(), lum = az(), bulbo = clase < 0.16, halo = clase > 0.8;
    let q: V3;
    if (bulbo) {
      const z = az() * 2 - 1, g = az() * 2 * Math.PI, s = Math.sqrt(1 - z * z), r = 2.1 * az() ** 1.7;
      q = [r * s * Math.cos(g), r * z * 0.62, r * s * Math.sin(g)];
    } else {
      const r = G0_R * (0.08 + 0.92 * az() ** 0.8), d = az() + az() - 1;
      const g = -2.35 * Math.log(r / 13 + 0.1) - 1.317 + (az() < 0.5 ? 0 : Math.PI) + d * (halo ? 3 : 0.62) * (0.55 + (0.27 * G0_R) / (r + G0_R * 0.3));
      q = [r * Math.cos(g), (az() + az() - 1) * (halo ? 1.6 : 0.62) * (1 + 1.6 * Math.exp(-r * 0.6)), r * Math.sin(g)];
    }
    const m = [0, 1, 2].map((c) => G0[c]! + q[0] * B[c]! + q[1] * B[3 + c]! + q[2] * B[6 + c]!), brillo = 0.04 + 4 * lum ** 24 + 0.25 * lum ** 5, tinte = az(), v = i * 4;
    for (let e = 0; e < 4; e++) { pos.push(...m); nor.push(tinte, brillo, bulbo ? 1 : 0); }
    ind.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
  }
  return k.crearMalla(pos, nor, ind);
}

/** Matriz (por columnas) que gira un ángulo a alrededor del eje e. */
function giro(e: V3, a: number): number[] {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).flatMap((v) => suma(suma(por(v, c), por(cruz(e, v), s)), por(e, (e[0] * v[0] + e[1] * v[1] + e[2] * v[2]) * (1 - c))));
}

/** Búfer a media resolución, solo para el volumen del brazo: difuso y caro. Deja el pincel y el destino como estaban. */
function aMedia(k: Pincel, pintar: () => void): WebGLTexture {
  const gl = k.gl, w = Math.ceil(k.ancho / 2), h = Math.ceil(k.alto / 2), destino = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  let m = medias.get(k);
  if (!m || m.w !== w || m.h !== h) {
    if (m) { gl.deleteTexture(m.tex); gl.deleteFramebuffer(m.fbo); }
    m = { tex: gl.createTexture()!, fbo: gl.createFramebuffer()!, w, h };
    medias.set(k, m);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, m.tex);
    const hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    gl.texStorage2D(gl.TEXTURE_2D, 1, hdr ? gl.RGBA16F : gl.RGBA8, w, h);
    for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, m.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, m.tex, 0);
  }
  const antes = { ancho: k.ancho, alto: k.alto, uRes: k.comunes.uRes! };
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.fbo);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  k.ancho = w; k.alto = h; k.comunes.uRes = [w, h];
  pintar();
  k.ancho = antes.ancho; k.alto = antes.alto; k.comunes.uRes = antes.uRes;
  gl.bindFramebuffer(gl.FRAMEBUFFER, destino);
  gl.viewport(0, 0, k.ancho, k.alto);
  return m.tex;
}
const medias = new WeakMap<Pincel, { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number }>();

let agujero: Record<'completo' | 'hondo' | 'baja', Programa>, cercanas: Programa, brazo: Programa, revelar: Programa, soles: Programa, mallas: Malla[];

export const astro: Astro = {
  id: 'agujero',
  radio: 170,
  tono: [[0.13, 0.15, 0.44], [0.36, 0.14, 0.40]],
  tomas: TOMAS,
  preparar(k) {
    // Tres versiones ya compiladas: mientras aún se ve el cielo del motor, cuando el fondo es todo galaxias, y la de calidad baja.
    const v = (nombre: string, def: string) => k.programa(`agujero-${nombre}`, null, `#define ${def}\n${FS_AGUJERO}`);
    agujero = { completo: v('completo', 'CIELO'), hondo: v('hondo', 'HONDO'), baja: v('baja', 'BAJA') };
    cercanas = k.programa('agujero-cercanas', VS_CERCANAS, FS_CERCANAS);
    brazo = k.programa('agujero-brazo', null, FS_BRAZO);
    revelar = k.programa('agujero-revelar', null, FS_REVELAR);
    mallas = [2500, 3000, 4500].map((n, i) => crearSoles(k, n, 77 + i));
    soles = k.programa('agujero-soles', VS_SOLES, FS_SOLES);
    tabla(k);
  },
  dibujar(k, { p, t, calidad, vertical }) {
    const ver = smooth(clamp((p - 0.25) / 0.22));
    const d = {
      uTabla: tabla(k), uEscala: 1, uDisco: baseDisco(NORMAL), uRadios: [2.7, 13], uCalor: [4900, 0.62, 2.1 * smooth(clamp((p - 0.1) / 0.3)), 2.1],
      uVer: ver, uHondo: smooth(clamp((p - 0.24) / 0.24)), uCalma: vertical ? 0.6 * smooth(clamp((p - 0.7) / 0.3)) : 0, uGiro: giro(NORMAL, t * 0.004), uEjeD: NORMAL, ...FINAL,
      uNidos: NIDOS, uG0: G0, uG0B: G0_BASE, uG0R: G0_R, uLuzG: smooth(clamp((p + 1) / 0.5)),
    };
    const n = [80, 220, 420][calidad]!, tramos = calidad ? 8 : 4;
    if (ver > 0) k.cintas(cercanas, { ...d, uDetras: 1, uTramos: tramos }, tramos, n, 'libre');
    const cual = calidad === 0 ? agujero.baja : p >= 0.48 ? agujero.hondo : agujero.completo;
    if (ver > 0) k.pantalla(cual, d, 'libre');
    else k.cuerpo(cual, d, LENTE, [0, 0, 0], 'libre');
    if (ver > 0) k.cintas(cercanas, { ...d, uDetras: 0, uTramos: tramos }, tramos, n, 'libre');
    if (p < 0.5) {
      // Desde dentro, las estrellas lejanas van detrás del polvo y las cercanas delante.
      const dentro = p > -0.1 && calidad > 0, luces = (de: number, a: number) => mallas.slice(0, calidad + 1).forEach((m) => k.mallas(soles, { ...d, uTramo: [de, a] }, m, 1, 'libre'));
      if (dentro) luces(5, 900);
      const uMedia = aMedia(k, () => k.cuerpo(brazo, d, G0_R, G0, 'libre'));
      k.cuerpo(revelar, { ...d, uMedia }, G0_R, G0, 'libre');
      luces(0, dentro ? 5 : 900);
    }
  },
};
