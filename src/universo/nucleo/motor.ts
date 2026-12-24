// Motor del universo: cielo, astros de lejos a cerca, polvo que da la velocidad, resplandor y revelado final.
// WebGL2 sin dependencias. Escena en HDR (RGBA16F) con alfa = cuánto tapa: los títulos HTML viven detrás del lienzo.
import { clamp } from './tiempo';
import { ejes, largo, mezcla as mezclaV, punto, resta, type Pose, type V3 } from './mate';
import { Pincel, type Datos, type Programa } from './pincel';
import { poseEn, progresoDe, sitio, type Toma } from './recorrido';

export interface Momento {
  /** Progreso de la escena: 0 llegada, 1 salida; -1..0 mientras se viaja hacia ella, 1..2 al alejarse. */
  p: number;
  t: number;
  calidad: 0 | 1 | 2;
  /** Distancia de la cámara al centro del astro. */
  dist: number;
  vertical: boolean;
}
export interface Astro {
  id: string;
  /** Radio de la esfera que lo contiene todo (para ordenar y descartar). */
  radio: number;
  /** 0.5: se dibuja a media resolución y se amplía. Para volúmenes caros y difusos (nebulosas). */
  escala?: 1 | 0.5;
  /** Avance por segundo a partir del cual se ve en larga exposición, si al cruzarla deprisa llega a parpadear (WCAG 2.3.1). */
  prisa?: number;
  /** Dos tintes lineales del espacio en esta región. */
  tono: readonly [V3, V3];
  /** Tomas de cámara, con p de 0 a 1. */
  tomas: readonly Toma[];
  /** Encarga programas y mallas. Se llama una vez por contexto. */
  preparar(k: Pincel): void;
  dibujar(k: Pincel, m: Momento): void;
  /** Con `escala: 0.5`: lo que debe quedar nítido se dibuja aquí, a resolución completa, encima del volumen ampliado. */
  encima?(k: Pincel, m: Momento): void;
  /** Un trozo pequeño de lo que se calcula una sola vez (texturas horneadas). Se llama en cada fotograma, aún desde la escena vecina, hasta que devuelve true. */
  adelantar?(k: Pincel, calidad: 0 | 1 | 2): boolean;
  /** false mientras falte algo por calcular. Lo esperan las pruebas. */
  listo?(): boolean;
}

export interface Estado {
  u: number; // avance global (ver recorrido.ts)
  t: number;
  vel: number; // 0..1
  desplazamiento: V3; // de la cámara desde el fotograma anterior, ya limitado
  polvo: V3; // desplazamiento acumulado
  foco: number;
  focoK: number;
  luz: number; // 1 = normal; baja al correr (WCAG 2.3.1)
  rastro: number; // 0..1: parte del fotograma anterior que se conserva (larga exposición)
}

export const NIVELES = [
  { maxDpr: 1, maxPixeles: 0.42e6, polvo: 350, brillos: 4 },
  { maxDpr: 1.5, maxPixeles: 1.0e6, polvo: 700, brillos: 5 },
  { maxDpr: 2, maxPixeles: 2.3e6, polvo: 1200, brillos: 6 },
] as const;

const FS_CIELO = `out vec4 o; void main(){ o = vec4(cielo(rayo(gl_FragCoord.xy)), 0.0); }`;

const VS_POLVO = `
uniform vec3 uPolvo, uDesp; uniform float uTope;
out vec2 vQ; out float vLen, vW; out vec3 vCol;
const float CAJA = 70.0;
vec2 pan(vec3 v){ return v.xy/(v.z*uFov) + uDesvio; }
void main(){
  uint id = uint(gl_InstanceID)*7u+11u; vec3 h = h3(id), g = h3(id+3u);
  vec3 q = (fract(h - uPolvo/CAJA)-0.5)*CAJA;
  vec3 a = q*uBase, b = (q + uDesp*1.6)*uBase;                    // cabeza y cola: dónde estaba hace un instante
  float z = a.z; a.z = max(a.z, 0.4); b.z = max(b.z, 0.4);
  vec2 cab = pan(a), col = pan(b), d = cab-col; float len = min(length(d), 1.4);
  vec2 dir = len > 1e-5 ? normalize(d) : vec2(1.0,0.0), nrm = vec2(-dir.y, dir.x);
  float px = 2.0/uRes.y, w = px*(0.8+1.3*g.x)*clamp(9.0/z, 0.75, 2.6);
  vec2 e = esquina()*0.5+0.5; float s = mix(-w, len+w, e.x), c = mix(-w, w, e.y);
  vec2 pos = cab - dir*(len-s) + nrm*c;
  vQ = vec2(s, c); vLen = len; vW = w;
  float visible = z < 0.4 ? 0.0 : smoothstep(0.4, 3.0, z)*smoothstep(CAJA*0.5, CAJA*0.22, length(q));
  float br = 0.05+0.55*g.y*g.y*g.y;
  br = mix(br, min(br, uTope), smoothstep(1.0, 6.0, len/w));       // al estirarse baja: ninguna estela cuenta como destello
  vCol = mix(vec3(1.0,0.80,0.58), vec3(0.62,0.78,1.0), g.z)*br*visible;
  gl_Position = vec4(pos.x*uRes.y/uRes.x, pos.y, 0.0, 1.0);
}`;
const FS_POLVO = `
in vec2 vQ; in float vLen, vW; in vec3 vCol; out vec4 o;
void main(){ float dx = vQ.x-clamp(vQ.x, 0.0, vLen); float d = length(vec2(dx, vQ.y))/vW;
  o = vec4(vCol*exp(-d*d*3.2)*mix(0.15, 1.0, clamp(vQ.x/max(vLen,1e-5), 0.0, 1.0)), 0.0); }`;

const FS_COPIA = `uniform sampler2D uTex; out vec4 o; void main(){ o = texture(uTex, gl_FragCoord.xy/uRes); }`;
// Larga exposición: lo que se mueve deja trazo en vez de parpadear. Sin NaN ni picos, que se quedarían en la imagen.
const FS_RASTRO = `uniform sampler2D uTex; out vec4 o; void main(){ vec4 c = texture(uTex, gl_FragCoord.xy/uRes); if(!(luma(c.rgb) < 1e6)) c = vec4(0.0); o = clamp(c, 0.0, 8.0); }`;
// Resplandor: reducir y ampliar (filtro dual). La primera reducción pondera por brillo para que un punto suelto no parpadee.
const FS_BAJA = `uniform sampler2D uTex; uniform vec2 uPaso; uniform float uPrimera; out vec4 o;
vec4 m(vec2 p){ vec4 c = texture(uTex, p); if(!(luma(c.rgb) < 1e6)) c = vec4(0.0); c = clamp(c, 0.0, 60.0);   // un NaN suelto se propagaría a toda la pantalla
  return vec4(c.rgb, 1.0)*(uPrimera > 0.5 ? 1.0/(1.0+luma(c.rgb)) : 1.0); }
void main(){ vec2 p = gl_FragCoord.xy/uRes; vec4 s = m(p)*4.0 + m(p+uPaso*vec2(1,1)) + m(p+uPaso*vec2(-1,1)) + m(p+uPaso*vec2(1,-1)) + m(p+uPaso*vec2(-1,-1)); o = vec4(s.rgb/s.w, 0.0); }`;
const FS_SUBE = `uniform sampler2D uTex; uniform vec2 uPaso; uniform float uPeso; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy/uRes, h = uPaso;
  vec3 s = texture(uTex, p+vec2(-h.x*2.0,0)).rgb + texture(uTex, p+vec2(h.x*2.0,0)).rgb + texture(uTex, p+vec2(0,h.y*2.0)).rgb + texture(uTex, p-vec2(0,h.y*2.0)).rgb
    + 2.0*(texture(uTex, p+h).rgb + texture(uTex, p-h).rgb + texture(uTex, p+vec2(h.x,-h.y)).rgb + texture(uTex, p+vec2(-h.x,h.y)).rgb);
  o = vec4(s/12.0*uPeso, 0.0); }`;
const FS_REVELADO = `uniform sampler2D uTex, uBrillo; uniform float uLuz, uGrano, uGan; out vec4 o;
vec3 pelicula(vec3 x){ x = max(x*0.82, 0.0); return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
void main(){
  vec2 p = gl_FragCoord.xy/uRes, c = vec2(uDesvio.x*uRes.y/uRes.x, uDesvio.y)*0.5+0.5, d = p-c;
  vec4 s = texture(uTex, p);
  if(uVel > 0.02){                                                 // hipervelocidad: la luz se arrastra hacia el punto de fuga y se abre en espectro
    float n = h1(uint(gl_FragCoord.x)+uint(gl_FragCoord.y)*4099u); int pasos = uCalidad == 2 ? 14 : 8;
    vec3 ac = vec3(0.0), pe = vec3(0.0); float al = 0.0, k = 0.24*uVel*smoothstep(0.0, 0.35, length(d));
    for(int i=0;i<14;i++){ if(i >= pasos) break;
      float f = (float(i)+n)/float(pasos); vec4 q = texture(uTex, p - d*k*f);
      vec3 w = (0.35+0.65*vec3(max(0.0, 1.0-1.5*f), 1.0-abs(2.0*f-1.0), max(0.0, 1.5*f-0.5)))*(1.15-f);   // rojo cerca, azul en la cola
      ac += q.rgb*w; pe += w; al += q.a/float(pasos); }
    s = mix(s, vec4(ac/pe, al), smoothstep(0.02, 0.15, uVel));
  }
  if(!(luma(s.rgb) < 1e6)) s = vec4(0.0);
  vec3 col = mix(s.rgb, texture(uBrillo, p).rgb*uGan, 0.16);
  col *= uLuz*(1.0-0.32*dot(p-0.5, p-0.5)*2.0);
  col = pelicula(col);
  col = pow(col, vec3(1.0/2.2));
  float g = fract(52.9829189*fract(dot(gl_FragCoord.xy + uGrano, vec2(0.06711056,0.00583715))))-0.5;
  o = vec4(max(col + g*1.6/255.0, 0.0), clamp(s.a, 0.0, 1.0));
}`;

interface Lienzo {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
  z: WebGLRenderbuffer | null;
  w: number;
  h: number;
}

export class Motor {
  readonly gl: WebGL2RenderingContext;
  readonly k: Pincel;
  nivel: 0 | 1 | 2 = 1;
  pose!: Pose;
  private hdr: boolean;
  private escena!: Lienzo;
  private media!: Lienzo;
  private historia?: Lienzo;
  private conRastro = false;
  private brillos: Lienzo[] = [];
  private preparados = new Set<Astro>();
  private porHornear = new Set<Astro>();
  private p: Record<'cielo' | 'polvo' | 'copia' | 'rastro' | 'baja' | 'sube' | 'revelado', Programa>;

  constructor(private canvas: HTMLCanvasElement, private software = false) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !software });
    if (!gl) throw new Error('sin WebGL2');
    this.gl = gl;
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    gl.getExtension('OES_texture_float_linear');
    this.k = new Pincel(gl);
    this.p = {
      cielo: this.k.programa('cielo', null, FS_CIELO),
      polvo: this.k.programa('polvo', VS_POLVO, FS_POLVO),
      copia: this.k.programa('copia', null, FS_COPIA),
      rastro: this.k.programa('rastro', null, FS_RASTRO),
      baja: this.k.programa('baja', null, FS_BAJA),
      sube: this.k.programa('sube', null, FS_SUBE),
      revelado: this.k.programa('revelado', null, FS_REVELADO),
    };
    const r = new Uint8Array(32 ** 3 * 4);
    let s = 0x9e3779b9;
    for (let i = 0; i < r.length; i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      r[i] = s & 255;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 32, 32, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, r);
    for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_WRAP_R, gl.REPEAT]] as const) gl.texParameteri(gl.TEXTURE_3D, q, v);
  }

  private lienzo(w: number, h: number, conFondo: boolean, previo?: Lienzo): Lienzo {
    const gl = this.gl;
    if (previo) {
      gl.deleteTexture(previo.tex);
      gl.deleteFramebuffer(previo.fbo);
      gl.deleteRenderbuffer(previo.z);
    }
    const tex = gl.createTexture()!, fbo = gl.createFramebuffer()!;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, this.hdr ? gl.RGBA16F : gl.RGBA8, w, h);
    for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const z = conFondo ? gl.createRenderbuffer() : null;
    if (z) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, z);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
    }
    return { fbo, tex, z, w, h };
  }

  /** Ajusta los búferes al tamaño del lienzo en la página. Devuelve true si cambió algo. */
  redimensionar(cssW: number, cssH: number, dpr: number): boolean {
    const n = NIVELES[this.nivel];
    let s = Math.min(dpr, n.maxDpr);
    if (cssW * cssH * s * s > n.maxPixeles) s = Math.sqrt(n.maxPixeles / (cssW * cssH));
    const w = Math.max(16, Math.round(cssW * s)), h = Math.max(16, Math.round(cssH * s));
    if (this.escena && this.escena.w === w && this.escena.h === h && this.brillos.length === n.brillos) return false;
    this.canvas.width = w;
    this.canvas.height = h;
    this.escena = this.lienzo(w, h, true, this.escena);
    this.media = this.lienzo(Math.ceil(w / 2), Math.ceil(h / 2), true, this.media);
    const viejos = this.brillos;
    this.brillos = [];
    for (let i = 0; i < Math.max(n.brillos, viejos.length); i++) {
      if (i < n.brillos) this.brillos.push(this.lienzo(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)), false, viejos[i]));
      else { this.gl.deleteTexture(viejos[i]!.tex); this.gl.deleteFramebuffer(viejos[i]!.fbo); }
    }
    return true;
  }

  private a(l: Lienzo | null, limpiar = false) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, l?.fbo ?? null);
    this.k.ancho = l?.w ?? this.canvas.width;
    this.k.alto = l?.h ?? this.canvas.height;
    gl.viewport(0, 0, this.k.ancho, this.k.alto);
    this.k.comunes.uRes = [this.k.ancho, this.k.alto];
    if (limpiar) {
      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
  }

  /** ¿Está todo compilado para pintar sin huecos? */
  get listo() {
    return this.k.listo && !this.porHornear.size && [...this.preparados].every((a) => a.listo?.() ?? true);
  }

  /** Sin los programas del motor no hay imagen posible: la página vuelve al fondo en CSS. */
  get roto() {
    return Object.values(this.p).some((p) => p.roto);
  }

  /** Compila un astro por adelantado, para que no haya tirón al llegar a él. */
  preparar(astro: Astro) {
    if (this.preparados.has(astro)) return;
    this.preparados.add(astro);
    this.k.comunes.uCalidad = this.nivel; // hay astros con versión propia para el nivel bajo
    astro.preparar(this.k);
    if (astro.adelantar) this.porHornear.add(astro);
  }

  dibujar(escenas: readonly (Astro | null)[], tomas: readonly { tomas: readonly Toma[] }[], e: Estado) {
    const { gl, k, p } = this;
    k.turno = true;
    const aspecto = this.canvas.width / this.canvas.height;
    const pose = (this.pose = poseEn(tomas, e.u, aspecto));
    const base = ejes(pose);
    // Tinte del espacio: mezcla de la escena en curso y la siguiente.
    const j = clamp(e.u / 2, 0, escenas.length - 1), j0 = Math.floor(j), j1 = Math.min(j0 + 1, escenas.length - 1);
    const tA = escenas[j0]?.tono ?? escenas[j1]?.tono ?? NEUTRO, tB = escenas[j1]?.tono ?? tA;
    const tk = clamp((j - j0) * 2 - 1);
    const comunes: Datos = {
      uBase: base.flat(), uFov: pose.fov, uDesvio: pose.desvio, uT: e.t, uVel: e.vel, uCalidad: this.nivel,
      uFoco: -1, uFocoK: 0, uP: 0, uOjo: [0, 0, 0], uTonoA: mezclaV(tA[0], tB[0], tk), uTonoB: mezclaV(tA[1], tB[1], tk),
    };
    k.comunes = comunes;
    k.vista = { ojo: [0, 0, 0], ejes: base, fov: pose.fov, desvio: pose.desvio };

    // Un trozo por fotograma, para no parar la GPU de un teléfono; sin GPU no hay nada que proteger y se acaba de una vez.
    for (const astro of this.porHornear)
      for (let n = this.software ? 500 : 1; n > 0; n--) if (astro.adelantar!(k, this.nivel)) { this.porHornear.delete(astro); break; }

    this.a(this.escena, true);
    k.pantalla(p.cielo);

    const visibles = escenas
      .map((astro, i) => ({ astro, i, p: progresoDe(i, e.u), ojo: resta(pose.ojo, sitio(i)) }))
      .filter((v): v is typeof v & { astro: Astro } => !!v.astro && v.p > -1.001 && v.p < 2 && punto(v.ojo, base[2]) < v.astro.radio * 1.2)
      .sort((a, b) => largo(b.ojo) - largo(a.ojo));
    for (const v of visibles) {
      this.preparar(v.astro);
      const dentro = Math.abs(e.u / 2 - v.i) < 0.75;
      Object.assign(comunes, { uOjo: v.ojo, uP: v.p, uFoco: dentro ? e.foco : -1, uFocoK: dentro ? e.focoK : 0 });
      k.vista = { ...k.vista, ojo: v.ojo };
      const m: Momento = { p: v.p, t: e.t, calidad: this.nivel, dist: largo(v.ojo), vertical: aspecto < 1 };
      if (v.astro.escala === 0.5) {
        this.a(this.media, true);
        v.astro.dibujar(k, m);
        this.a(this.escena);
        k.pantalla(p.copia, { uTex: this.media.tex });
        if (v.astro.encima) {
          gl.depthMask(true);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          v.astro.encima(k, m);
        }
      } else {
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        v.astro.dibujar(k, m);
      }
    }
    k.vista = { ...k.vista, ojo: [0, 0, 0] };
    comunes.uOjo = [0, 0, 0];
    k.sellos(p.polvo, { uPolvo: e.polvo, uDesp: e.desplazamiento, uTope: 0.11 }, NIVELES[this.nivel].polvo, 'libre');

    let imagen = this.escena;
    if (e.rastro > 0) {
      const { w, h } = imagen;
      if (this.historia?.w !== w || this.historia.h !== h) {
        this.historia = this.lienzo(w, h, false, this.historia);
        this.conRastro = false;
      }
      this.a(this.historia);
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, this.conRastro ? 1 - e.rastro : 1);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      if (k.usar(p.rastro, { uTex: imagen.tex })) gl.drawArrays(gl.TRIANGLES, 0, 3);
      imagen = this.historia;
    }
    this.conRastro = e.rastro > 0;

    // Resplandor
    gl.disable(gl.BLEND);
    let previo = imagen;
    this.brillos.forEach((b, i) => {
      this.a(b);
      if (k.usar(p.baja, { uTex: previo.tex, uPaso: [1 / previo.w, 1 / previo.h], uPrimera: i === 0 ? 1 : 0 })) this.triangulo(false);
      previo = b;
    });
    for (let i = this.brillos.length - 2; i >= 0; i--) {
      const de = this.brillos[i + 1]!;
      this.a(this.brillos[i]!);
      if (k.usar(p.sube, { uTex: de.tex, uPaso: [0.5 / de.w, 0.5 / de.h], uPeso: 0.85 })) this.triangulo(true);
    }
    this.a(null);
    if (k.usar(p.revelado, { uTex: imagen.tex, uBrillo: this.brillos[0]!.tex, uGan: 0.15 / (1 - 0.85 ** this.brillos.length), uLuz: e.luz, uGrano: (e.t * 61) % 97 })) this.triangulo(false);
  }

  private triangulo(sumar: boolean) {
    const gl = this.gl;
    gl.disable(gl.DEPTH_TEST);
    if (sumar) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
    } else gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

const NEUTRO = [[0.35, 0.42, 0.75], [0.5, 0.3, 0.7]] as const satisfies readonly [V3, V3];
