// Lo que un astro puede usar para dibujar: programas, cuerpos trazados por rayo, partículas y mallas.
import { CABECERA } from './glsl';
import { cruz, largo, punto, resta, suma, por, unidad, type V3 } from './mate';

export type Valor = number | readonly number[] | WebGLTexture;
export type Datos = Record<string, Valor>;

export interface Programa {
  id: WebGLProgram;
  vs: WebGLShader;
  fs: WebGLShader;
  nombre: string;
  listo: boolean;
  roto: boolean;
  donde: Map<string, { loc: WebGLUniformLocation; tipo: number }>;
}
export interface Malla {
  vao: WebGLVertexArrayObject;
  indices: number;
}

/** Cámara vista desde un astro (el astro está en el origen). */
export interface Vista {
  ojo: V3;
  ejes: readonly [V3, V3, V3];
  fov: number;
  desvio: readonly [number, number];
}


export const VS_PANTALLA = `void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.0-1.0, 0.0, 1.0); }`;

export class Pincel {
  /** Uniformes comunes del fotograma; el motor los cambia antes de llamar a cada astro. */
  comunes: Datos = {};
  vista!: Vista;
  ancho = 1;
  alto = 1;
  private hechos = new Map<string, Programa>();
  private vacio: WebGLVertexArrayObject;
  private paralelo: { COMPLETION_STATUS_KHR: number } | null;
  /** Sin KHR_parallel_shader_compile (Firefox) preguntar por un programa espera a que compile: como mucho, uno por fotograma. */
  turno = true;

  constructor(readonly gl: WebGL2RenderingContext) {
    this.vacio = gl.createVertexArray()!;
    this.paralelo = gl.getExtension('KHR_parallel_shader_compile');
  }

  /** Encarga un programa. No bloquea: hasta que está listo, dibujar con él no hace nada. `vs` null = pantalla completa. */
  programa(nombre: string, vs: string | null, fs: string): Programa {
    const clave = nombre + (vs ?? '') + fs;
    const ya = this.hechos.get(clave);
    if (ya) return ya;
    const gl = this.gl;
    const pieza = (tipo: number, fuente: string) => {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, CABECERA + fuente);
      gl.compileShader(s);
      return s;
    };
    const p: Programa = { id: gl.createProgram()!, vs: pieza(gl.VERTEX_SHADER, vs ?? VS_PANTALLA), fs: pieza(gl.FRAGMENT_SHADER, fs), nombre, listo: false, roto: false, donde: new Map() };
    gl.attachShader(p.id, p.vs);
    gl.attachShader(p.id, p.fs);
    gl.linkProgram(p.id);
    this.hechos.set(clave, p);
    return p;
  }

  /** ¿Ha terminado de compilar todo lo encargado? */
  get listo() {
    return [...this.hechos.values()].every((p) => this.comprobar(p) || p.roto);
  }

  /** Programas ya encargados cuyo nombre empieza así. Sirve para estrenarlos por adelantado. */
  encargados(prefijo: string) {
    return [...this.hechos.values()].filter((p) => p.nombre.startsWith(prefijo));
  }

  private comprobar(p: Programa): boolean {
    if (p.listo || p.roto) return p.listo;
    const gl = this.gl;
    if (this.paralelo ? !gl.getProgramParameter(p.id, this.paralelo.COMPLETION_STATUS_KHR) : !this.turno) return false;
    this.turno = false;
    if (!gl.getProgramParameter(p.id, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return false;
      p.roto = true;
      console.error(`[universo] «${p.nombre}» no compila:\n${gl.getShaderInfoLog(p.vs) ?? ''}\n${gl.getShaderInfoLog(p.fs) ?? ''}\n${gl.getProgramInfoLog(p.id) ?? ''}\n(las líneas cuentan la cabecera común: ${CABECERA.split('\n').length - 1})`);
      return false;
    }
    const n = gl.getProgramParameter(p.id, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const u = gl.getActiveUniform(p.id, i)!;
      p.donde.set(u.name.replace('[0]', ''), { loc: gl.getUniformLocation(p.id, u.name)!, tipo: u.type });
    }
    return (p.listo = true);
  }

  /** Activa el programa y pone sus uniformes por tipo. Devuelve false si aún no está listo. */
  usar(p: Programa, datos: Datos = {}): boolean {
    if (!this.comprobar(p)) return false;
    const gl = this.gl;
    gl.useProgram(p.id);
    let unidadTex = 1; // la 0 es siempre el ruido
    for (const [nombre, { loc, tipo }] of p.donde) {
      if (nombre === 'uRuido') {
        gl.uniform1i(loc, 0);
        continue;
      }
      const v = datos[nombre] ?? this.comunes[nombre];
      if (v === undefined) continue;
      if (typeof v === 'number') {
        if (tipo === gl.INT || tipo === gl.BOOL) gl.uniform1i(loc, v);
        else gl.uniform1f(loc, v);
      } else if (Array.isArray(v)) {
        if (tipo === gl.FLOAT) gl.uniform1fv(loc, v);
        else if (tipo === gl.FLOAT_VEC2) gl.uniform2fv(loc, v);
        else if (tipo === gl.FLOAT_VEC3) gl.uniform3fv(loc, v);
        else if (tipo === gl.FLOAT_VEC4) gl.uniform4fv(loc, v);
        else if (tipo === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, v);
      } else {
        gl.activeTexture(gl.TEXTURE0 + unidadTex);
        gl.bindTexture(gl.TEXTURE_2D, v as WebGLTexture);
        gl.uniform1i(loc, unidadTex++);
      }
    }
    return true;
  }

  /** 'suma': luz aditiva (alfa 0 en el sombreador). 'tapa': alfa premultiplicada. 'solido': además escribe y comprueba profundidad. */
  private mezcla(modo: Mezcla) {
    const gl = this.gl;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplicada: con alfa 0 suma, con alfa 1 tapa
    if (modo === 'libre') gl.disable(gl.DEPTH_TEST);
    else gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(modo === 'solido');
  }

  /** Sombreador de fragmentos a pantalla completa. */
  pantalla(p: Programa, datos: Datos = {}, modo: Mezcla = 'libre') {
    if (!this.usar(p, datos)) return;
    this.mezcla(modo);
    this.gl.bindVertexArray(this.vacio);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  /**
   * Cuerpo trazado por rayo dentro de una esfera de radio `radio` centrada en `centro`: igual que pantalla(), pero solo
   * se calculan los píxeles que la esfera puede ocupar. En el sombreador: vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo.
   */
  cuerpo(p: Programa, datos: Datos, radio: number, centro: V3 = [0, 0, 0], modo: Mezcla = 'tapa') {
    const c = this.caja(centro, radio);
    if (!c) return;
    const gl = this.gl;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(c[0], c[1], c[2], c[3]);
    this.pantalla(p, datos, modo);
    gl.disable(gl.SCISSOR_TEST);
  }

  /** `n` copias de un cuadrado (tira de 4 vértices, sin atributos): gl_InstanceID y esquina() bastan para colocarlas. */
  sellos(p: Programa, datos: Datos, n: number, modo: Mezcla = 'suma') {
    if (n < 1 || !this.usar(p, datos)) return;
    this.mezcla(modo);
    this.gl.bindVertexArray(this.vacio);
    this.gl.drawArraysInstanced(this.gl.TRIANGLE_STRIP, 0, 4, Math.floor(n));
  }

  /** `n` tiras de `tramos` segmentos (cintas, órbitas, chorros): gl_VertexID va de 0 a 2*(tramos+1)-1. */
  cintas(p: Programa, datos: Datos, tramos: number, n = 1, modo: Mezcla = 'suma') {
    if (n < 1 || !this.usar(p, datos)) return;
    this.mezcla(modo);
    this.gl.bindVertexArray(this.vacio);
    this.gl.drawArraysInstanced(this.gl.TRIANGLE_STRIP, 0, 2 * (tramos + 1), Math.floor(n));
  }

  /** Copias de una malla. Atributos: layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor. */
  mallas(p: Programa, datos: Datos, m: Malla, n = 1, modo: Mezcla = 'solido') {
    if (n < 1 || !this.usar(p, datos)) return;
    this.mezcla(modo);
    const gl = this.gl;
    gl.enable(gl.CULL_FACE);
    gl.bindVertexArray(m.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, m.indices, gl.UNSIGNED_SHORT, 0, Math.floor(n));
    gl.disable(gl.CULL_FACE);
  }

  crearMalla(pos: number[], nor: number[], ind: number[]): Malla {
    const gl = this.gl, vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    [pos, nor].forEach((d, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, indices: ind.length };
  }

  /** Icosfera de radio 1 (nivel 0: 20 caras; cada nivel ×4). `deformar` recibe la dirección y devuelve el radio: rocas, fragmentos. */
  icosfera(nivel: number, deformar: (d: V3) => number = () => 1): Malla {
    const f = (1 + Math.sqrt(5)) / 2;
    const v: V3[] = ([[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]] as V3[]).map(unidad);
    let c = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
    for (let k = 0; k < nivel; k++) {
      const medio = new Map<number, number>(), sig: number[] = [];
      const mitad = (a: number, b: number) => {
        const id = Math.min(a, b) * 65536 + Math.max(a, b);
        if (!medio.has(id)) medio.set(id, v.push(unidad(suma(v[a]!, v[b]!))) - 1);
        return medio.get(id)!;
      };
      for (let i = 0; i < c.length; i += 3) {
        const [a, b, d] = [c[i]!, c[i + 1]!, c[i + 2]!], ab = mitad(a, b), bd = mitad(b, d), da = mitad(d, a);
        sig.push(a, ab, da, b, bd, ab, d, da, bd, ab, bd, da);
      }
      c = sig;
    }
    const pos = v.map((d) => por(d, deformar(d)));
    const nor: V3[] = pos.map(() => [0, 0, 0]);
    for (let i = 0; i < c.length; i += 3) {
      const [a, b, d] = [c[i]!, c[i + 1]!, c[i + 2]!];
      const n = cruz(resta(pos[b]!, pos[a]!), resta(pos[d]!, pos[a]!));
      for (const j of [a, b, d]) nor[j] = suma(nor[j]!, n);
    }
    return this.crearMalla(pos.flat(), nor.map(unidad).flat(), c);
  }

  /** Rectángulo en px que cubre una esfera, o null si queda fuera de pantalla. */
  private caja(centro: V3, radio: number): [number, number, number, number] | null {
    const { ojo, ejes, fov, desvio } = this.vista;
    const q = resta(centro, ojo), z = punto(q, ejes[2]), d = largo(q);
    const todo: [number, number, number, number] = [0, 0, this.ancho, this.alto];
    if (d <= radio * 1.02) return todo;
    if (z < -radio) return null;
    if (z < radio * 1.2) return todo; // cerca del plano de la cámara: no merece la pena afinar
    const r = (radio / Math.sqrt(z * z - radio * radio)) * Math.hypot(1, Math.hypot(punto(q, ejes[0]), punto(q, ejes[1])) / z) * 1.03;
    const h = this.alto / 2, x = (punto(q, ejes[0]) / (z * fov) + desvio[0]) * h + this.ancho / 2, y = (punto(q, ejes[1]) / (z * fov) + desvio[1]) * h + h;
    const s = (r / fov) * h + 2;
    const x0 = Math.max(0, Math.floor(x - s)), y0 = Math.max(0, Math.floor(y - s)), x1 = Math.min(this.ancho, Math.ceil(x + s)), y1 = Math.min(this.alto, Math.ceil(y + s));
    return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
  }
}

/** libre: sin profundidad. suma/tapa: la comprueban sin escribirla. solido: la comprueba y la escribe. */
export type Mezcla = 'libre' | 'suma' | 'tapa' | 'solido';
