// Gigante gaseoso con anillos: operaciones y organización. Lo obstruido se aparta, y cada cuerpo acaba en su órbita.
// Procedencia: sombreadores escritos para este proyecto. Técnicas de dominio público: advección hacia atrás por un
// campo sin divergencia (nubes), dispersión de Henyey-Greenstein (anillos), esferas trazadas por rayo (lunas).
import { clamp, mix, smooth } from '../nucleo/tiempo';
import type { Astro, Momento } from '../nucleo/motor';
import { ejes, por, punto, resta, suma, type Pose, type V3 } from '../nucleo/mate';
import type { Datos, Malla, Pincel, Programa } from '../nucleo/pincel';
import { poseDe, type Toma } from '../nucleo/recorrido';

const R = 10; // radio ecuatorial
const ANILLO = [12.3, 23.7] as const; // borde interior y exterior del sistema de anillos
const GRADO = Math.PI / 180;
const desde = (r: number, az: number, y: number): V3 => [r * Math.sin(az * GRADO), y, r * Math.cos(az * GRADO)];

// La cámara entra rasante sobre los anillos, sube rodeando el planeta y sale por su lado nocturno, junto a una luna.
const TOMAS: readonly Toma[] = [
  { p: 0, ojo: desde(21.6, 24, 0.55), mira: [0, 1.1, 0], fov: 0.52, giro: -0.1, desvio: [0.42, 0], desvioV: [0, 0.3] },
  { p: 0.25, ojo: desde(24.5, 11, 5), mira: [0, 0.4, 0], fov: 0.5, giro: -0.17, desvio: [0.5, 0], desvioV: [0.05, 0.4] },
  { p: 0.5, ojo: desde(26.5, -6, 8.2), fov: 0.48, giro: -0.2, desvio: [0.52, 0], desvioV: [0.05, 0.42] },
  { p: 0.75, ojo: desde(26, -29, 6.8), fov: 0.48, giro: -0.18, desvio: [0.52, 0], desvioV: [0.05, 0.42] },
  { p: 1, ojo: desde(23.8, -52, 3.3), fov: 0.5, giro: -0.12, desvio: [0.46, 0.02], desvioV: [0, 0.36] },
];

/**
 * Lunas: radio de la órbita, tamaño y sitio que ocupan en el encuadre (x, y en [-1,1]; delante o detrás del planeta), con
 * su deriva según avanza p. En vertical todas pasan por delante: no hay otro hueco que no sea el del texto.
 */
interface Luna { r: number; a: number; x: number; y: number; dx: number; dy: number; delante: boolean; desfase: number }
const luna = (r: number, a: number, x: number, y: number, dx: number, dy: number, delante: boolean, desfase: number): Luna => ({ r, a, x, y, dx, dy, delante, desfase });
const LUNAS: readonly Luna[] = [
  luna(15.3, 0.45, 0.27, -0.6, 0.16, 0.05, true, -34),
  luna(17.4, 0.5, 0.8, -0.24, 0.16, 0.08, true, 26),
  luna(28.5, 1.35, -0.14, -0.02, -0.1, -0.04, false, -30),
  luna(19.9, 0.62, 0.1, -0.33, -0.1, -0.1, true, -64),
  luna(31, 1.6, -0.02, 0.4, -0.12, -0.05, false, 24),
  luna(35, 2, -0.06, 0.74, -0.1, 0.02, false, -20),
  luna(40, 1.8, 0.9, 0.78, 0.04, 0.02, false, 16),
  luna(46, 2.5, 0.22, 0.83, -0.1, 0, false, -14),
];
const LUNAS_V: readonly Luna[] = [
  luna(12.9, 0.4, -0.45, -0.03, 0.2, 0.02, true, -30),
  luna(14.2, 0.44, 0.48, 0.06, 0.2, 0.02, true, 26),
  luna(15.5, 0.48, -0.72, 0.2, 0.2, 0.03, true, -26),
  luna(19.4, 0.63, 0.02, 0.16, -0.16, -0.08, true, -60),
  luna(16.7, 0.48, 0.62, 0.33, 0.2, 0.02, true, 24),
  luna(17.5, 0.48, -0.3, 0.44, 0.24, 0.02, true, -22),
  luna(14.9, 0.44, 0.25, 0.62, 0.26, 0.02, true, 20),
  luna(16.1, 0.55, -0.58, 0.72, 0.24, 0.02, true, -20),
];

const COMUN = `
const float R = ${R.toFixed(1)}, R0 = ${ANILLO[0].toFixed(2)}, R1 = ${ANILLO[1].toFixed(2)}, ACHATA = 0.93;
const vec3 L = normalize(vec3(0.93, -0.29, 0.25));                 // el sol, por debajo del plano: los anillos se ven a través
const vec3 SOL = vec3(1.0, 0.93, 0.82), LA = normalize(vec3(L.x, L.y/ACHATA, L.z));
float smooth01(float x){ x = clamp(x, 0.0, 1.0); return x*x*(3.0-2.0*x); }
float sombraPlaneta(vec3 q){ q.y /= ACHATA; float b = dot(q, LA); if(b > 0.0) return 1.0; return smoothstep(R*0.965, R*1.02, length(q-LA*b)); }
`;

// ---------- Mapa de nubes: se calcula una vez. Cubre media vuelta y se repite, así dobla la definición ----------
// Dos pasadas: primero cuánto arrastra la corriente a cada punto (poca definición), luego el color ya arrastrado.
const NUBES = COMUN + `
const vec2 TORMENTA = vec2(0.66, 0.54), TAM = vec2(0.31, 0.150);
vec3 dom(vec2 q){ return vec3(0.5*cos(2.0*q.x), q.y, 0.5*sin(2.0*q.x)); }
vec2 giro(vec2 q, vec2 c, vec2 tam, float ang, out float r){ vec2 d = q-c; d.x -= PI*floor(d.x/PI+0.5); d /= tam; r = length(d); return q + tam*(rot(ang*exp(-r*r*0.9))*d-d); }
// Remolinos: la gran tormenta, un rosario de óvalos claros al norte y otro más pequeño al sur.
vec2 remolinos(vec2 q, out float r, out float rp){
  q = giro(q, TORMENTA, TAM, 8.0, r);
  bool norte = q.y > 0.3; float paso = PI/6.0, col = floor(q.x/paso); vec3 h = h3(uint(int(col)+7*int(norte)+40));
  return giro(q, vec2((col+0.5+0.35*(h.x-0.5))*paso, (norte ? 0.90 : -0.42)+0.03*(h.z-0.5)), vec2(0.085,0.045)*(0.35+0.75*h.y), -5.0, rp);
}
`;
const FS_ARRASTRE = NUBES + `
uniform float uEsc; out vec4 o;
float chorro(float y){ return sin(y*17.0+0.6)*0.7+sin(y*9.0-1.0)*0.5+1.1*exp(-y*y*30.0); }
float psi(vec2 q, float f){ return ruido(dom(q)*f+vec3(3.7,9.1,1.3)); }
void main(){
  vec2 q0 = gl_FragCoord.xy/uRes*PI-vec2(0.0, PI*0.5), q = q0; float r, rp;
  q.y += 0.022*cos(6.0*q.x)*exp(-cuad((q.y-1.30)/0.10));                       // chorro polar en hexágono
  q = remolinos(q, r, rp);
  float calma = smoothstep(0.6, 1.7, r)*smoothstep(0.3, 1.2, rp);
  for(int i=0;i<30;i++){                                                             // retrocede por la corriente
    bool g1 = (i&1) == 0; float f = g1 ? 8.0 : 19.0, y = q.y, corte = abs(chorro(y+0.02)-chorro(y-0.02))*4.0, a = psi(q, f); vec2 e = vec2(0.3/f, 0.0);
    vec2 g = vec2(psi(q+e.xy, f)-a, psi(q+e.yx, f)-a)/e.x, v = vec2(g.y, -g.x)*(g1 ? 0.0036 : 0.0017)*(0.07+0.62*min(corte*corte, 1.4))*smoothstep(1.5, 1.0, abs(y));
    v.x += chorro(y)*0.0145*cos(y); q -= v*calma;
  }
  o = vec4((q-q0)*uEsc+0.5, 0.0, 1.0);
}`;
const FS_NUBES = NUBES + `
uniform sampler2D uArrastre; uniform float uEsc; out vec4 o;
vec3 paleta(float y, float n){
  const vec3 crema = vec3(0.74,0.55,0.34), arena = vec3(0.52,0.31,0.145), oxido = vec3(0.29,0.095,0.034), marfil = vec3(0.90,0.80,0.63), pizarra = vec3(0.13,0.175,0.26);
  float b = 0.5+0.5*sin(y*22.0+1.9*sin(y*5.0+0.4)), c = 0.5+0.5*sin(y*51.0+2.0), d = 0.5+0.5*sin(y*93.0+1.0);
  float x = b*0.72+0.18*c+0.10*d+0.42*(n-0.5);
  vec3 k = mix(oxido, arena, smoothstep(0.02, 0.32, x)); k = mix(k, crema, smoothstep(0.30, 0.62, x)); k = mix(k, marfil, smoothstep(0.66, 0.98, x));
  k = mix(k, vec3(0.34,0.36,0.40), 0.55*smoothstep(0.30, 0.10, x)*smoothstep(0.25, 0.02, abs(y-0.10)));     // festones azulados junto al ecuador
  return mix(k, mix(pizarra, vec3(0.36,0.33,0.30), 0.75*b), smoothstep(0.74, 1.25, abs(y)+0.10*(n-0.5)));
}
void main(){
  vec2 uv = gl_FragCoord.xy/uRes, q = uv*PI-vec2(0.0, PI*0.5); float r, rp; remolinos(q, r, rp);
  q += (textureLod(uArrastre, uv, 0.0).xy-0.5)/uEsc;
  float yb = mix(TORMENTA.y-0.03, q.y, r*r/(r*r+0.55)); vec3 d = dom(q);              // las bandas rodean la tormenta
  float hebra = fbm(vec3(d.x*5.0, d.y*70.0, d.z*5.0), 4), grumo = fbm(d*21.0+4.0, 5), fino = fbm(vec3(d.x*22.0, d.y*150.0, d.z*22.0)+8.0, 3);
  float n = clamp((0.55*hebra+0.45*grumo-0.47)*3.0+0.5, 0.0, 1.0);
  vec3 c = paleta(yb+0.045*(grumo-0.47)+0.03*(hebra-0.47), n)*(0.62+0.75*smoothstep(0.22, 0.72, hebra))*(0.76+0.5*fino);
  // La gran tormenta: collar claro, cuerpo óxido en espiral y ojo.
  float esp = 0.5+0.5*sin(20.0*sqrt(r+0.02)+7.0*(grumo-0.5)+4.0*(hebra-0.5)), cuerpo = smoothstep(1.05, 0.84, r+0.22*(grumo-0.47));
  vec3 rojo = mix(vec3(0.42,0.095,0.028), vec3(0.78,0.38,0.16), esp*0.8);
  rojo = mix(rojo, vec3(0.20,0.045,0.018), smoothstep(0.36, 0.14, r)*0.85); rojo = mix(rojo, vec3(0.90,0.62,0.36), smoothstep(0.10, 0.03, r)*0.8);
  c = mix(c, vec3(0.90,0.80,0.63)*(0.55+0.8*hebra), 0.85*smoothstep(1.60, 1.15, r+0.45*(grumo-0.47))*smoothstep(0.80, 1.05, r));
  c = mix(c, rojo*(0.62+0.8*hebra), cuerpo);
  c = mix(c, vec3(0.94,0.88,0.76)*(0.7+0.5*hebra), 0.9*smoothstep(0.95, 0.55, rp));
  float alto = 0.35*n+0.35*fino+0.25*luma(c)+0.2*cuerpo*esp;
  o = vec4(sqrt(clamp(c, 0.0, 1.0)), clamp(alto, 0.0, 1.0));
}`;

const FS_PLANETA = COMUN + `
uniform sampler2D uMapa, uPerfil; out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), k = vec3(1.0, 1.0/ACHATA, 1.0);
  vec3 a = uOjo*k, b = rd*k; float lb = length(b); b /= lb;
  float s = -dot(a, b), d = length(a+b*s), px = s*2.0*uFov/uRes.y;                 // d: distancia mínima del rayo al centro
  if(s < 0.0) discard;
  float fase = dot(rd, L), contra = pow(0.5+0.5*fase, 5.0);
  // Bruma por fuera del limbo: azulada de día, dorada a contraluz.
  vec3 pl = normalize(a+b*s); float sol = dot(pl, L);
  float h = (d-R)/R; vec3 halo = vec3(0.0);
  if(h > -0.004){ float w = smooth01((sol+0.30)/0.75); halo = (mix(vec3(0.95,0.50,0.24), vec3(0.42,0.58,0.95), smooth01(sol*1.6))*w*(0.55+2.6*contra) + vec3(1.0,0.52,0.20)*contra*1.3*smooth01(sol+0.9))*(exp(-max(h,0.0)*150.0)*0.55+exp(-max(h,0.0)*42.0)*0.10); }
  float cubre = clamp((R-d)/px+0.5, 0.0, 1.0);
  if(cubre <= 0.0){ if(h > 0.075) discard; o = vec4(halo*smoothstep(0.075,0.05,h), 0.0); gl_FragDepth = 1.0; return; }
  float t = s-sqrt(max(R*R-d*d, 0.0)); vec3 q = a+b*t, n0 = q/R, n = normalize(n0*k), p = q/k;
  float mu = max(dot(n, -rd), 0.0), mu0 = dot(n, L);
  // Nubes
  float lat = asin(clamp(n0.y, -1.0, 1.0)), lon = atan(n0.x, n0.z)-uT*0.006;
  vec2 fino = vec2(0.0); float det = 0.5;
  if(uCalidad > 0){ vec3 x = girarEje(n0, vec3(0,1,0), -uT*0.006); vec4 w = ruido4(x*vec3(38.0,90.0,38.0)), z = ruido4(x*vec3(90.0,260.0,90.0)+5.0); fino = (w.xy-0.5)*vec2(0.012,0.006)+(z.xy-0.5)*vec2(0.005,0.0025); det = 0.55*w.z+0.45*z.z; }
  vec2 uv = vec2(lon/PI, lat/PI+0.5)+fino; float u2 = fract(uv.x+0.5)-0.5, u1 = fract(uv.x);
  vec2 dx = vec2(abs(dFdx(u1)) < abs(dFdx(u2)) ? dFdx(u1) : dFdx(u2), dFdx(uv.y)), dy = vec2(abs(dFdy(u1)) < abs(dFdy(u2)) ? dFdy(u1) : dFdy(u2), dFdy(uv.y));
  vec4 m = textureGrad(uMapa, uv, dx*0.7, dy*0.7); vec3 col = m.rgb*m.rgb*(0.80+0.40*det);
  // Relieve: las nubes altas cogen luz y hacen sombra cerca del terminador.
  vec3 este = normalize(cross(vec3(0,1,0), n)+1e-5), norte = cross(n, este); float cl = max(cos(lat), 0.15);
  vec2 g = uCalidad == 0 ? vec2(0.0) : vec2(textureGrad(uMapa, uv+vec2(0.0016/cl,0.0), dx, dy).a, textureGrad(uMapa, uv+vec2(0.0,0.0016), dx, dy).a)-m.a;
  float rel = dot(vec2(dot(este, L), dot(norte, L)), g)*-1.1;
  float dia = mu0+rel*smoothstep(0.75, 0.05, mu0)*smoothstep(-0.2, 0.05, mu0);
  float luz = smooth01((dia+0.07)/0.42)*0.55+0.75*max(dia, 0.0);
  luz *= mix(0.62, 1.0, smooth01(mu*1.9));                                          // oscurece hacia el limbo
  // Sombra de los anillos
  float so = 1.0;
  if(p.y > 0.0){ vec3 c = p-L*(p.y/L.y); float rr = length(c.xz); if(rr > R0 && rr < R1){ float tau = textureLod(uPerfil, vec2((rr-R0)/(R1-R0), 0.5), 1.3).r*3.0; so = mix(1.0, exp(-tau*1.5), 0.90); } }
  vec3 tinte = mix(vec3(1.0,0.50,0.24), vec3(1.0), smooth01((mu0+0.04)/0.30));       // ocaso
  vec3 c = pow(col, vec3(1.18))*SOL*tinte*luz*1.12*(so*vec3(1.0)+(1.0-so)*vec3(0.035,0.055,0.10));
  c += mix(vec3(luma(col)), col, 0.45)*vec3(0.42,0.58,1.0)*0.034*(0.35+0.65*smooth01(n.y+0.5));                  // reflejo de los anillos en la noche
  // Bruma sobre el disco, junto al limbo
  float bo = 1.0-mu, bru = bo*bo*bo*bo, w = smooth01((mu0+0.22)/0.6);
  c = mix(c, vec3(0.40,0.54,0.86)*w*(0.75+1.4*contra)*mix(1.0, so, 0.5), bru*0.62);
  c += vec3(1.0,0.50,0.20)*contra*bru*bo*bo*bo*0.9*smooth01(mu0+0.95);
  // Aurora: un óvalo tenue en el polo norte, en lila y verde agua
  if(n0.y > 0.75 && mu0 < 0.25){ float an = atan(n0.x, n0.z), f = ruido(vec3(cos(an)*3.5, uT*0.05, sin(an)*3.5)), z = (n0.y-0.955-0.018*(f-0.5))/0.012;
    c += (vec3(0.11,0.77,0.62)*exp(-z*z)+vec3(0.40,0.39,1.0)*exp(-cuad(z*0.42-0.7))*0.8)*(0.15+1.1*f*f)*0.42*smoothstep(0.25, -0.15, mu0)*smooth01(mu*2.2); }
  o = vec4(mix(halo, c, cubre), cubre); gl_FragDepth = cubre > 0.5 ? profundidad(p) : 1.0;
}`;

// ---------- Anillos: un plano, con el perfil radial (opacidad, brillo, tono) precalculado ----------
const FS_ANILLO = COMUN + `
uniform sampler2D uPerfil; uniform vec4 uCalma; out vec4 o;
float hg(float c, float g){ float x = 1.0+g*g-2.0*g*c; return (1.0-g*g)/(x*sqrt(x)); }
void main(){
  vec3 rd = rayo(gl_FragCoord.xy); float t = -uOjo.y/rd.y;
  if(t <= 0.0) discard;
  vec3 p = uOjo+rd*t; float r = length(p.xz), u = (r-R0)/(R1-R0), du = fwidth(u);
  if(u < -0.01 || u > 1.01) discard;
  vec4 f = textureLod(uPerfil, vec2(u, 0.5), max(log2(du*2048.0)-0.3, 0.0));
  float tau = f.r*3.0, br = f.g, cerca = 0.0, grano = 1.0;
  if(uCalidad > 0 && t < 14.0){                                                      // de cerca, el hielo se agrupa en estelas inclinadas
    float an = atan(p.x, p.z); vec2 e = vec2(an*r, r); cerca = smoothstep(14.0, 2.0, t);
    float a = ruido(vec3(e.x*1.3+e.y*2.2, e.y*9.0, 1.0)), b = ruido(vec3(p.xz*21.0, 3.0)), fi = smoothstep(0.55, 0.15, t*2.0*uFov/uRes.y*21.0/max(abs(rd.y), 0.05));
    grano = mix(1.0, 0.45+1.1*a, cerca*0.8)*mix(1.0, 0.25+1.5*b, fi*smoothstep(3.4, 1.3, t));
    tau *= grano;
  }
  float inc = max(abs(rd.y), 0.13), alfa = 1.0-exp(-tau*0.62/inc);
  float fase = dot(rd, L), adel = 0.10*hg(fase, 0.72), tras = exp(-tau*0.85);         // lo fino deja pasar la luz; lo denso, menos
  vec3 tono = mix(vec3(0.95,0.66,0.40), vec3(0.74,0.82,0.96), f.b); br = br*br*1.25;
  float s = sombraPlaneta(p);
  vec3 c = tono*SOL*br*(0.20+0.62*tras+adel*(0.30+1.9*tras))*s;
  c += tono*vec3(0.9,0.62,0.40)*0.045*smoothstep(26.0, 11.0, r)*smooth01(dot(normalize(p), L)+0.4)*br; // luz devuelta por el planeta
  c += tono*vec3(0.35,0.45,0.75)*0.010*br;
  vec2 s2 = gl_FragCoord.xy/uRes*2.0-1.0; c *= mix(1.0, 0.22+0.78*smoothstep(uCalma.x, uCalma.y, dot(s2, uCalma.zw)), smoothstep(0.02, 0.30, uP)); // penumbra donde va el texto
  alfa *= smoothstep(0.35, 1.6, t);                                            // muy cerca ya se ven los granos uno a uno
  o = vec4(c*alfa, alfa*0.96); gl_FragDepth = profundidad(p);
}`;

// Granos de hielo sueltos alrededor de la cámara, anclados al mundo.
const VS_GRANO = COMUN + `
uniform sampler2D uPerfil; out vec2 vE; out vec3 vCol; flat out vec3 vLv; flat out float vPx, vS;
void main(){
  uint id = uint(gl_InstanceID)*5u+3u; vec3 h = h3(id), g = h3(id+2u); bool gr = (gl_InstanceID&3) == 0;
  float S = gr ? 13.0 : 6.4; vec2 c = uOjo.xz+normalize(uBase[2].xz)*S*0.40, q = (fract(h.xz-c/S)-0.5)*S; float dd = length(q);
  vec3 p = vec3(c.x+q.x, (g.x-0.5)*(gr ? 0.20 : 0.12), c.y+q.y); float r = length(p.xz);
  float tau = textureLod(uPerfil, vec2((r-R0)/(R1-R0), 0.5), 2.0).r; bool fuera = r < R0 || r > R1;
  float a = (gr ? 0.0085 : 0.0042)*(0.6+4.5*pow(g.y, 7.0))*step(g.z, tau*2.2+0.05);
  a *= fuera ? 0.0 : smoothstep(S*0.5, S*0.36, dd);
  float dist = length(p-uOjo), px = pxPorUnidad(p); a *= smoothstep(0.12, 0.45, dist);
  float rp = a*px, ve = min(rp/0.8, 1.0); if(a > 0.0) a = max(a, 0.8/px); 
  vE = esquina()*1.25; vPx = max(rp, 0.8); vS = h.y*TAU;
  vCol = mix(vec3(1.0,0.86,0.68), vec3(0.86,0.93,1.0), g.x)*(0.35+0.95*h.y*h.y)*ve*sombraPlaneta(p); vLv = L*uBase;
  gl_Position = a <= 0.0 || px <= 0.0 ? vec4(2.0,2.0,2.0,1.0) : proyectar(p+(uBase[0]*vE.x+uBase[1]*vE.y)*a);
}`;
const FS_GRANO = COMUN + `
in vec2 vE; in vec3 vCol; flat in vec3 vLv; flat in float vPx, vS; out vec4 o;
void main(){ float an = atan(vE.y, vE.x), ir = vPx > 2.5 ? 0.84+0.11*sin(an*3.0+vS)+0.07*sin(an*5.0-vS*2.3) : 0.9, d = length(vE)/ir;
  float a = clamp((1.0-d)*vPx+0.5, 0.0, 1.0); if(a <= 0.0) discard;
  vec3 n = vec3(vE/ir, sqrt(max(1.0-d*d, 0.0))); n.z = -n.z; n = normalize(n+0.35*vec3(sin(vE.x*7.0+vS), sin(vE.y*8.0-vS), 0.0)*step(2.5, vPx));
  float l = max(dot(n, vLv), 0.0), rim = cuad(max(vLv.z, 0.0))*(0.18+0.42*d*d);
  o = vec4(vCol*(0.045+1.25*l+1.3*rim), 1.0)*a; o.a *= min(1.0, vPx); }`;

// ---------- Órbitas ----------
const VS_ORBITA = COMUN + `
uniform vec4 uLunas[8]; uniform float uAten; flat out float vI; out float vX, vA; out vec3 vCol;
void main(){
  int i = gl_InstanceID; vec4 m = uLunas[i]; float r = length(m.xz), k = float(gl_VertexID>>1)/160.0, a0 = atan(m.x, m.z), a = a0+k*TAU, inc = m.y/r;
  vec3 e1 = vec3(sin(a), inc*cos(a-a0), cos(a)), tg = vec3(cos(a), 0.0, -sin(a)), p = e1*r;
  float dist = length(p-uOjo), foco = uFoco == float(i) ? uFocoK : 0.0, w = dist*2.0*uFov/uRes.y*(1.3+0.9*foco);
  vX = float(gl_VertexID&1)*2.0-1.0; vI = 1.3+0.9*foco; p += normalize(cross(tg, p-uOjo))*vX*w;
  float cola = pow(1.0-k, 5.0);                                                       // la estela de la luna: la cámara la ve venir
  vCol = mix(vec3(0.40,0.39,1.0), vec3(0.75,0.78,1.0), cola*0.6)*((0.055+0.30*cola)*(1.0-0.55*uFocoK*(1.0-foco))+foco*(0.75+1.6*cola));
  vA = smoothstep(3.0, 9.0, dist)*uAten*mix(1.0, 0.25+0.75*smoothstep(62.0, 24.0, dist), 1.0-foco);
  gl_Position = proyectar(p);
}`;
const FS_ORBITA = `flat in float vI; in float vX, vA; in vec3 vCol; out vec4 o; void main(){ float d = abs(vX)*vI; o = vec4(vCol*vA*exp(-d*d*1.6), 0.0); }`;

// ---------- Lunas: ocho esferas trazadas por rayo, cada una con su geología ----------
const VS_LUNA = COMUN + `
uniform vec4 uLunas[8]; flat out vec4 vL; flat out int vId; flat out float vF;
void main(){ vId = gl_InstanceID; vL = uLunas[vId]; vF = uFoco == float(vId) ? uFocoK : 0.0; vL.w *= 1.0+0.30*vF;
  vec3 z = normalize(vL.xyz-uOjo), x = normalize(cross(z, vec3(0,1,0))), y = cross(x, z); float d = length(vL.xyz-uOjo), a = vL.w*(1.35+1.9*vF)*d/sqrt(max(d*d-vL.w*vL.w, 0.01))+3.0/pxPorUnidad(vL.xyz);
  vec2 e = esquina(); gl_Position = proyectar(vL.xyz+(x*e.x+y*e.y)*a); }`;
const FS_LUNA = COMUN + `
flat in vec4 vL; flat in int vId; flat in float vF; uniform float uHalo; out vec4 o;
const vec3 GRIETA[5] = vec3[5](vec3(-0.717,0.619,-0.320), vec3(0.688,-0.637,-0.349), vec3(-0.746,-0.664,0.042), vec3(-0.624,0.549,0.557), vec3(-0.818,-0.311,-0.484));
// Cráteres: devuelve la pendiente (xyz) y el brillo del borde o del fondo (w).
vec4 crater(vec3 x, float cuantos){ vec3 b = floor(x-0.5); vec4 s = vec4(0.0);
  for(int i=0;i<8;i++){ vec3 c = b+vec3(i&1, (i>>1)&1, i>>2); ivec3 ci = ivec3(c)+100; uint id = uint(ci.x+ci.y*211+ci.z*44521); vec3 h = h3(id); float g = h1(id+77u);
    if(g > cuantos) continue; vec3 v = x-(c+0.25+0.5*h); float r = 0.16+0.30*h.x*h.x, d = length(v)/r; if(d > 1.6) continue;
    float cuenco = smoothstep(1.0, 0.55, d), borde = exp(-cuad((d-1.0)/0.20));
    s.xyz += v/(r*max(d, 0.05))*(d < 1.0 ? 0.95*smoothstep(0.15, 0.85, d) : -0.75*smoothstep(1.6, 1.0, d)); s.w += borde*0.30-cuenco*0.22; }
  return s; }
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), q = uOjo-vL.xyz; float s = -dot(q, rd), A = vL.w, d = length(q+rd*s), px = s*2.0*uFov/uRes.y;
  float cubre = clamp((A-d)/px+0.5, 0.0, 1.0), luzP = sombraPlaneta(vL.xyz), f = d/A-1.0;
  vec3 halo = vec3(0.40,0.39,1.0)*vF*(1.7*exp(-max(f,0.0)*9.0)+1.2*exp(-cuad((f-0.75)*A/max(px*1.3, A*0.02))));  // foco: halo y anillo
  if(uHalo > 0.5){ if(vF <= 0.0) discard; o = vec4(halo*smoothstep(1.7, 1.0, f)*(1.0-cubre), 0.0); gl_FragDepth = profundidad(vL.xyz); return; }
  halo = vec3(0.0);
  vec3 pl = normalize(q+rd*s); bool aire = vId == 5;
  if(aire) halo += vec3(1.0,0.55,0.20)*exp(-max(f,0.0)*22.0)*smooth01(dot(pl, L)*0.7+0.55)*0.8*luzP;
  if(cubre <= 0.0){ o = vec4(halo, 0.0); gl_FragDepth = 1.0; return; }
  vec3 p = q+rd*(s-sqrt(max(A*A-d*d, 0.0))), n = p/A; float mu = max(dot(n, -rd), 0.0);
  vec3 x = girarEje(n, vec3(0,1,0), float(vId)*1.7+uT*0.01), c, g = vec3(0.0); float em = 0.0; int oc = uCalidad+2;
  float px1 = px/A;                                                                   // tamaño del píxel sobre la luna
  if(vId == 0){ vec4 k = crater(x*2.3+3.0, 0.8)+0.7*crater(x*5.5, 0.6); g = k.xyz; c = vec3(0.50,0.45,0.40)*(0.85+0.5*fbm(x*4.0, oc)+k.w); }            // roca vieja
  else if(vId == 1){ vec3 w = torcer(x*1.6, 0.5); float z = smoothstep(0.42, 0.56, fbm(w*1.6, oc)); vec4 k = crater(x*4.5, 0.35); g = k.xyz*0.6; c = mix(vec3(0.11,0.085,0.07), vec3(0.88,0.86,0.82), z)*(1.0+k.w); } // dos caras
  else if(vId == 2){ float a = fbm(torcer(x*2.2, 0.4)+7.0, oc), v = smoothstep(0.62, 0.80, crestas(x*2.6+2.0, oc)); c = mix(vec3(0.86,0.60,0.14), vec3(0.50,0.17,0.05), smoothstep(0.40, 0.60, a)); c = mix(c, vec3(0.95,0.88,0.62), smoothstep(0.52, 0.66, ruido(x*3.1))*0.7);
    c *= 1.0-0.8*v; em = v*v*smoothstep(0.45, 0.65, ruido(x*2.0+9.0)); }                                                                              // volcánica
  else if(vId == 3){ // hielo agrietado
    vec3 w = torcer(x*0.9, 0.62); float a = fbm(x*2.2+5.0, oc), l1 = 0.0, fr = 1.0; vec3 y = w;
    for(int i=0;i<2+uCalidad;i++){ vec3 e = GRIETA[i]; float h = dot(w, e)*(0.8+0.33*float(i))+0.32*(ruido(w*2.4+float(i)*3.1)-0.5)+0.13*float(i), z = abs(fract(h)-0.5), an = 0.010+0.004*float((i*3)%4); float li = smoothstep(an+px1*1.5, an*0.3, z), lom = smoothstep(an*3.4+px1, an, z)-li; l1 = max(l1, li*(0.55+0.45*fr)); g += e*sign(fract(h)-0.5)*lom*0.55; fr *= 0.8; }
    float man = smoothstep(0.50, 0.66, a); c = mix(vec3(0.74,0.80,0.86), vec3(0.66,0.50,0.36), man*0.65); c = mix(c, vec3(0.34,0.145,0.07), l1*0.85); c *= 0.86+0.30*ruido(x*(uCalidad > 0 ? 31.0 : 12.0));
    if(uCalidad > 0){ vec4 k = crater(x*7.0, 0.10); g += k.xyz*0.5; c *= 1.0+k.w*0.7; g += (ruido4(x*24.0).xyz-0.5)*0.35; } }
  else if(vId == 4){ vec4 k = crater(x*1.5+0.4, 0.45)+0.6*crater(x*4.0+1.0, 0.55); g = k.xyz; c = mix(vec3(0.36,0.33,0.34), vec3(0.62,0.60,0.60), fbm(x*3.0, oc)+k.w); c = mix(c, vec3(0.95), 0.6*smoothstep(0.10, 0.45, k.w)); } // cuenca enorme
  else if(vId == 5){ float a = fbm(vec3(x.x*1.5, x.y*5.0, x.z*1.5), 2); c = mix(vec3(0.95,0.56,0.20), vec3(0.80,0.40,0.12), a); }                      // bruma anaranjada
  else if(vId == 6){ float a = fbm(torcer(x*1.8, 0.7), oc), cap = smoothstep(0.62, 0.72, abs(x.y)+0.15*(a-0.5)); c = mix(mix(vec3(0.10,0.24,0.34), vec3(0.28,0.55,0.58), smoothstep(0.38, 0.55, a)), vec3(0.93,0.96,1.0), cap); }  // mar helado y casquetes
  else { vec4 k = crater(x*3.0+6.0, 0.7); float t = smoothstep(0.50, 0.58, fbm(x*2.0+1.0, oc)); g = k.xyz*mix(1.0, 0.25, t); c = mix(vec3(0.60,0.42,0.36), vec3(0.28,0.20,0.22), t)*(1.0+k.w); }                                       // tierras rojizas
  float cr = smoothstep(0.30, 0.08, px1);                                             // el relieve solo si cabe en píxeles
  vec3 nl = girarEje(n+0.0, vec3(0,1,0), 0.0); g = girarEje(g, vec3(0,1,0), -(float(vId)*1.7+uT*0.01)); g -= n*dot(g, n); nl = normalize(n+g*0.75*cr);
  float m0 = dot(n, L), l = aire ? smooth01((m0+0.25)/1.1) : max(dot(nl, L), 0.0)*smoothstep(-0.06, 0.12, m0);
  vec3 col = c*SOL*l*1.65*luzP;
  vec3 haciaP = -normalize(vL.xyz); col += c*vec3(0.85,0.55,0.33)*0.045*smooth01(dot(n, haciaP)*0.6+0.4)*smooth01(dot(normalize(vL.xyz), L)*0.5+0.6)+c*vec3(0.35,0.42,0.75)*0.016; // luz del planeta y del cielo
  if(aire) col = mix(col, vec3(1.0,0.62,0.30)*smooth01((m0+0.45)/1.1)*0.9*luzP, pow(1.0-mu, 2.5));
  col += vec3(1.0,0.22,0.04)*em*1.6;
  col *= 1.0-0.4*uFocoK*(1.0-vF); col += vF*(c*0.55+vec3(0.40,0.39,1.0)*cuad(1.0-mu)*1.6);
  o = vec4(mix(halo, col, cubre), cubre); gl_FragDepth = cubre > 0.5 ? profundidad(vL.xyz+p) : 1.0;
}`;

// ---------- Rocas: tapan el paso al llegar, se apartan y acaban en carriles (las coloca piedras(), en la CPU) ----------
const TANDA = 40;
const VS_ROCA = COMUN + `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
uniform vec4 uSitio[${TANDA}], uGiro[${TANDA}]; out vec3 vN, vP, vM; flat out float vT;
vec3 gira(vec3 v, vec4 q){ return v+2.0*cross(q.xyz, cross(q.xyz, v)+q.w*v); }
void main(){ vec4 s = uSitio[gl_InstanceID], q = uGiro[gl_InstanceID]; vT = fract(s.w*37.7); vP = aPos+vT*9.0; vM = s.xyz+gira(aPos, q)*s.w; vN = gira(aNor, q); gl_Position = proyectar(vM); }`;
const FS_ROCA = COMUN + `
in vec3 vN, vP, vM; flat in float vT; out vec4 o;
void main(){
  vec3 v = normalize(uOjo-vM), n = normalize(vN); float nv = dot(n, v), a = clamp(nv/max(fwidth(nv), 1e-4)*0.9, 0.0, 1.0); if(a <= 0.02) discard;
  float px = 1.0/pxPorUnidad(vM), cerca = smoothstep(0.05, 0.010, px); vec4 r1 = ruido4(vP*5.3), r2 = uCalidad > 0 ? ruido4(vP*21.0) : r1.wzyx, r3 = vec4(0.5);
  n = normalize(n+(r1.xyz-0.5)*0.42+(r2.xyz-0.5)*0.50*cerca);
  if(uCalidad > 0 && px < 0.02){ r3 = ruido4(vP*71.0); r3 = mix(vec4(0.5), r3, smoothstep(0.02, 0.007, px)); n = normalize(n+(r3.xyz-0.5)*0.40); }
  float l = max(dot(n, L), 0.0); l = l*(0.35+0.65*l)*sombraPlaneta(vM);                // caída dura: roca sin aire
  vec3 c = mix(vec3(0.20,0.125,0.075), vec3(0.25,0.215,0.195), vT)*(0.72+0.20*r1.w+0.36*r2.w)*(0.76+0.48*r3.w), pl = -normalize(vM);
  vec3 col = c*SOL*l*2.3;
  col += c*vec3(1.0,0.60,0.32)*0.16*smooth01(dot(n, pl)*0.6+0.4)*smooth01(dot(-pl, L)*0.6+0.6)+c*vec3(0.30,0.40,0.80)*0.05*(0.5+0.5*n.y);
  float con = pow(max(dot(-v, L), 0.0), 3.0)*pow(1.0-max(nv, 0.0), 3.0); col += vec3(1.0,0.66,0.38)*con*0.8;   // canto a contraluz
  o = vec4(col, 1.0)*a;
}`;

// Cascotes finos del cinturón: puntos que pasan de nube a carriles.
const VS_CASCOTE = COMUN + `
out vec2 vE; out vec3 vCol;
void main(){ uint id = uint(gl_InstanceID)*4u+900001u; vec3 h = h3(id), g = h3(id+2u); float e = smooth01((uP-0.08-0.1*h.z)/0.5);
  float r = mix(23.8+4.8*h.y, 25.4+float(int(h.y*3.0))*0.8+0.42*(g.x-0.5)*(g.y+0.3), e), a = h.x*TAU-uT*0.0015, y = (g.z-0.5)*mix(2.6, 0.16, e);
  vec3 p = vec3(r*sin(a), y, r*cos(a)); float px = pxPorUnidad(p), t = 0.012+0.05*g.y*g.y*g.y, rp = t*px, dist = length(p-uOjo); t = max(t, 0.75/px);
  vec3 l = normalize(p-uOjo); float f = 0.35+0.35*dot(-l, L)+1.6*pow(max(dot(l, L), 0.0), 6.0);
  vCol = mix(vec3(0.62,0.47,0.33), vec3(0.75,0.75,0.78), g.x)*f*min(rp*rp/0.56, 1.0)*sombraPlaneta(p)*smoothstep(1.0, 4.0, dist); vE = esquina()*1.5;
  gl_Position = px <= 0.0 || dist < 1.0 ? vec4(2.0,2.0,2.0,1.0) : proyectar(p+(uBase[0]*vE.x+uBase[1]*vE.y)*t); }`;
const FS_CASCOTE = `in vec2 vE; in vec3 vCol; out vec4 o; void main(){ float d = dot(vE, vE); o = vec4(vCol*exp(-d*1.6), 0.0); }`;

// ---------- Lo que se calcula en la CPU, una vez ----------
const azar = (n: number) => {
  let v = Math.imul(n | 0, 747796405) + 2891336453;
  v = Math.imul((v >>> ((v >>> 28) + 4)) ^ v, 277803737);
  return (((v >>> 22) ^ v) >>> 0) / 4294967296;
};
const ruido1 = (x: number, s: number) => mix(azar(Math.floor(x) + s * 9176), azar(Math.floor(x) + 1 + s * 9176), smooth(x - Math.floor(x)));
const ruido3 = (d: V3, f: number, s: number) => {
  const q = d.map((v) => v * f + 40), i = q.map(Math.floor), k = q.map((v, c) => smooth(v - i[c]!));
  let r = 0;
  for (let e = 0; e < 8; e++) {
    const o = [e & 1, (e >> 1) & 1, e >> 2];
    r += azar(i[0]! + o[0]! + (i[1]! + o[1]!) * 131 + (i[2]! + o[2]!) * 17161 + s * 999983) * o.reduce((w, b, c) => w * (b ? k[c]! : 1 - k[c]!), 1);
  }
  return r;
};

/** Perfil radial: R opacidad (τ/3), G brillo, B tono. Tres anillos grandes, huecos y cientos de surcos. */
function perfil(gl: WebGL2RenderingContext): WebGLTexture {
  const N = 2048, d = new Uint8Array(N * 4);
  const tramo = (r: number, a: number, b: number, s = 0.03) => smooth(clamp((r - a) / s + 0.5)) * smooth(clamp((b - r) / s + 0.5));
  for (let i = 0; i < N; i++) {
    const r = mix(ANILLO[0], ANILLO[1], (i + 0.5) / N);
    const surco = 0.45 * ruido1(r * 9, 1) + 0.3 * ruido1(r * 31, 2) + 0.25 * ruido1(r * 83, 3), aguja = ruido1(r * 47, 4) ** 3;
    const c = tramo(r, 12.45, 14.9, 0.2) * (0.05 + 0.13 * surco + 0.3 * aguja * ruido1(r * 5, 5));
    const b = tramo(r, 15.7, 18.65, 0.06) * (0.42 + 0.75 * (surco - 0.25) + 0.25 * smooth(clamp((r - 16.4) / 0.9)));
    const cas = tramo(r, 18.65, 19.95) * 0.022 + tramo(r, 19.55, 19.68, 0.02) * 0.09;
    const onda = 0.5 + 0.5 * Math.sin(170 * Math.max(r - 20, 0) ** 1.6);
    const a = tramo(r, 19.95, 22.75, 0.04) * (0.2 + 0.12 * surco + 0.08 * onda) * (1 - tramo(r, 22.05, 22.2, 0.02)) * (1 - tramo(r, 22.52, 22.55, 0.015));
    const f = tramo(r, 23.28, 23.36, 0.05) * 0.22;
    const t = clamp(c + b + cas + a + f);
    const claro = 0.3 + 0.42 * ruido1(r * 3.1, 9) + 0.38 * ruido1(r * 17, 6) + 0.24 * ruido1(r * 61, 7);
    d.set([t * 255, clamp(claro) * 255, clamp(0.22 + 0.5 * tramo(r, 19.5, 24, 0.8) + 0.6 * (ruido1(r * 4.3, 8) - 0.5)) * 255, 255], i * 4);
  }
  const tex = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  filtrar(gl, gl.CLAMP_TO_EDGE);
  return tex;
}
function filtrar(gl: WebGL2RenderingContext, borde: number) {
  gl.generateMipmap(gl.TEXTURE_2D);
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, borde], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
}

const FRANJAS = 16; // las 4 primeras, del arrastre; las demás, de las nubes
let horno: { lado: number; franja: number; arrastre: WebGLTexture; nubes: WebGLTexture; fbo: WebGLFramebuffer } | null = null;

/** Hornea una franja del mapa de nubes (una sola vez por contexto). Devuelve true cuando está entero. */
function hornear(k: Pincel, calidad: number): boolean {
  if (mapa) return true;
  const gl = k.gl;
  if (!k.usar(prog.arrastre!) || !k.usar(prog.nubes!)) return false;
  const antes = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null, crear = !horno;
  const textura = (w: number, formato: number) => {
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, Math.log2(w) + 1, formato, w, w);
    return tex;
  };
  const destino = (tex: WebGLTexture) => {
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  };
  if (!horno) {
    const lado = calidad === 0 ? 512 : 1024;
    horno = { lado, franja: 0, arrastre: textura(lado / 2, gl.RGBA16F), nubes: textura(lado, gl.RGBA8), fbo: gl.createFramebuffer()! };
  }
  const h = horno;
  gl.bindFramebuffer(gl.FRAMEBUFFER, h.fbo);
  if (crear && !destino(h.arrastre)) {
    gl.deleteTexture(h.arrastre);
    h.arrastre = textura(h.lado / 2, gl.RGBA8);
  }
  const primera = h.franja < 4, w = primera ? h.lado / 2 : h.lado, n = primera ? 4 : FRANJAS - 4, f = primera ? h.franja : h.franja - 4;
  const y0 = Math.round((f * w) / n), y1 = Math.round(((f + 1) * w) / n), tex = primera ? h.arrastre : h.nubes;
  destino(tex);
  gl.viewport(0, 0, w, w);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, y0, w, y1 - y0);
  k.pantalla(primera ? prog.arrastre! : prog.nubes!, { uRes: [w, w], uEsc: 0.5, ...(primera ? {} : { uArrastre: h.arrastre }) });
  gl.disable(gl.SCISSOR_TEST);
  if (f === n - 1) {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    filtrar(gl, gl.REPEAT);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, antes);
  gl.viewport(0, 0, k.ancho, k.alto);
  if (++h.franja < FRANJAS) return false;
  gl.deleteFramebuffer(h.fbo);
  gl.deleteTexture(h.arrastre);
  mapa = h.nubes;
  horno = null;
  return true;
}

const prog: Partial<Record<'arrastre' | 'nubes' | 'planeta' | 'anillo' | 'grano' | 'orbita' | 'luna' | 'roca' | 'cascote', Programa>> = {};
let mapa: WebGLTexture | null = null, surcos: WebGLTexture, rocas: Malla[] = [];

const PI2 = Math.PI * 2;
/** Punto del rayo que sale de la cámara hacia (x, y) de pantalla, a `z` de fondo. */
const enPantalla = (q: Pose, e: readonly [V3, V3, V3], x: number, y: number, z: number): V3 => suma(suma(q.ojo, por(e[2], z)), suma(por(e[0], (x - q.desvio[0]) * q.fov * z), por(e[1], (y - q.desvio[1]) * q.fov * z)));

/** Las lunas se sincronizan con p: al llegar van desfasadas; después acompañan a la cámara y apenas oscilan (resonancia). */
function lunas({ p, t, vertical }: Momento, aspecto: number): number[] {
  const orden = 1 - smooth(clamp(p / 0.32)), pose = poseDe(TOMAS, clamp(p), aspecto), e = ejes(pose), o = pose.ojo;
  return (vertical ? LUNAS_V : LUNAS).flatMap((l, i) => {
    const d = resta(enPantalla(pose, e, (l.x + l.dx * (p - 0.5)) * aspecto, l.y + l.dy * (p - 0.5), 1), o);
    const A = d[0] ** 2 + d[2] ** 2, B = o[0] * d[0] + o[2] * d[2], C = o[0] ** 2 + o[2] ** 2 - l.r ** 2;
    const c = suma(o, por(d, (-B + (l.delante ? -1 : 1) * Math.sqrt(Math.max(B * B - A * C, 0))) / A)); // corte con el cilindro de su órbita
    const az = Math.atan2(c[0], c[2]) + (orden * l.desfase + (0.9 - i * 0.07) * Math.sin(t * (0.12 - i * 0.008) + i * 1.3)) * GRADO;
    return [l.r * Math.sin(az), c[1] * (1 - 0.7 * orden), l.r * Math.cos(az), l.a];
  });
}

/** Rocas: sitio en el encuadre de llegada (x, y, fondo), tamaño, eje y carril final. Las primeras cierran la puerta. */
const PUERTA = [[1.0, 0.72, 6.2, 1.5], [0.2, 0.78, 8.5, 1.45], [0.02, -0.28, 5.4, 0.85], [0.98, -0.62, 4.4, 0.72], [0.5, 0.05, 10, 1.5], [-0.8, 0.95, 4.2, 0.8], [0.72, 0.36, 8, 0.75], [0.34, -0.62, 6.5, 0.7]] as const;
const ROCAS = Array.from({ length: 104 }, (_, i) => {
  const h = (n: number) => azar(i * 23 + n * 7 + 311), g = PUERTA[i], z = 3.4 + 9 * h(2);
  const c = h(8) * 2 - 1, w = h(9) * PI2, q = Math.sqrt(1 - c * c);
  return {
    x: g?.[0] ?? 0.42 + 1.5 * (h(0) + h(10) - 1), y: g?.[1] ?? 0.12 + 1.9 * (h(1) - 0.5), z: g?.[2] ?? z, a: g?.[3] ?? (0.05 + 0.42 * h(3) ** 3) * (0.6 + z * 0.07),
    eje: [q * Math.cos(w), c, q * Math.sin(w)] as V3, fase: h(4) * PI2, gira: 0.04 + 0.1 * h(5), sale: h(6), carril: 25.4 + Math.floor(h(7) * 3) * 0.8 + 0.2 * (h(11) - 0.5), lejos: h(12), alto: (h(13) - 0.5) * 0.3,
  };
});
/** Dibuja las rocas de lejos a cerca, con la malla que pide su tamaño en pantalla. */
function piedras(k: Pincel, { p, t, vertical, calidad }: Momento, aspecto: number, datos: Datos) {
  const pose = poseDe(TOMAS, 0, aspecto), e = ejes(pose), { ojo, ejes: ahora, fov } = k.vista, vistas: { z: number; malla: number; s: number[]; g: number[] }[] = [];
  ROCAS.slice(0, [30, 76, 104][calidad]).forEach((q, i) => {
    const x = (vertical ? (q.x - 0.42) * 1.15 : q.x) * aspecto, y = vertical ? 0.32 + q.y * 0.6 : q.y;
    const abre = smooth(clamp((p - 0.01 - 0.05 * q.sale) / 0.26)), va = smooth(clamp((p - 0.04 - 0.08 * q.sale) / 0.36));
    // Primero se aparta del centro del paso; luego viaja a su carril del cinturón.
    const dx = x - pose.desvio[0] * 0.9, dy = y - pose.desvio[1] - 0.05, n = (1.5 * abre) / Math.max(0.35, Math.hypot(dx, dy));
    const a = enPantalla(pose, e, x + dx * n * aspecto, y + dy * n, q.z), r0 = Math.hypot(a[0], a[2]), az0 = Math.atan2(a[0], a[2]);
    const az = az0 + (dx > 0 ? 1 : -1) * (0.3 + 2.7 * q.lejos) * va - t * 0.0015, r = mix(r0, q.carril, va * va), tam = q.a * mix(1, 0.5, va);
    const s: V3 = [r * Math.sin(az), mix(Math.max(a[1], q.a * 1.1), q.alto, va) + 0.04 * Math.sin(t * 0.25 + q.fase) * (1 - va), r * Math.cos(az)];
    const z = punto(resta(s, ojo), ahora[2]), px = ((tam / Math.max(z, 0.1)) * k.alto) / (2 * fov);
    if (z < -tam || px < 0.5) return;
    const m = (q.fase + t * q.gira + p * 2.2) / 2, sn = Math.sin(m);
    vistas.push({ z, malla: (i % 3) * 4 + (px > 90 && calidad ? 3 : px > (calidad ? 36 : 60) ? 2 : px > 12 ? 1 : 0), s: [...s, tam], g: [...por(q.eje, sn), Math.cos(m)] });
  });
  vistas.sort((a, b) => b.z - a.z);
  for (let i = 0; i < vistas.length; ) {
    let j = i + 1;
    while (j < vistas.length && vistas[j]!.malla === vistas[i]!.malla && j - i < TANDA) j++;
    const tanda = vistas.slice(i, j);
    k.mallas(prog.roca!, { ...datos, uSitio: tanda.flatMap((v) => v.s), uGiro: tanda.flatMap((v) => v.g) }, rocas[vistas[i]!.malla]!, j - i);
    i = j;
  }
}

export const astro: Astro = {
  id: 'gigante',
  radio: 50,
  tono: [[0.42, 0.40, 0.52], [0.62, 0.44, 0.30]],
  tomas: TOMAS,
  preparar(k) {
    mapa = horno = null;
    surcos = perfil(k.gl);
    Object.assign(prog, {
      arrastre: k.programa('gigante/arrastre', null, FS_ARRASTRE),
      nubes: k.programa('gigante/nubes', null, FS_NUBES),
      planeta: k.programa('gigante/planeta', null, FS_PLANETA),
      anillo: k.programa('gigante/anillo', null, FS_ANILLO),
      grano: k.programa('gigante/grano', VS_GRANO, FS_GRANO),
      orbita: k.programa('gigante/orbita', VS_ORBITA, FS_ORBITA),
      luna: k.programa('gigante/luna', VS_LUNA, FS_LUNA),
      roca: k.programa('gigante/roca', VS_ROCA, FS_ROCA),
      cascote: k.programa('gigante/cascote', VS_CASCOTE, FS_CASCOTE),
    });
    // Tres rocas distintas: alargadas, con lomas, aristas y golpes.
    rocas = [0, 1, 2].flatMap((s) => {
      const golpes = Array.from({ length: 7 }, (_, i) => {
        const z = azar(i * 3 + s * 50) * 2 - 1, a = azar(i * 3 + 1 + s * 50) * 2 * Math.PI, q = Math.sqrt(1 - z * z);
        return { d: [q * Math.cos(a), z, q * Math.sin(a)] as V3, r: 0.25 + 0.45 * azar(i * 3 + 2 + s * 50) };
      });
      const forma = (d: V3) => {
        let r = 1 / Math.hypot(d[0] / 1.25, d[1] / (0.7 + 0.08 * s), d[2] / 0.9);
        r *= 0.66 + 0.55 * ruido3(d, 1.4, s) + 0.24 * Math.abs(ruido3(d, 2.9, s + 5) * 2 - 1) + 0.05 * ruido3(d, 8, s + 9);
        for (const g of golpes) {
          const x = Math.hypot(d[0] - g.d[0], d[1] - g.d[1], d[2] - g.d[2]) / g.r;
          if (x < 1.3) r -= g.r * 0.3 * (x < 1 ? 1 - x * x : 0) - g.r * 0.05 * Math.exp(-(((x - 1) / 0.14) ** 2));
        }
        return r;
      };
      return [1, 2, 3, 4].map((n) => k.icosfera(n, forma)); // de lejos a primer plano
    });
  },
  adelantar: hornear,
  dibujar(k, m) {
    if (!mapa) return;
    const lejos = 1 - smooth(clamp((m.dist - 70) / 90)); // lo fino desaparece de lejos
    const aspecto = k.ancho / k.alto, datos: Datos = { uMapa: mapa, uPerfil: surcos, uLunas: lunas(m, aspecto), uHalo: 0, uCalma: m.vertical ? [-0.35, 0.3, 0, 1] : [-0.75, 0.25, 0.94, 0.34] };
    k.cuerpo(prog.planeta!, datos, R * 1.08, [0, 0, 0], 'solido');
    k.sellos(prog.luna!, datos, 8, 'solido');
    k.cuerpo(prog.anillo!, datos, ANILLO[1] * 1.01, [0, 0, 0], 'tapa');
    if (lejos > 0) {
      k.cintas(prog.orbita!, { ...datos, uAten: lejos }, 160, 8, 'suma');
      k.sellos(prog.cascote!, datos, [90, 800, 1600][m.calidad]!, 'suma');
      if ((k.comunes.uFocoK as number) > 0) k.sellos(prog.luna!, { ...datos, uHalo: 1 }, 8, 'suma'); // el halo suma y no tapa los anillos
      piedras(k, m, aspecto, datos);
      if (Math.abs(k.vista.ojo[1]) < 3.6) k.sellos(prog.grano!, datos, [160, 1800, 4000][m.calidad]!, 'tapa');
    }
  },
};
