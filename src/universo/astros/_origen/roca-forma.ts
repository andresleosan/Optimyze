// La primera roca, su cuerpo: un cometa de dos lóbulos con acantilados, pozos de fondo plano y hielo limpio.
// La forma se hornea una vez en una textura 3D de distancias; al dibujar basta una lectura por paso, y eso paga sombras propias de verdad.
// Procedencia: escrito para este proyecto. Trazado de esferas sobre campos de distancia: técnica de dominio público.
import type { Pincel, Programa } from '../../nucleo/pincel';
import type { V3 } from '../../nucleo/mate';
import { GLSL } from './comun';

/** Lectura de la forma: la distancia va en el primer canal; sin texturas de coma flotante, en dos (alto y bajo), que se interpolan bien porque deshacerlos es lineal. */
export const FORMA = `uniform sampler3D uForma; uniform float uCero; vec4 leer(vec3 p){ return textureLod(uForma, p*0.5+0.5, 0.0); } float dist(vec3 p){ vec4 c = leer(p); return c.r+c.g/255.0-uCero; }\n`;
const FS_HORNO = `uniform float uCapa, uLado, uCero; out vec4 o;
float une(float a, float b, float k){ float h = max(k-abs(a-b), 0.0)/k; return min(a,b)-h*h*k*0.25; }
float corta(float a, float b, float k){ return -une(-a, -b, k); }
float huevo(vec3 p, vec3 r){ float a = length(p/r), b = length(p/(r*r)); return a*(a-1.0)/max(b, 1e-4); }
float hielo;
float lobulo(vec3 p, vec3 r, uint s, int caras, int pozos){
  float d = huevo(p, r), m = min(r.x, min(r.y, r.z));
  for(int i=0;i<12;i++){ if(i >= caras) break; vec3 n = enEsfera(s+uint(i)*3u); d = corta(d, dot(p,n)-length(n*r)*mix(0.70, 0.96, h1(s+uint(i)*5u+1u)), 0.022); }          // caras planas: acantilados y aristas
  for(int i=0;i<10;i++){ if(i >= pozos) break; vec3 z = h3(s+uint(i)*7u+90u), n = enEsfera(s+uint(i)*11u+50u); float ra = m*mix(0.13, 0.46, z.x*z.x), ho = ra*mix(0.35, 0.75, z.y); vec3 c = n*length(n*r)*0.88, q = p-c; float x = dot(q,n), l = length(q-n*x);
    float pozo = corta(l-ra*(1.0+0.25*(ruido(p*7.0)-0.5)), abs(x)-ho, 0.02); d = corta(d, -pozo, 0.018); if(z.z > 0.72) hielo = max(hielo, smoothstep(0.03, -0.02, l-ra)*smoothstep(0.10, 0.02, abs(x+ho))); }   // pozos de pared recta; en algunos asoma el hielo
  return d; }
float forma(vec3 p){
  hielo = 0.0; vec3 q = p+(ruido4(p*1.7+3.0).xyz-0.5)*0.24+(ruido4(p*4.3+9.0).xyz-0.5)*0.075;
  float d = une(lobulo(q-vec3(-0.31,-0.05,0.0), vec3(0.58,0.46,0.49), 311u, 11, 9), lobulo(q-vec3(0.49,0.15,0.05), vec3(0.37,0.36,0.33), 977u, 9, 6), 0.09);
  float ca = dot(q, vec3(0.28,0.92,0.27))*8.0+ruido(p*2.0)*1.6, es = abs(fract(ca)-0.5)*2.0; d += 0.016*(es-0.5)*smoothstep(0.35, 0.65, ruido(p*2.6+20.0));                   // capas, como en un corte de terreno
  return d-(crestas(p*3.3, 4)-0.42)*0.115-(fbm(p*10.0, 3)-0.44)*0.070; }
void main(){ vec3 p = (vec3(gl_FragCoord.xy, uCapa+0.5)/uLado)*2.0-1.0; float d = forma(p), z = clamp(d+0.5, 0.0, 1.0)*255.0; vec3 w = torcer(p*2.2+5.0, 0.4);
  float veta = smoothstep(0.022, 0.006, abs(ruido(w*1.5)-0.5))*smoothstep(0.50, 0.68, ruido(p*2.3+40.0)), placa = smoothstep(0.60, 0.70, fbm(w*1.9+8.0, 4)*1.07);
  o = vec4(uCero > 0.0 ? vec2(floor(z)/255.0, fract(z)) : vec2(d, 0.0), clamp(max(max(hielo, veta), placa), 0.0, 1.0), crestas(w*1.8, 4)); }`;

const FS_ROCA = GLSL + FORMA + `uniform vec3 uCentro, uRumbo, uLuzDe; uniform mat3 uGiro; uniform float uTam, uArde, uLlama; out vec4 o;
vec3 calor(float T){ return mix(mix(vec3(0.42,0.030,0.004), vec3(1.0,0.24,0.030), smoothstep(0.0, 0.45, T)), vec3(1.0,0.60,0.20), smoothstep(0.55, 1.15, T))*T; }
vec4 guijarros(vec3 q){ vec3 b = floor(q-0.5); vec4 s = vec4(0); for(int i=0;i<8;i++){ vec3 c = b+vec3(i&1,(i>>1)&1,i>>2); ivec3 k = ivec3(c)+512; vec3 z = h3(uint(k.x)+uint(k.y)*1031u+uint(k.z)*65537u); if(z.x > 0.6) continue;
  vec3 d = q-(c+0.5+(z.zxy-0.5)*0.6); float ra = 0.10+0.30*z.y*z.y, l = length(d)/ra; s += vec4(d/ra*smoothstep(1.0, 0.75, l), smoothstep(1.7, 1.0, l)*step(1.0, l)); } return s; }   // piedras sueltas y la sombra que las posa
void main(){
  vec3 rw = rayo(gl_FragCoord.xy), rd = rw*uGiro, ro = (uOjo-uCentro)*uGiro/uTam; vec2 h = cortaEsfera(ro, rd, vec3(0), 0.99); if(h.y < 0.0) discard;
  float pix = 1.0/(pxPorUnidad(uCentro)*uTam), t = max(h.x, 0.0), cerca = 9.0, tc = t, d = 1.0; int pasos = uCalidad == 0 ? 30 : 56;
  for(int i=0;i<56;i++){ if(i >= pasos) break; d = dist(ro+rd*t); if(d < cerca){ cerca = d; tc = t; } if(d < pix*0.4 || t > h.y) break; t += max(d*0.72, 0.004); }
  float a = clamp(1.5-cerca/pix, 0.0, 1.0); if(a <= 0.0) discard;
  vec3 p = ro+rd*tc; vec2 e = vec2(1,-1)*max(0.022, pix*0.7); vec3 n = normalize(e.xyy*dist(p+e.xyy)+e.yyx*dist(p+e.yyx)+e.yxy*dist(p+e.yxy)+e.xxx*dist(p+e.xxx));
  vec4 F = leer(p); float hie = smoothstep(0.42, 0.60, F.b*(0.10+1.55*fbm(p*15.0, uCalidad == 0 ? 2 : 4))), gr = 0.0; vec3 b = vec3(0); vec4 G = vec4(0);
  // detalle fino, hasta el tamaño del píxel
  float am = 0.40, fr = 13.0; for(int i=0;i<5;i++){ float w = clamp(1.6-3.0*fr*pix, 0.0, 1.0); if(w <= 0.0) break; vec4 r = ruido4(p*fr+float(i)*7.1)-0.5; b += r.xyz*am*w; gr += r.w*w*0.5; fr *= 2.1; am *= 0.95; }
  if(uCalidad > 0){ G = guijarros(p*17.0)*clamp(1.6-34.0*pix, 0.0, 1.0); if(uCalidad > 1) G += guijarros(p*41.0+7.0)*0.8*clamp(1.6-82.0*pix, 0.0, 1.0); }
  float capas = sin(dot(p, vec3(0.28,0.92,0.27))*62.0+ruido(p*5.0)*9.0)*(1.0-abs(n.y))*clamp(1.6-20.0*pix, 0.0, 1.0);
  b *= mix(1.0, 0.40, hie); vec3 nf = normalize(n+(b-n*dot(b,n))*2.3+G.xyz*1.0*(1.0-hie)+vec3(0.28,0.92,0.27)*capas*0.22*(1.0-hie)); nf = normalize(mix(nf, n, 0.15));
  vec3 L = uLuzDe*uGiro, V = -rd, W = normalize(-uCentro)*uGiro, E = normalize(S-uCentro)*uGiro; float som = 1.0, x = 0.035, ao = 1.0, mv = max(dot(nf,V), 0.0);
  int ps = uCalidad == 0 ? 10 : 26; for(int i=0;i<26;i++){ if(i >= ps) break; float s = dist(p+n*0.030+L*x); som = min(som, 0.5+0.5*s/(0.055*x+0.004)); if(som <= 0.0 || x > 1.3) break; x += clamp(s*0.75, uCalidad == 0 ? 0.05 : 0.020, uCalidad == 0 ? 0.16 : 0.08); } som = smoothstep(0.0, 1.0, max(som, 0.0));
  ao = clamp(1.0-3.2*(0.05-dist(p+n*0.05))-1.8*(0.14-dist(p+n*0.14))-0.9*(0.28-dist(p+n*0.28)), 0.05, 1.0);
  float ml = max(dot(nf,L), 0.0), luna = 1.25*ml/(ml+mv*0.35+0.30);                                                                                                             // polvo oscuro: refleja como la Luna, no como el yeso
  vec3 piel = mix(vec3(0.030,0.026,0.024), vec3(0.082,0.066,0.054), clamp(0.5+gr*1.5+(F.a-0.45)*0.9, 0.0, 1.0))*(1.0-0.45*G.w), limpio = vec3(0.44,0.49,0.52)*(0.75+gr*1.4);
  vec3 alb = mix(piel, limpio, hie), sol = vec3(1.0,0.80,0.57)*10.0;
  vec3 col = alb*sol*luna*som*mix(1.0, 0.62, hie);
  float fino = smoothstep(0.02, 0.16, dist(p+L*0.24)+0.10), paso = clamp(dot(n,L)*0.5+0.62, 0.0, 1.0)*fino; col += hie*vec3(0.12,0.27,0.42)*0.50*paso*paso*ao*(0.45+1.1*ruido(p*7.0+9.0))*(0.7+gr);                                  // el hielo deja pasar la luz, azulada
  vec3 H = normalize(L+V); float br = max(dot(normalize(n+b*1.3),H), 0.0); col += hie*sol*som*(pow(br, 90.0)*0.9+pow(br, 14.0)*0.05);
  float roz = pow(1.0-max(dot(n,V), 0.0), 3.0); col += (alb*1.6+0.035)*roz*(vec3(1.0,0.15,0.04)*3.4*smoothstep(-0.15, 0.6, dot(nf,E))+sol*0.40*som*smoothstep(-0.1, 0.5, dot(nf,L)));              // contorno: rescoldo de la estrella y del faro
  float cw = R*R/dot(uCentro,uCentro); col += alb*vec3(1.0,0.34,0.10)*(1.6+18.0*cw)*max(dot(nf,W)*0.8+0.2, 0.0)*ao;                                                                               // el mundo la alumbra por debajo
  col += min(alb, vec3(0.16))*vec3(0.12,0.17,0.30)*1.6*ao*(0.25+0.75*mv);
  // al rojo: por delante primero, y por las grietas
  float fr2 = dot(nf, uRumbo*uGiro), T = 0.95*uArde*(smoothstep(-0.25, 0.95, fr2+(F.a-0.45)*1.1)+0.55*smoothstep(0.52, 0.74, F.a)*uArde); T = clamp((T+(0.22+0.30*max(fr2, 0.0))*smoothstep(0.55, 1.0, uArde))*(0.75+gr), 0.0, 1.25); col = col*(1.0-0.6*min(T, 1.0))+calor(T*mix(0.45, 1.0, smoothstep(0.35, 0.95, uArde)))*2.1;
  col += alb*vec3(1.0,0.50,0.16)*uLlama*3.0*max(0.10+0.90*fr2, 0.0);
  gl_FragDepth = a < 0.92 ? 1.0 : profundidad(uOjo+rw*tc*uTam); o = vec4(col*a, a); }`;

let horno: Programa, roca: Programa, deQuien: Pincel | undefined, tex: WebGLTexture | null = null, fbo: WebGLFramebuffer | null = null, capas = 0, lado = 96, fina = false;
export function prepararForma(k: Pincel) {
  horno = k.programa('origen-piedra-horno', null, FS_HORNO);
  roca = k.programa('origen-piedra', null, FS_ROCA);
  if (deQuien === k) return;
  deQuien = k;
  tex = fbo = null;
  fina = !!(k.gl.getExtension('EXT_color_buffer_float') || k.gl.getExtension('EXT_color_buffer_half_float'));
  capas = 0;
  lado = k.comunes.uCalidad === 0 ? 64 : 96;
}

/** Hornea unas capas (o todas, si ya hace falta). Devuelve true cuando la forma está entera. */
export function hornear(k: Pincel, todas: boolean): boolean {
  if (capas >= lado) return true;
  const gl = k.gl;
  if (!k.usar(horno)) return false;
  if (!tex) {
    tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + UNIDAD);
    gl.bindTexture(gl.TEXTURE_3D, tex);
    gl.texStorage3D(gl.TEXTURE_3D, 1, fina ? gl.RGBA16F : gl.RGBA8, lado, lado, lado);
    for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, q, gl.CLAMP_TO_EDGE);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, q, gl.LINEAR);
    fbo = gl.createFramebuffer();
  }
  const antes = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.viewport(0, 0, lado, lado);
  for (let n = todas ? lado : 6; n > 0 && capas < lado; n--, capas++) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, 0, capas);
    k.pantalla(horno, { uCapa: capas, uLado: lado, uCero: fina ? 0 : 0.5 });
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, antes);
  gl.viewport(0, 0, k.ancho, k.alto);
  if (capas >= lado) gl.deleteFramebuffer(fbo);
  return capas >= lado;
}
const UNIDAD = 9; // lejos de las que reparte el pincel, que solo conoce texturas planas
/** Deja la forma a mano de un programa que la lea. Devuelve false si aún no se puede dibujar con él. */
export function conForma(k: Pincel, p: Programa): boolean {
  if (capas < lado || !k.usar(p)) return false;
  k.gl.activeTexture(k.gl.TEXTURE0 + UNIDAD);
  k.gl.bindTexture(k.gl.TEXTURE_3D, tex);
  const u = p.donde.get('uForma'), cero = p.donde.get('uCero');
  if (u) k.gl.uniform1i(u.loc, UNIDAD);
  if (cero) k.gl.uniform1f(cero.loc, fina ? 0 : 0.5);
  return true;
}
/** Dónde está la roca y cómo: lo que necesitan su cuerpo y su fuego. */
export interface Piedra { uCentro: V3; uRumbo: V3; uGiro: number[]; uTam: number; uArde: number; uLlama: number; uLuzDe: V3 }
export function dibujarPiedra(k: Pincel, x: Piedra) {
  if (conForma(k, roca)) k.cuerpo(roca, { ...x }, x.uTam, x.uCentro, 'solido');
}
