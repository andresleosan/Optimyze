// Lo que da luz: la nube (volumen de verdad, a un tercio de resolución), la estrella con su capullo y sus chorros, y el disco.
// Procedencia: escrito para este proyecto. Muestreo equiangular, dispersión simple, avance de una textura en dos fases y la
// forma de la estela de un planeta en su disco son técnicas y fórmulas publicadas, de dominio público.
import type { Pincel, Programa } from '../../nucleo/pincel';
import { E1, E2, GLSL, S, datos, tramo, type Cuadro } from './comun';
import { punto, resta } from '../../nucleo/mate';

const FS_NUBE = GLSL + `uniform float uNube, uCae, uEstrella, uCuna, uFrente, uHueco; out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo-S; float Rm = mix(60.0, 34.0, uCae); vec2 h = cortaEsfera(ro, rd, vec3(0), Rm);
  if(h.y < 0.0){ o = vec4(0); return; }
  float t0 = max(h.x, 7.0), tc = -dot(ro, rd), D = max(sqrt(max(dot(ro,ro)-tc*tc, 0.0)), 2.5);
  int n = uCalidad == 0 ? 11 : uCalidad == 1 ? 20 : 30; float a0 = atan((t0-tc)/D), da = (atan((h.y-tc)/D)-a0)/float(n);   // más muestras cerca de la luz
  float az = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715)))), T = 1.0; vec3 L = vec3(0);
  for(int i=0;i<30;i++){ if(i >= n) break;
    float an = a0+(float(i)+0.35+(uCalidad == 0 ? 0.10 : 0.30)*az)*da, t = tc+D*tan(an), dt = (D*D+cuad(t-tc))/D*da; vec3 q = ro+rd*t; float r = max(length(q), 0.01), y = dot(q, N);
    // cada capa viene de más lejos de donde está: al caer se estira hacia el centro, y al girar se enrolla
    float rL = pow(pow(r, 1.5)+uCae*170.0, 0.66667); vec3 u = girarEje(q/r, N, -uCae*17.0/(r+4.0)-uT*0.012), w = u*rL*0.105+vec3(3.1,7.7,1.3);
    float forma = exp(-cuad(y/mix(34.0, 2.2+0.34*r, uCae)))*exp(-2.6*cuad(r/Rm))*smoothstep(uHueco*0.55, uHueco+0.01, r)*smoothstep(7.0, 24.0, t);
    if(forma < 0.015) continue;
    vec3 e = u*(r*0.23+1.4)+vec3(5.0,2.0,8.0); vec4 A = ruido4(w), B = ruido4(e+A.yzw*1.3), C = uCalidad == 0 ? B.wzyx : ruido4(e*2.4+B.yzw*1.5);   // A cae y se estira; B y C son la turbulencia de aquí y ahora
    float v = A.x*0.40+B.x*0.38+C.x*0.22, polvo = smoothstep(0.42, 0.68, B.z*0.6+C.y*0.4);
    float den = smoothstep(0.42, 0.68, v+0.05*uCae)*forma*(0.12+0.46*uCae);
    float haz = mix(1.0, smoothstep(0.34, 0.66, ruido(u*4.2+vec3(0,uT*0.02,9.0))), smoothstep(1.0, 9.0, r));        // rayos entre el gas
    float llega = smoothstep(uFrente+5.0, uFrente-5.0, r), cer = 1.0/(1.0+0.034*r*r);
    vec3 luz = vec3(1.0,0.53,0.20)*uEstrella*llega*(cer*2.5+0.045)*haz + vec3(0.95,0.23,0.07)*uCuna*cer*1.5*(0.35+0.65*haz)
      + mix(vec3(0.050,0.040,0.150), vec3(0.19,0.060,0.060), smoothstep(0.35,0.7,B.y))*(0.22+0.9*exp(-r*0.075))*(0.15+0.85*A.z);
    float ex = exp(-den*dt); L += T*(1.0-ex)*luz*mix(1.25, 0.12, polvo); T *= ex; if(T < 0.03) break;
  }
  o = vec4(L, 1.0-T)*uNube;
}`;
const FS_FILTRA = `uniform sampler2D uTex; uniform vec2 uPaso; out vec4 o; void main(){ vec2 p = gl_FragCoord.xy/uRes;
  o = 0.25*(texture(uTex, p+uPaso*vec2(0.95,0.95))+texture(uTex, p+uPaso*vec2(-0.95,0.95))+texture(uTex, p+uPaso*vec2(0.95,-0.95))+texture(uTex, p-uPaso*0.95)); }`; // en pequeño: al lienzo grande llega ya filtrada, con una sola lectura

const FS_AMPLIA = `uniform sampler2D uTex; out vec4 o; void main(){ o = texture(uTex, gl_FragCoord.xy/uRes); }`;

const VS_LUZ = `uniform vec3 uPos; uniform float uTam; out vec2 vQ;
void main(){ vec2 e = esquina(); vQ = e*uTam; vec3 P = uPos + (uBase[0]*e.x+uBase[1]*e.y)*uTam; gl_Position = proyectar(P); }`;
const FS_ESTRELLA = GLSL + `uniform float uFuerza, uCuna; in vec2 vQ; out vec4 o;
void main(){
  float d = length(vQ), r = 1.15; vec3 c = vec3(0); vec2 u = vQ/max(d, 1e-3); float bor = smoothstep(uCalidad == 0 ? 15.0 : 26.0, 6.0, d);
  if(uFuerza > 0.0){
    float br = smoothstep(0.0, 0.7, uFuerza);                                              // sin fuerza queda una brasa: costra oscura y grietas
    if(d < r*1.02){ float z = sqrt(max(1.0-d*d/(r*r), 0.0)); vec3 n = vec3(vQ/r, z); float g = fbm(torcer(n*3.2+vec3(0,uT*0.05,0), 0.5), 4), gr = crestas(n*4.5+vec3(uT*0.03,0,4.0), 3);
      vec3 viva = mix(vec3(1.0,0.36,0.07), vec3(1.0,0.86,0.64), clamp(z*0.85+g*0.45-0.15, 0.0, 1.0)*br)*(0.9+2.3*z)*(0.70+0.7*g), brasa = vec3(0.85,0.10,0.015)*(0.05+1.1*pow(gr, 3.0))*(0.4+0.6*z);
      c = mix(brasa, viva, br)*smoothstep(r*1.02, r*0.95, d)*mix(smoothstep(r, 0.0, d), 1.0, br); }
    float f = max(d-r, 0.0), hil = ruido(vec3(u*3.4, uT*0.05))*0.6+ruido(vec3(u*8.5, 5.0-uT*0.07))*0.4;
    float ray = mix(1.0, smoothstep(0.25, 0.80, hil)*1.9, smoothstep(0.0, 5.0, f)*0.75);
    c += (vec3(1.0,0.66,0.34)*0.75*exp(-f*1.6)+vec3(1.0,0.58,0.26)*(0.62/(1.0+f*f*0.55)+0.055*exp(-f*0.16))*ray)*bor*br + vec3(0.8,0.09,0.02)*0.10*exp(-f*1.1)*(1.0-br);
  }
  if(uCuna > 0.0){                                                                          // el capullo: luz roja partida por el canto oscuro del disco
    vec2 e = normalize(vec2(dot(N,uBase[0]), dot(N,uBase[1]))); float y = dot(vQ, e), x = dot(vQ, vec2(e.y,-e.x)), n = ruido(vec3(vQ*0.55, uT*0.04))*0.6+ruido(vec3(vQ*1.3, 3.0))*0.4;
    float canto = exp(-cuad(y/(0.16+0.17*abs(x))))*smoothstep(9.0, 3.0, abs(x)), alas = smoothstep(0.1, 1.2, abs(y)/(0.35+0.55*abs(x)));
    c += (vec3(1.0,0.25,0.06)*exp(-d*0.55)*1.5+vec3(0.60,0.12,0.07)*exp(-d*0.24)*0.45)*(0.35+0.65*alas)*(0.55+0.9*n)*(1.0-0.93*canto)*bor*uCuna;
  }
  o = vec4(c, 0.0);
}`;
const VS_CHORRO = GLSL + `uniform float uLargo; out vec2 vQ;
void main(){ vec2 e = esquina(); vec3 P = S+N*e.y*uLargo*1.12, l = normalize(cross(N, P-uOjo)); vQ = vec2(e.x*2.2, e.y*uLargo*1.12); gl_Position = proyectar(P+l*vQ.x); }`;
const FS_CHORRO = `uniform float uLargo, uFuerza; in vec2 vQ; out vec4 o;
void main(){
  float y = abs(vQ.y), s = sign(vQ.y), ve = uT*0.7+uP*70.0, on = (ruido(vec3(y*0.55-ve*0.3, s*3.0, 1.0))-0.5)*0.10*y*0.4, x = vQ.x+on, w = 0.034+0.013*y;
  float nudo = pow(ruido(vec3(y*1.05-ve, s*5.0, 2.0)), 2.0)*2.6+0.25, fino = exp(-cuad(x/w)), vaina = exp(-cuad(x/(w*4.0)))*0.16;
  float f = y/uLargo, punta = exp(-cuad((f-1.0+cuad(x)*0.16)/0.035))*exp(-cuad(x/0.75))*0.55, cae = smoothstep(1.02, 0.80, f)*exp(-f*1.3);
  float pared = exp(-cuad((abs(x)-0.42*sqrt(y))/0.13))*exp(-y*0.42)*0.16*smoothstep(0.3, 1.2, y);
  o = vec4((mix(vec3(1.0,0.86,0.70), vec3(0.72,0.62,1.0), f)*(fino*1.9+vaina)*nudo*cae+mix(vec3(1.0,0.42,0.30), vec3(0.60,0.42,1.0), 0.4)*punta+vec3(1.0,0.50,0.22)*pared)*uFuerza*smoothstep(0.7, 1.4, y), 0.0);
}`;

// El dibujo del gas se hornea una vez en una textura polar (ángulo, radio). R: jirones; G: hebras finas; B: grumos; A: volutas grandes.
// La misma pieza, en una tira de un píxel de alto, hornea los surcos según el radio. R: gas que queda; G: cuánto brilla su canto.
const FS_HORNO = `out vec4 o;
float anillos(float r){                                                                      // huecos en los carriles (cada 2,55) y el de Júpiter, ancho
  float u = (r-6.5)/2.55, i = floor(u+0.5), f = abs(u-i), hi = 0.55+0.45*sin(i*2.4+0.6), d = smoothstep(0.13, 0.27, f)*mix(0.55, 1.0, sin(floor(u)*4.1)*0.5+0.5)+mix(0.04, 0.30, fract(i*0.618));
  d = mix(d, 1.0, smoothstep(6.0, 5.0, r)); float g = abs(r-32.0); d = mix(d, smoothstep(2.3, 3.4, g)*(r < 32.0 ? 1.5 : 1.15)*mix(1.0, 0.35, smoothstep(0.3, 0.0, abs(r-40.5)/2.0)), smoothstep(27.6, 28.2, r));
  return d; }
void main(){ vec2 u = gl_FragCoord.xy/uRes; if(uRes.y < 1.5){ float r = 2.0+50.0*u.x; o = vec4(anillos(r)*0.5, clamp((anillos(r+0.16)-anillos(r-0.16))*1.3, -0.5, 1.0)/1.5+0.3333, 0.0, 1.0); return; }
  float a = u.x*TAU, r = 2.0+50.0*u.y; vec2 c = vec2(cos(a), sin(a));
  vec3 w = torcer(vec3(c*1.6, r*0.30), 0.35); float n = fbm(vec3(w.xy*1.7, w.z*2.2), 6);
  float g = ruido(vec3(c*2.2, r*2.1))*0.30+ruido(vec3(c*3.4+7.0, r*4.6))*0.34+ruido(vec3(c*6.0+3.0, r*9.0))*0.36;
  vec2 k = rot(1.9*log(r))*c; vec3 v = torcer(vec3(k*2.0, r*0.13), 0.55); float b = fbm(v*1.6+5.0, 7), z = crestas(v*1.25+2.0, 5);
  o = vec4(smoothstep(0.25,0.75,n), smoothstep(0.18,0.82,g), smoothstep(0.28,0.72,b), smoothstep(0.15,0.75,z)); }`;
// El plano se dibuja como lo que es: así solo se calcula donde está, y lo que tapan los cuerpos ni se empieza.
const VS_DISCO = GLSL + `void main(){ vec2 e = esquina()*54.0; gl_Position = proyectar(S+E1*e.x+E2*e.y); }`;
const FS_DISCO = GLSL + `uniform sampler2D uGas, uSurcos; uniform vec3 uJupiterEn; uniform float uDisco, uCarriles, uEstrella, uCuna, uAJ, uTJ, uCrece, uFino; out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo-S; float dn = dot(rd, N), hy = dot(ro, N), tm = -hy/dn; if(tm < 0.0 || abs(dn) < 1e-3) discard;
  vec3 M = ro+rd*tm; float rm = length(M); if(rm > 54.0) discard;
  float px = uFino/pxPorUnidad(M+S), ad = sqrt(abs(dn)), lod = clamp(log2(px*13.0/(ad*sqrt(ad))), 0.0, 6.0), tau = uT*0.35+uP*9.0; int n = uCalidad == 0 ? 1 : uCalidad == 1 ? 2 : 5;
  vec3 L = vec3(0); float T = 1.0, lado = sign(hy);
  for(int i=0;i<5;i++){ if(i >= n) break;                                                   // capas de arriba abajo: el grosor se ve al mirarlo de lado
    float al = n == 1 ? 0.0 : 1.0-1.6*float(i)/float(n-1), t = (lado*al*min(0.10+0.016*rm, 0.6)-hy)/dn; vec3 q = ro+rd*t; float x = dot(q,E1), y = dot(q,E2), r = length(vec2(x,y)), a = atan(y, x);
    if(r < 2.0 || r > 52.0) continue;
    float om = 98.996/(r*sqrt(r)), f = fract(tau/7.0), v = (r-2.0)/50.0, gir = a-tau*0.55;    // gira más deprisa por dentro; dos fases que se relevan
    vec4 A = textureLod(uGas, vec2((gir-(om-0.55)*(f-0.5)*7.0)/TAU, v), lod), B = textureLod(uGas, vec2((gir-(om-0.55)*(fract(f+0.5)-0.5)*7.0)/TAU+0.37, v), lod), G = mix(B, A, 1.0-abs(2.0*f-1.0));
    float s = clamp(uCarriles*1.5-0.5*G.a, 0.0, 1.0), rr = r+(G.r-0.5)*0.55*(1.0-0.75*s); vec2 surco = textureLod(uSurcos, vec2((rr-2.0)/50.0, 0.5), 0.0).xy; float an = mix(surco.x*2.0, 0.72, smoothstep(0.35, 1.3, px/max(abs(dn), 0.03))*0.85), turbio = smoothstep(0.30, 0.95, G.b*0.75+G.a*0.5)*1.25;
    float d = mix(turbio, an*(0.50+0.55*G.r), s)*(0.35+1.05*G.g);
    float xj = r/32.0, da = a-uAJ+sign(r-32.0)*4.4*(0.6667*xj*sqrt(xj)-log(max(xj, 0.02))-0.6667); da -= TAU*floor(da/TAU+0.5);     // la onda que levanta Júpiter
    float lej = abs(r-32.0), onda = (exp(-cuad(da*r/(0.55+0.07*lej)))+0.45*exp(-cuad((abs(da)-2.4)*r/(0.9+0.09*lej))))*exp(-lej*0.062)*uCrece;
    d += onda*(0.35+0.8*G.g)*smoothstep(4.0, 9.0, r);
    d *= smoothstep(2.0, 5.0, r)*smoothstep(52.0, 36.0, r)*uDisco*(1.0-0.45*abs(al))*smoothstep(uTJ*1.02, uTJ*1.4+0.01, length(q+S-uJupiterEn));
    float canto = (surco.y*1.5-0.5)*s;                                             // la cara que mira a la estrella brilla
    float aj = a-uAJ; aj -= TAU*floor(aj/TAU+0.5); float som = 1.0-0.85*smoothstep(1.0, 0.5, abs(aj)*32.0/max(uTJ, 0.01))*smoothstep(31.0, 34.0, r)*smoothstep(52.0, 38.0, r);
    vec3 tono = mix(mix(vec3(1.0,0.60,0.27), vec3(0.88,0.34,0.145), smoothstep(4.0, 17.0, r)), vec3(0.33,0.215,0.40), smoothstep(15.0, 36.0, r));
    vec3 luz = tono*(uEstrella*(0.055+6.4/(r+2.5))*som*(1.0+canto)*(al > 0.0 ? 1.0 : n == 1 ? 0.9 : n == 2 ? 0.8 : 0.55)+uCuna*vec3(1.0,0.35,0.2)*0.6/(1.0+0.3*r)+0.012) + vec3(1.0,0.72,0.45)*onda*0.16*uEstrella;
    float ex = exp(-d*(n == 1 ? 1.7 : n == 2 ? 1.06 : 0.42)/max(ad, 0.3)); L += T*(1.0-ex)*luz; T *= ex;
  }
  o = vec4(L, (1.0-T)*0.75);
}`;

let nube: Programa, filtra: Programa, amplia: Programa, estrella: Programa, chorro: Programa, horno: Programa, disco: Programa, discoAmplia: Programa;
interface Lienzo { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number }
let aparte: Lienzo[] = [], medio: Lienzo | null = null, gas: Lienzo | null = null, surcos: Lienzo | null = null, rincon: Lienzo | null = null, trozo = 0, tibios = 0, suyo: Pincel | null = null;

function lienzo(k: Pincel, w: number, h: number, hdr: boolean): Lienzo {
  const gl = k.gl, tex = gl.createTexture()!, fbo = gl.createFramebuffer()!, antes = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (hdr) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : gl.RGBA8, w, h);
  else gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, hdr ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, hdr ? gl.CLAMP_TO_EDGE : gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, antes);
  return { tex, fbo, w, h };
}
/** El mismo lienzo si ya mide eso; si no, otro. */
function ajustar(k: Pincel, l: Lienzo | null | undefined, w: number, h: number): Lienzo {
  if (l?.w === w && l.h === h) return l;
  if (l) { k.gl.deleteTexture(l.tex); k.gl.deleteFramebuffer(l.fbo); }
  return lienzo(k, w, h, true);
}
/** Dibuja en otro lienzo y deja el del motor como estaba. */
function en(k: Pincel, l: Lienzo, dibuja: () => void) {
  const gl = k.gl, antes = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null, { ancho, alto } = k;
  const pon = (f: WebGLFramebuffer | null, w: number, h: number) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); k.ancho = w; k.alto = h; k.comunes.uRes = [w, h]; };
  pon(l.fbo, l.w, l.h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  dibuja();
  pon(antes, ancho, alto);
}

export function prepararCielo(k: Pincel) {
  if (k !== suyo) { aparte = []; medio = gas = surcos = rincon = null; trozo = tibios = 0; suyo = k; } // otro contexto: lo de antes ya no vale (`regreso` también prepara esta pieza)
  nube = k.programa('origen-nube', null, FS_NUBE);
  filtra = k.programa('origen-nube-filtra', null, FS_FILTRA);
  amplia = k.programa('origen-nube-amplia', null, FS_AMPLIA);
  estrella = k.programa('origen-estrella', VS_LUZ, FS_ESTRELLA);
  chorro = k.programa('origen-chorro', VS_CHORRO, FS_CHORRO);
  horno = k.programa('origen-horno', null, FS_HORNO);
  disco = k.programa('origen-disco', VS_DISCO, FS_DISCO);
  discoAmplia = k.programa('origen-disco-amplia', VS_DISCO, FS_AMPLIA);
}
const TROZOS = 8; // franjas del gas: una por llamada
/** El gas horneado, o null mientras se hace. */
export function gasHorneado(k: Pincel): WebGLTexture | null {
  if (trozo < TROZOS) {
    if (!k.usar(horno)) return null;
    const gl = k.gl, l = (gas ??= lienzo(k, 1024, 512, false)), alto = l.h / TROZOS;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, trozo * alto, l.w, alto);
    en(k, l, () => k.pantalla(horno));
    gl.disable(gl.SCISSOR_TEST);
    if (++trozo < TROZOS) return null;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, l.tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    surcos = lienzo(k, 2048, 1, true);
    en(k, surcos, () => k.pantalla(horno));
  }
  return gas!.tex;
}
/** Hay GPU que terminan de compilar en el primer uso: cada programa del origen se estrena en un lienzo de 1x1, uno por llamada. */
export function calentar(k: Pincel): boolean {
  const todos = k.encargados('origen-'), p = todos[tibios], tex = gas!.tex;
  if (!p) return true;
  if (!k.usar(p) && !p.roto) return false;
  if (!rincon) {
    const gl = k.gl, z = gl.createRenderbuffer(), antes = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
    rincon = lienzo(k, 1, 1, true);
    gl.bindRenderbuffer(gl.RENDERBUFFER, z);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 1, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rincon.fbo);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); // los mismos formatos que el lienzo del motor
    gl.bindFramebuffer(gl.FRAMEBUFFER, antes);
  }
  en(k, rincon, () => k.sellos(p, { uTex: tex, uGas: tex, uSurcos: tex, uM0: tex, uM1: tex, uM2: tex, uM3: tex }, 1, 'tapa'));
  return ++tibios >= todos.length;
}
/** La estrella tapada por el polvo: un rescoldo desde el principio, que se aviva cuando la nube se hunde. */
const cuna = (c: Cuadro) => (0.34 + 0.66 * tramo(0.415, 0.46, c.p)) * (1 - tramo(0.46, 0.515, c.p)) * tramo(-0.3, -0.05, c.p);

export function dibujarNube(k: Pincel, c: Cuadro) {
  if (c.nube <= 0) return;
  const menos = c.calidad === 0 ? 4 : 3, w = Math.ceil(k.ancho / menos), h = Math.ceil(k.alto / menos);
  aparte = [0, 1].map((i) => ajustar(k, aparte[i], w, h));
  const [cruda, limpia] = aparte as [Lienzo, Lienzo];
  en(k, cruda, () => k.pantalla(nube, { ...datos(c), uCuna: cuna(c), uFrente: 75 * tramo(0.445, 0.545, c.p), uHueco: 26 * tramo(0.50, 0.64, c.p) }));
  en(k, limpia, () => k.pantalla(filtra, { uTex: cruda.tex, uPaso: [1 / w, 1 / h] }));
  k.pantalla(amplia, { uTex: limpia.tex });
}
export function dibujarEstrella(k: Pincel, c: Cuadro) {
  const cu = cuna(c), ch = tramo(0.425, 0.47, c.p) * (1 - tramo(0.52, 0.575, c.p));
  if (c.estrella > 0 || cu > 0) k.sellos(estrella, { uPos: S, uTam: c.calidad === 0 ? 14 : 23, uFuerza: c.estrella, uCuna: cu }, 1);
  if (ch > 0) k.sellos(chorro, { uLargo: 3 + 15 * tramo(0.425, 0.52, c.p), uFuerza: 0.35 * ch }, 1);
}
export function dibujarDisco(k: Pincel, c: Cuadro, tj: number) {
  const cuanto = tramo(0.47, 0.57, c.p) * (1 - 0.5 * tramo(0.625, 0.67, c.p)) * (1 - ((c.calidad === 0 ? 1 : 0.82) - 0.35 * c.fin) * tramo(0.79, 0.87, c.p) * (1 - 0.45 * c.falta[1])), tex = cuanto > 0 ? gasHorneado(k) : null;
  if (!tex) return;
  const j = resta(c.jupiterEn, S), media = c.calidad === 0 && c.fin === 0;
  const d = { ...datos(c), uGas: tex, uSurcos: surcos!.tex, uDisco: cuanto, uCuna: cuna(c), uAJ: Math.atan2(punto(j, E2), punto(j, E1)), uTJ: tj, uCrece: c.jupiter, uFino: media ? 0.75 : 1 };
  if (!media) return k.sellos(disco, d, 1, 'tapa');
  const l = (medio = ajustar(k, medio, Math.ceil(k.ancho / 2), Math.ceil(k.alto / 2))); // de cerca el gas es difuso y basta media resolución; los cuerpos lo recortan nítido al ampliarlo
  en(k, l, () => k.sellos(disco, d, 1, 'libre'));
  k.sellos(discoAmplia, { uTex: l.tex }, 1, 'tapa');
}
