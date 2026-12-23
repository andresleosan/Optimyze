// Agujero negro compartido por `portal` y `agujero`. Unidades: radio de Schwarzschild = 1.
// La luz no se traza paso a paso: todas las órbitas posibles se integran UNA vez (u'' = 1,5u² − u, con u = 1/r) y se guardan en
// una tabla (parámetro de impacto × ángulo recorrido). Cada píxel lee ahí su desviación y sus cortes con el disco: exacto, sin
// escalones y barato. Procedencia: física de manual (métrica de Schwarzschild, órbitas circulares, corrimiento relativista) y
// código propio; la idea de tabular las órbitas es técnica conocida en la literatura de visualización de agujeros negros.
import type { Pincel } from '../nucleo/pincel';

/** Parámetro de impacto crítico, 3√3/2: borde de la sombra y anillo de fotones. */
export const B_CRITICO = 1.5 * Math.sqrt(3);
const COLS = 512, FILAS = 256, NATS = 8, FI_MAX = 11;

/** Columna → parámetro de impacto. Mitad izquierda: de infinito al crítico; derecha: del crítico a 0. El crítico queda en medio. */
const impacto = (x: number) => (x < 0.5 ? B_CRITICO / (1 - Math.exp(-2 * NATS * x)) : B_CRITICO * (1 - Math.exp(-2 * NATS * (1 - x))));

/** RG por celda: u(φ) desde el infinito, y desviación total de esa órbita (rad). */
export function calcularTabla(): Float32Array {
  const d = new Float32Array(COLS * FILAS * 2), sub = 2, h = FI_MAX / (FILAS - 1) / sub;
  const f = (u: number) => 1.5 * u * u - u;
  for (let c = 0; c < COLS; c++) {
    const b = impacto(Math.min(Math.max(c / (COLS - 1), 1e-7), 1 - 1e-7));
    let u = 0, w = 1 / b, sale = -1;
    for (let i = 0; i < FILAS * sub * 1.3; i++) {
      if (i % sub === 0 && i / sub < FILAS) d[(i / sub * COLS + c) * 2] = u;
      if (u > 1.2) continue; // capturada
      const k1 = f(u), k2 = f(u + (h / 2) * w), k3 = f(u + (h / 2) * w + (h * h / 4) * k1), k4 = f(u + h * w + (h * h / 2) * k2);
      const un = u + h * w + (h * h / 6) * (k1 + k2 + k3);
      w += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      if (sale < 0 && i > 0 && un <= 0) sale = (i + 1) * h - un / w;
      u = un;
    }
    const desv = sale < 0 ? 7.6 : sale - Math.PI;
    for (let y = 0; y < FILAS; y++) d[(y * COLS + c) * 2 + 1] = desv;
  }
  return d;
}

const tablas = new WeakMap<Pincel, WebGLTexture>(); // por pincel: si el contexto se pierde y vuelve, se rehace
export function tabla(k: Pincel): WebGLTexture {
  const gl = k.gl, ya = tablas.get(k);
  if (ya) return ya;
  const tex = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, COLS, FILAS, 0, gl.RG, gl.FLOAT, calcularTabla());
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
  tablas.set(k, tex);
  return tex;
}

/** GLSL común: lente, disco y anillo. Va detrás de la cabecera del motor. Con `#define BAJA` delante, la versión barata (calidad 0). */
export const GLSL_AGUJERO = `
uniform sampler2D uTabla;
uniform mat3 uDisco;                       // columnas: eje x del disco, normal, eje z
uniform float uEscala;                     // radio de Schwarzschild en unidades del astro
uniform vec2 uRadios;                      // borde interior y exterior del disco
uniform vec4 uCalor;                       // temperatura del borde interior (K), realce Doppler 0..1, brillo, caída hacia fuera
const float BC = 2.5980762;

// Órbita de impacto b tras recorrer fi radianes desde el infinito: (1/r, desviación total).
vec2 orbita(float b, float fi){
  float x = b > BC ? min(-log(1.0-BC/b)/16.0, 0.5) : max(1.0+log(max(1.0-b/BC, 1e-7))/16.0, 0.5);
  return textureLod(uTabla, vec2(x*(511.0/512.0)+0.5/512.0, fi/11.0*(255.0/256.0)+0.5/256.0), 0.0).rg;
}

// Turbulencia del gas: hebras largas en el sentido del giro. Cada radio gira a su ritmo (más deprisa dentro); para que el
// gas no se enrolle sin fin se cruzan dos fases que vuelven a empezar cuando su peso es cero.
const float VUELTA = 46.0;
vec2 hebras(vec2 q, float r, float huella){
  float lr = log(r);
#ifdef BAJA                                                                     // barato: espiral fija que gira entera, dos lecturas
  vec2 c = rot(uT*0.05+4.4*pow(r/3.0, -1.5))*q; vec4 a = ruido4(vec3(c*1.7, lr*5.5)), b = ruido4(vec3(c*3.6, lr*17.0 + a.x*1.6 + 3.0)); float h = 1.0-abs(2.0*b.x-1.0);
  return vec2(a.x*0.55 + a.y*a.y*0.35 + h*h*0.45, a.z);
#else
  float om = 0.17*pow(r/3.0, -1.5), fino = smoothstep(0.70, 0.20, huella*46.0/r), medio = smoothstep(0.75, 0.22, huella*17.0/r);      // sin detalle por debajo del píxel
  vec2 s = vec2(0.0); float e = 0.0;
  for(int i=0;i<2;i++){
    float f = fract(uT/VUELTA + 0.5*float(i)), p = 1.0-abs(2.0*f-1.0);
    vec2 c = rot(om*(f*VUELTA+9.0))*q;                                         // rot() gira en sentido -θ con este orden
    vec3 k = vec3(c*1.7, lr*5.5 + float(i)*9.0);
    vec4 a = ruido4(k), b = ruido4(vec3(c*3.6, lr*17.0 + a.x*1.6 + 3.0));
    float hilo = 1.0-abs(2.0*b.x-1.0);
    float n = a.x*0.55 + a.y*a.y*0.35 + mix(0.35, hilo*hilo, medio)*0.45;
    vec4 d = ruido4(vec3(c*7.5, lr*46.0 + b.y*2.2)); n += (mix(0.33, d.x*d.x, fino)-0.33)*0.55;
    s += p*vec2(n, a.z); e += p*p;
  }
  return vec2((s.x-0.55)/sqrt(e)+0.55, s.y);
#endif
}

// Color del disco en un punto: rgb ya multiplicado por su opacidad, y opacidad.
vec4 gas(vec2 q, float r, float g, float huella, float orden){
  float x = uRadios.x/r, borde = smoothstep(uRadios.x-0.25-huella, uRadios.x+0.35+huella, r)*smoothstep(uRadios.y, uRadios.y*0.42, r);
  if(borde <= 0.0) return vec4(0.0);
  vec2 h = hebras(q, r, huella*(1.0+orden*0.6));
  float n = clamp(h.x, 0.0, 1.6), fuera = smoothstep(uRadios.x*1.3, uRadios.y*0.8, r);
  float dens = clamp(mix(0.20+0.85*n, smoothstep(0.55, 1.2, n)*1.5, fuera), 0.0, 1.5)*borde;
  float T = uCalor.x*pow(x, 0.62)*(0.86+0.28*h.y);
  float D = mix(1.0, g, uCalor.y);
  float luz = uCalor.z*pow(x, uCalor.w)*D*D*D*(0.13+1.75*n*n*n);
  vec3 c = cuerpoNegro(clamp(T*D, 1300.0, 14000.0));
  c = mix(c, c*vec3(1.05,0.50,0.40), 0.55*fuera);                              // cobre y brasa hacia fuera
  float op = 1.0-exp(-dens*2.6);
  return vec4(c*luz*op, op*0.96);
}

struct Lente { vec3 er, et; float ca, sa, ta, b, pix, desv; };                 // coseno, seno y tangente de la mitad del ángulo al centro; impacto; px; desviación total
Lente lente(vec3 rd){
  Lente l; l.er = normalize(uOjo); float ca = -dot(rd, l.er); vec3 t = rd + l.er*ca; float sa = max(length(t), 1e-6);
  l.et = t/sa; l.ca = ca; l.sa = sa; l.ta = sa/max(1.0+ca, 1e-3);
  float D = length(uOjo)/uEscala, tg = sa/max(ca, 1e-3);
  l.b = D*tg; l.pix = D*2.0*uFov/uRes.y*(1.0+tg*tg);                           // b medido en el plano del astro: el anillo queda EXACTAMENTE en B_CRITICO
  l.desv = orbita(l.b, 0.0).y;
  return l;
}
// Dirección de la que viene de verdad la luz de ese píxel; k (0..1) suaviza la lente donde deja de calcularse.
vec3 curvado(Lente l, float k){
  float x = k*(l.desv - l.ta*uEscala/length(uOjo)), c = cos(x), s = sin(x);
  return -(l.ca*c+l.sa*s)*l.er + (l.sa*c-l.ca*s)*l.et;
}
// Disco (imagen directa y secundaria), anillo de fotones y halo. a = lo que tapa el gas.
vec4 discoYAnillo(Lente l){
  vec4 s = vec4(0.0); if(l.b > uRadios.y*1.15+2.0) return s;
  float A = dot(l.er, uDisco[1]), B = dot(l.et, uDisco[1]), D = length(uOjo)/uEscala;
  float psi = atan(abs(A), -B*sign(A)), fc = atan(l.sa, l.ca) + l.ta/D, fin = l.b > BC ? PI + l.desv : 99.0;
  float Lz = -l.b*dot(cross(l.er, l.et), uDisco[1]);
  vec2 q0 = vec2(0.0); float r0 = 0.0;
  for(int k=0;k<2;k++){
    float f = psi + float(k)*PI, u = orbita(l.b, fc+f).x, r = 1.0/max(u, 1e-3);
    vec3 d = cos(f)*l.er + sin(f)*l.et; vec2 q = vec2(dot(d, uDisco[0]), dot(d, uDisco[2]));
    vec2 w = q*min(r, 60.0); float huella = min(length(fwidth(w)), 4.0);
    if(fc+f > fin || r < uRadios.x-0.6 || r > uRadios.y) continue;
    float g = sqrt(1.0-1.5/r)/(1.0-sqrt(0.5/(r*r*r))*Lz);
    s += (1.0-s.a)*gas(q, r, g, huella, float(k));
  }
  // Las imágenes tercera y siguientes caben en un hilo de luz: se dibuja como tal, con energía constante si es más fino que un píxel.
  float an = max(0.017, 0.62*l.pix), e = (l.b-BC-0.012)/an, lado = 1.0/(1.0-0.20*uCalor.y*Lz);
  s.rgb += (1.0-s.a)*vec3(1.0,0.80,0.52)*uCalor.z*1.25*lado*lado*lado*min(0.017/an*1.6, 1.0)*exp(-e*e);
  return s;
}
float sombra(Lente l){ return 1.0-smoothstep(BC-0.6*l.pix, BC+0.6*l.pix, l.b); }
// Negro absoluto: el resplandor del motor vela un poco la sombra; se compensa con luz negativa muy pequeña.
// No pasar de -0.017: la curva de revelado vuelve a subir por debajo de ahí.
vec3 negro(float sb){ return vec3(-0.015,-0.010,-0.008)*min(uCalor.z, 1.0)*sb; }
vec3 halo(Lente l){ float x = max(l.b-BC, 0.0); return vec3(1.0,0.46,0.17)*uCalor.z*smoothstep(-0.1, 0.35, l.b-BC)*(0.024/(1.0+x*(0.9+1.1*x))+0.0040/(1.0+0.08*x*x)); }
`;

/** Base del disco (columnas x, normal, z) a partir de su normal. */
export function baseDisco(n: readonly [number, number, number]): number[] {
  const l = Math.hypot(...n), [a, b, c] = [n[0] / l, n[1] / l, n[2] / l], h = Math.hypot(b, c); // x del disco ⟂ eje x del mundo
  const x = [h, (-a * b) / h, (-a * c) / h] as const;
  return [...x, a, b, c, x[1] * c - x[2] * b, x[2] * a - x[0] * c, x[0] * b - x[1] * a];
}
