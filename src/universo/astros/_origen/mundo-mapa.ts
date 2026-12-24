// El suelo del mundo, horneado una sola vez: relieve, placas, fisuras, clima y ciudades. Es lo fijo; lo que cambia con p y
// t lo pone `mundo.ts` al dibujar. Cuatro texturas en proyección octaédrica (toda la esfera en un cuadrado).
import type { Pincel, Programa } from '../../nucleo/pincel';
import type { V3 } from '../../nucleo/mate';

/** Punto de la esfera -> coordenada del mapa. MARGEN repite un borde para que el filtrado no deje costura. */
export const GLSL_MAPA = `
const float MARGEN = 0.984;
vec2 plegar(vec3 n){ n /= abs(n.x)+abs(n.y)+abs(n.z); vec2 p = n.xz; if(n.y < 0.0) p = (1.0-abs(p.yx))*vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0); return p*MARGEN*0.5+0.5; }
`;

const CRATERES = 60;
const FS_MAPA = (placas: number, luces: number) => GLSL_MAPA + `
uniform float uLado; uniform vec4 uCrateres[${CRATERES}]; uniform vec3 uPlacas[${placas}], uSitios[${luces}];
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; layout(location=3) out vec4 o3;
vec3 desplegar(vec2 p){                                                // con el margen: fuera de [-1,1] la hoja sigue al otro lado del pliegue
  if(abs(p.x) > 1.0) p = vec2(sign(p.x)*2.0-p.x, -p.y); if(abs(p.y) > 1.0) p = vec2(-p.x, sign(p.y)*2.0-p.y);
  vec3 n = vec3(p.x, 1.0-abs(p.x)-abs(p.y), p.y); if(n.y < 0.0) n.xz = (1.0-abs(n.zx))*vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0); return normalize(n); }

// Ciudades: nudos en celdas unidos por carreteras, como en la escena anterior
uint sello(ivec2 c, int n){ c.x = (c.x%n+n)%n; return pcg(uint(c.x+4096)+uint(c.y+4096)*8191u); }
float via(vec2 a, vec2 b, float w){ vec2 d = b-a; float k = clamp(dot(-a,d)/dot(d,d), 0.0, 1.0), e = length(a+d*k);
  return smoothstep(1.30, 0.60, length(d))*w/(w+e*e*7.0/w)*(0.35+0.65*abs(k*2.0-1.0)); }
vec3 red(vec2 m, int vuelta, float ancho, float cl){                   // (carreteras, focos, turno en que se enciende)
  ivec2 c = ivec2(floor(m)); vec2 f = fract(m), n[9]; float luz = 0.0, foco = 0.0, turno = 0.0, mejor = -1.0;
  for(int i=0;i<9;i++){
    ivec2 g = ivec2(i%3-1, i/3-1); uint h = sello(c+g, vuelta); vec2 a = vec2(float(h&1023u), float((h>>10)&1023u))/1023.0; float t = fract(a.x*17.3+a.y*31.7); t = 0.25+t*t*t;
    n[i] = (vec2(g)+0.12+0.76*a-f)*vec2(cl, 1.0); float k = length(n[i])*(19.0-9.0*t), s = t*(exp(-k)+0.08*exp(-k*0.36));
    foco += s; if(s > mejor){ mejor = s; turno = float(h>>20)/4095.0; }
  }
  for(int i=0;i<9;i++) if(i != 4) luz = max(luz, via(n[4], n[i], ancho));
  for(int i=0;i<4;i++) luz = max(luz, via(n[i < 2 ? 1 : 7], n[(i&1) == 0 ? 3 : 5], ancho));
  return vec3(luz, foco, turno);
}
void main(){
  vec3 q = desplegar((gl_FragCoord.xy/uLado*2.0-1.0)/MARGEN);
  vec4 v = ruido4(q*4.7+2.0), w = ruido4(q*1.9+2.0), h1 = ruido4(q*12.0+3.0), h2 = ruido4(q*27.0+1.0);
  // relieve general, el mismo antes y después de los mares; donde se posó un cliente siempre habrá tierra
  float e = fbm((q+(w.xyz-0.5)*0.42)*2.1, 8);
  for(int i=0;i<${luces};i++) e += 0.13*cuad(max(1.0-(2.0-2.0*dot(q, uSitios[i]))*9.0, 0.0));
  // placas: distancia al borde entre las dos más cercanas
  vec3 z = q+(v.xyz-0.5)*0.24+(h1.xyz-0.5)*0.075+(h2.xyz-0.5)*0.022, c1 = vec3(0), c2 = vec3(0); float d1 = -2.0, d2 = -2.0;
  for(int i=0;i<${placas};i++){ vec3 c = uPlacas[i]; float d = dot(z, c); if(d > d1){ d2 = d1; c2 = c1; d1 = d; c1 = c; } else if(d > d2){ d2 = d; c2 = c; } }
  float g = (d1-d2)/max(length(c1-c2), 0.05), tono = fract(dot(c1, vec3(17.3,31.1,7.7))), cerca = exp(-g*7.0);
  // fisuras: donde un ruido cruza su valor medio; y con qué facilidad se abren
  vec4 r1 = ruido4(z*4.3+1.7), r2 = ruido4(z*10.0+5.1);
  // cráteres viejos: cuenco y labio
  float crater = 0.0; vec3 zc = q+(h2.xyz-0.5)*0.012;
  for(int i=0;i<${CRATERES};i++){ vec4 c = uCrateres[i]; vec3 dc = zc-c.xyz; float a = dot(dc, dc)*c.w*c.w, r = 1.0/c.w; if(a < 4.0){ a = sqrt(a); crater += r*(0.55*exp(-cuad((a-1.0)*4.0))-0.75*smoothstep(1.0, 0.35, a)); } }
  float fino = 0.06*tono+0.035*r2.y+0.05*crestas(z*17.0, 4)+0.62*crater, monte = crestas(q*7.0+h1.xyz*0.5, 6)*smoothstep(0.50, 0.60, e);
  float la = asin(clamp(q.y, -1.0, 1.0)), cl = max(cos(la), 0.25); vec2 m = vec2(atan(q.z, q.x), la)*(60.0/TAU)+(v.zw-0.5)*0.30;
  float px = 60.0/(uLado*0.282*TAU); vec3 r = red(m, 60, max(0.018, px*0.8), cl), b = red(m*6.0+3.0, 360, max(0.05, px*4.8), cl);
  r.y *= 0.25+1.2*smoothstep(0.30, 0.62, v.y);
  o0 = vec4(e, g, fino, monte);
  o1 = vec4(abs(r1.x-0.5)*0.26*7.0, 0.36*cerca+0.55*r1.z, abs(r2.x-0.5)*0.12*14.0, 0.30*cerca+0.55*r2.z);
  o2 = vec4(v.x*0.55+w.z*0.45, v.y, w.x, w.w);
  o3 = vec4(sqrt(r.y*0.5), r.x, sqrt((b.x*0.7+b.y*1.3)*0.4), r.z);
}`;

export interface Mapa { tex: WebGLTexture[]; lado: number }
interface Horno { programa: Programa; mapa: Mapa | null; fbo: WebGLFramebuffer | null; trozo: number }
const TROZOS = 4; // por lado: 16 cuadros, uno por fotograma

export function crearHorno(k: Pincel, placas: V3[], luces: V3[], reparto: (n: number, desorden: number, semilla: number) => V3[]) {
  const h: Horno = { programa: k.programa('origen-mundo-mapa', null, FS_MAPA(placas.length, luces.length)), mapa: null, fbo: null, trozo: 0 };
  const gl = k.gl, crateres = reparto(CRATERES, 0.6, 9).flatMap((v, i) => [...v, 1 / (0.028 + 0.12 * ((i * 0.754877) % 1) ** 3)]); // centro y 1/radio
  /** Un trozo. Devuelve true cuando el mapa está entero. */
  const adelantar = (calidad: 0 | 1 | 2): boolean => {
    if (h.mapa && !h.fbo) return true;
    if (!k.usar(h.programa)) return h.programa.roto;
    const antes = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
    if (!h.mapa) {
      const lado = [640, 1024, 1536][calidad]!, hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
      h.fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, h.fbo);
      h.mapa = { lado, tex: [0, 1, 2, 3].map((i) => {
        const tex = gl.createTexture()!;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texStorage2D(gl.TEXTURE_2D, 6, i === 0 && hdr ? gl.RGBA16F : gl.RGBA8, lado, lado);
        for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, calidad === 0 ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, tex, 0);
        return tex;
      }) };
      gl.drawBuffers([0, 1, 2, 3].map((i) => gl.COLOR_ATTACHMENT0 + i));
    }
    const { lado, tex } = h.mapa, paso = lado / TROZOS;
    gl.bindFramebuffer(gl.FRAMEBUFFER, h.fbo);
    gl.viewport(0, 0, lado, lado);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor((h.trozo % TROZOS) * paso, Math.floor(h.trozo / TROZOS) * paso, paso, paso);
    // Sin mezcla: el alfa de estas texturas es un dato más.
    k.usar(h.programa, { uLado: lado, uPlacas: placas.flat(), uSitios: luces.flat(), uCrateres: crateres });
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, antes);
    gl.viewport(0, 0, k.ancho, k.alto);
    if (++h.trozo < TROZOS * TROZOS) return false;
    for (const t of tex) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.deleteFramebuffer(h.fbo);
    h.fbo = null;
    return true;
  };
  return { adelantar, get mapa() { return h.fbo ? null : h.mapa; } };
}
