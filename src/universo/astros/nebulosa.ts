// Nebulosa: volumen trazado por pasos. La forma y la luz (con la sombra de cada estrella) se hornean una vez en dos
// texturas 3D al cargar; en cada fotograma solo se recorre el rayo y se añade el detalle fino. Todo procedural.
// Procedencia: escrita para este proyecto. Beer-Lambert, erosión con ruido de crestas y horneado por capas son técnicas de dominio público.
import type { Astro, Momento } from '../nucleo/motor';
import type { V3 } from '../nucleo/mate';
import type { Datos, Pincel, Programa } from '../nucleo/pincel';

const MEDIA_CAJA: V3 = [16, 11, 21];
const NUCLEO: V3 = [0.9, 1.9, -12.5]; // centro de la cavidad: hacia aquí apuntan los pilares
const VOXELES: readonly V3[] = [[72, 50, 96], [112, 76, 144], [144, 98, 188]];

// Diez estrellas: posición, temperatura (K) y potencia. Desde la última toma se abren en abanico sin salir de cuadro.
const ESTRELLAS: readonly (readonly [number, number, number, number, number])[] = [
  [-1.4, 2.6, -12, 15000, 1.0], [1.7, 0.1, -9, 9500, 0.7], [3.6, 3.6, -15, 19000, 1.25], [-2.8, 0.4, -17, 8200, 0.8], [0.9, 4.0, -13, 12000, 0.9],
  [-1.6, -1.0, -10.5, 7200, 0.6], [1.5, 1.6, -18, 20000, 1.4], [0.6, -1.4, -13.5, 11000, 0.8], [-0.4, 1.9, -8.2, 16000, 0.7], [-1.7, 4.9, -16, 9000, 0.9],
];
const v3 = (v: V3) => `vec3(${v.map((n) => n.toFixed(3)).join(',')})`;
const COMUN = `
const vec3 MC = ${v3(MEDIA_CAJA)}, NUC = ${v3(NUCLEO)};
const vec4 EST[10] = vec4[10](${ESTRELLAS.map((e) => `vec4(${[e[0], e[1], e[2], e[4]].map((n) => n.toFixed(3)).join(',')})`).join(',')});
const float TEMP[10] = float[10](${ESTRELLAS.map((e) => e[3].toFixed(1)).join(',')});
const mat3 GIRO = mat3(0.36,0.48,-0.80, -0.80,0.60,0.0, 0.48,0.64,0.60);        // el ruido va girado: sin vetas alineadas con los ejes
vec3 aTex(vec3 q){ return q/(2.0*MC)+0.5; }
// Glóbulos oscuros recortados sobre el gas, con cola a sotavento. Distancia relativa al radio.
const vec4 GLO[4] = vec4[4](vec4(-0.8,-1.9,-4.6,0.40), vec4(2.2,3.6,-5.6,0.42), vec4(-3.0,1.3,-4.0,0.30), vec4(1.5,-2.6,-6.4,0.26));
float globulos(vec3 q){ float d = 9.0; vec3 g = GIRO*q; q += (ruido4(g*0.9).xyz-0.5)*0.7 + (ruido4(g*2.6).xyz-0.5)*0.35;
  for(int i=0;i<4;i++){ vec3 k = q-GLO[i].xyz, c = normalize(GLO[i].xyz-NUC); float a = dot(k,c); k -= c*a*(a>0.0?0.62:0.0); d = min(d, length(k)/GLO[i].w-1.0); } return d; }
float encendida(int i){ return smoothstep(0.0, 0.10, uP - 0.02 - 0.028*float(i)); }   // nacen una tras otra
`;

// --- Horneado 1: forma. R polvo con forma, G nube informe, B gas tenue y filamentos, A distancia a la superficie del polvo (-0.75..3) ---
const FS_FORMA = `${COMUN}
uniform vec3 uDim; uniform float uCapa; out vec4 o;
float usm(float a, float b, float k){ float h = max(k-abs(a-b), 0.0)/k; return min(a,b)-h*h*k*0.25; }
float pilar(vec3 q, vec3 a, vec3 b, float ra, float rb){                       // cono que se afila, con cabeza más ancha
  vec3 d = b-a; float h = clamp(dot(q-a,d)/dot(d,d), 0.0, 1.0);
  float r = mix(ra, rb, smoothstep(0.0, 0.8, h)) + rb*0.55*exp(-cuad((h-0.95)/0.09));
  return length(q-a-d*h)-r;
}
void main(){
  vec3 q = (vec3(gl_FragCoord.xy, uCapa+0.5)/uDim*2.0-1.0)*MC;
  vec3 g = GIRO*q; o = vec4(0.0, 0.0, 0.0, 1.0);
  float env = 1.0-length(q/MC*vec3(1.0,1.0,0.98)); if(env < -0.2) return;       // fuera de la envoltura no hay nada que calcular
  env += (fbm(g*0.16+1.0, 3)-0.45)*0.55; if(env < 0.0) return;
  vec3 w1 = ruido4(g*0.21+7.0).xyz-0.5, w2 = ruido4(g*0.55+3.0).xyz-0.5, w3 = ruido4(g*1.25).xyz-0.5;
  vec3 w = q + w1*2.6 + w2*1.3 + w3*0.55;
  vec3 wg = GIRO*w, r = q-NUC; float lr = length(r); vec3 dir = r/max(lr, 0.01);
  // surcos que apuntan a las estrellas: ruido estirado en la dirección radial
  float surco = crestas(dir*7.0+vec3(0.0,0.0,lr*0.10)+w2*0.5, 3);
  float grano = fbm(wg*0.75, 4), cresta = crestas(wg*0.42+2.0, 4);
  // acantilado: relieve bajo la cámara que sube hacia la derecha; por encima queda abierto
  float alto = -6.2 + 7.5*smoothstep(5.5, 13.0, w.x) + 1.8*smoothstep(-3.0,-11.0, w.x) + 1.5*sin(w.z*0.42+w.x*0.35) - 1.6*smoothstep(-6.0,-14.0,w.z);
  float suelo = (w.y-alto)*0.8;
  // la cavidad que han vaciado las estrellas muerde ese relieve
  float cueva = (length((w-NUC)/vec3(7.5,4.8,7.0))-1.0)*5.0;
  float d = max(suelo, -cueva);
  // cornisa arriba a la derecha
  d = min(d, max(9.0 - w.y - 0.55*max(w.x-1.0,0.0) + 0.10*abs(w.z+6.0), -cueva));
  // erosión
  d += (0.50-cresta)*1.5 + (0.42-surco)*1.3*smoothstep(1.0,5.0,lr) + (0.48-grano)*1.2;
  // pilares: el trío del fondo es el protagonista; los de delante pasan junto a la cámara
  vec3 s = q + w1*1.3 + w2*1.0 + w3*0.4;
  float pi = pilar(s, vec3(5.6,-9.0,-6.5), vec3(4.1,1.4,-8.6), 1.9, 0.72);
  pi = min(pi, pilar(s, vec3(3.6,-9.0,-5.5), vec3(2.6,-1.5,-7.6), 1.4, 0.5));
  pi = min(pi, pilar(s, vec3(8.4,-8.0,-8.5), vec3(6.4,3.2,-10.5), 1.8, 0.6));
  pi = min(pi, pilar(s, vec3(-5.0,-10.0,-8.0), vec3(-3.9,-2.9,-9.8), 1.4, 0.45));
  pi = min(pi, pilar(s, vec3(11.0,-7.0,2.0), vec3(5.9,2.0,-1.0), 2.0, 0.7));
  pi = min(pi, pilar(s, vec3(5.2,-9.0,9.0), vec3(3.2,-1.7,6.5), 1.6, 0.55));
  pi = min(pi, pilar(s, vec3(-7.5,-10.0,6.0), vec3(-4.8,-3.8,3.0), 1.6, 0.5));
  // los pilares están estriados a lo largo: mechones y agujas, no dedos
  vec3 sp = q + w2*0.8 + w3*0.5; float mecha = crestas(sp*vec3(1.05,0.36,1.05)+5.0, 3), aguja = crestas(sp*vec3(2.3,0.9,2.3), 3);
  pi += (0.45-mecha)*1.25 + (0.43-aguja)*0.75 + (0.48-grano)*0.7;
  d = usm(d, pi, 0.9);
  // glóbulos sueltos con cola a sotavento
  d = min(d, globulos(q)*0.42);
  float dens = smoothstep(0.08, -0.42, d)*(0.55+0.75*grano);
  dens *= smoothstep(0.02, 0.22, env);
  float borde = smoothstep(1.0, 0.93, max(max(abs(q.x)/MC.x, abs(q.y)/MC.y), abs(q.z)/MC.z));
  // gas tenue: velos y filamentos dentro de la cavidad, más cerca de las paredes
  float hebra = crestas(wg*0.85+w2*0.8, 3), velo = crestas(wg*0.30+w3*0.12+9.0, 4), gas = pow(clamp(velo*1.25-0.18, 0.0, 1.0), 3.0)*1.6 + 0.9*cuad(smoothstep(0.60,0.86,hebra))*smoothstep(0.25,0.55,velo) + 0.03;
  gas += 1.3*cuad(smoothstep(0.35, 0.85, crestas(wg*0.24+17.0, 3)))*smoothstep(-13.0,-17.0,q.z);     // velo magenta del fondo
  gas *= smoothstep(0.0, 0.35, env)*(0.30+0.70*exp(-abs(d)*0.5))*(0.10+0.90*smoothstep(1.5, 6.5, lr+w1.x*4.0+w2.y*2.0))*(1.0-0.65*smoothstep(-2.0,-9.0,q.x));   // el viento de las estrellas vacía el centro
  float inf = smoothstep(0.38, 0.64, fbm(g*0.17+vec3(4.0,1.0,2.0)+w2*0.16, 5)+0.22*env)*smoothstep(0.02, 0.45, env+(cresta-0.5)*0.9);
  o = vec4(sqrt(clamp(dens,0.0,1.0))*borde, sqrt(inf)*borde, sqrt(clamp(gas,0.0,1.0))*borde, clamp((max(d, 5.0*(0.10-env))+0.75)/3.75, 0.0, 1.0));
}`;

// --- Horneado 2: luz de las estrellas en cada punto, con su sombra. RGB: un canal por grupo (0-3, 4-6, 7-9). A: tono del gas ---
const FS_LUZ = `${COMUN}
uniform vec3 uDim; uniform float uCapa; uniform sampler3D uForma; out vec4 o;
void main(){
  vec3 q = (vec3(gl_FragCoord.xy, uCapa+0.5)/uDim*2.0-1.0)*MC; vec4 l = vec4(0.0);
  o = l; if(length(q/MC) > 1.25) return;
  for(int i=0;i<10;i++){
    vec3 v = EST[i].xyz-q; float r2 = dot(v,v), tau = 0.0;
    for(int j=0;j<12;j++){ float x = (float(j)+0.5)/12.0; x *= x; float a = textureLod(uForma, aTex(q+v*x), 0.0).r; tau += a*a*(2.0*sqrt(x)/12.0); }
    float f = EST[i].w*exp(-tau*sqrt(r2)*5.5)/(1.0+r2*0.11);
    if(i<4) l.x += f; else if(i<7) l.y += f; else l.z += f;
  }
  l *= mix(0.06, 1.0, smoothstep(-0.35, 0.30, globulos(q)));                  // el corazón de los glóbulos no deja pasar luz
  vec3 g = GIRO*q; l.w = 2.0*smoothstep(0.25, 0.65, fbm(g*0.15+20.0+(ruido4(g*0.21+7.0).xyz-0.5)*0.5, 3)*2.4-0.65);
  o = sqrt(clamp(l*0.5, 0.0, 1.0));
}`;

// --- Por fotograma ---
const LECTURA = `
uniform sampler3D uForma; uniform float uCuerpo, uVista;                       // uCuerpo: 0 informe, 1 con forma. uVista: 0 mientras se hornea, 1 después
float polvo(vec4 D){ return mix(D.g*D.g*0.30, D.r*D.r, uCuerpo); }
`;
const FS_VOLUMEN = `${COMUN}${LECTURA}
uniform sampler3D uLuces; uniform vec3 uGrupos; uniform float uColor; out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo, inv = 1.0/rd, a = (-MC-ro)*inv, b = (MC-ro)*inv, mn = min(a,b), mx = max(a,b);
  float t0 = max(max(max(mn.x,mn.y),mn.z), 0.15), t1 = min(min(mx.x,mx.y),mx.z);
  o = vec4(0.0); if(t1 <= t0) return;
  float n = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))));
  int pasos = uCalidad == 2 ? 96 : uCalidad == 1 ? 68 : 44;
  float d0 = uCalidad == 2 ? 0.13 : uCalidad == 1 ? 0.19 : 0.34, dk = uCalidad == 2 ? 0.045 : uCalidad == 1 ? 0.062 : 0.095;
  vec3 T = vec3(1.0), L = vec3(0.0); float t = t0, dt = min(d0+dk*t, 0.9); t += dt*n;
  vec3 foco = uFoco >= 0.0 ? EST[int(uFoco+0.5)].xyz : vec3(0.0);
  float adelante = pow(max(dot(rd, normalize(NUC-ro)), 0.0), 6.0);
  vec3 frio = vec3(0.30,0.045,0.016), oro = vec3(1.0,0.36,0.055), magenta = vec3(0.50,0.022,0.17), agua = vec3(0.018,0.30,0.35);
  for(int i=0;i<pasos;i++){
    if(t > t1 || T.g < 0.025) break;
    vec3 q = ro+rd*t, u = aTex(q); vec4 D = textureLod(uForma, u, 0.0);
    float m = polvo(D), gas = D.b*D.b*uCuerpo; dt = min(d0+dk*t, 0.9);
    float cerca = 0.0; if(uFocoK > 0.0){ vec3 v = foco-q; cerca = uFocoK*exp(-dot(v,v)*0.13); }   // la estrella señalada enciende su entorno
    bool dentro = m > 0.012;
    dt *= clamp(abs(D.a*3.75-0.75)*0.75/dt, mix(0.7, 0.17, uCuerpo), m+gas < 0.004 ? 1.8 : mix(uCalidad > 0 ? 0.7 : 1.0, 1.2, uCuerpo));              // la distancia horneada manda: pasos largos en lo vacío, finos junto al polvo
    if(m+gas+cerca*0.1 < 0.004){ t += dt; continue; }
    // detalle fino: muerde el borde del polvo y deshilacha el gas
    vec4 r1 = ruido4(GIRO*q*1.9+vec3(0.0,uT*0.015,0.0)); float det = 1.0-abs(r1.x*2.0-1.0);
    if(dentro && t < 16.0 && uCalidad > 0){ vec4 r2 = ruido4(GIRO*q*4.9+r1.yzw*1.3); det = mix(det, 1.0-abs(r2.x*2.0-1.0), 0.45*smoothstep(16.0, 7.0, t)); }
    det = mix(det, 0.5, 0.75*smoothstep(9.0, 26.0, t));
    m = clamp(m*1.35-(1.0-m*0.8)*det*det*0.55, 0.0, 1.0); gas *= (0.35+1.5*det*det)*smoothstep(1.5, 11.0, t);
    m *= smoothstep(0.15, 1.6, t);
    if(cerca > 0.0) gas += cerca*0.45*pow(crestas(GIRO*q*0.8+3.0, 2)*1.25, 4.0);
    vec4 l = textureLod(uLuces, u, 0.0); l *= l; float F = dot(l.rgb, uGrupos)*2.0, tono = l.a;
    F += cerca*1.6;
    float Fp = F, som = 1.0;
    if(dentro){ vec3 c = NUC+vec3(0.0,6.0*(1.0-uCuerpo),0.0)-q; c *= mix(1.3,0.38,uCuerpo)/length(c); som = exp(-polvo(textureLod(uForma, u+c/(2.0*MC), 0.0))*mix(9.0,3.0,uCuerpo))*(1.25-0.75*det); Fp *= som; }   // sombra propia de cerca
    float U = Fp/(Fp+m*3.0+0.12);
    vec3 emP = mix(mix(frio, magenta, tono*0.45), oro, smoothstep(0.03,0.30,U)); emP = mix(emP, vec3(1.0,0.50,0.17), smoothstep(0.30,0.75,U));
    vec3 emG = mix(mix(frio, magenta*1.3, tono), agua, smoothstep(0.10,0.55,F));
    emG = mix(emG, magenta*1.5, 0.9*smoothstep(-13.0, -17.0, q.z));
    emG = mix(emG, vec3(0.95,0.42,0.12), 0.85*cerca);
    vec3 em = emP*Fp*m*4.2*(0.35+0.65*smoothstep(0.02,0.25,U)) + emG*gas*0.50*F/(1.0+1.8*F) + mix(frio, magenta, 0.35)*m*0.07*som*(1.25-det);
    vec3 gris = vec3(0.062,0.080,0.112)*(m+gas*0.4)*(0.25+4.5*som+5.0*Fp);
    em = mix(gris, em*(0.8+0.7*adelante)*(1.0-0.35*uFocoK+1.2*cerca), uColor);
    vec3 sig = (m*mix(vec3(1.3), vec3(3.4,4.1,4.8), uColor) + gas*0.03), s = exp(-sig*dt);
    L += T*em*(1.0-s)/max(sig, vec3(1e-3)); T *= s; t += dt;
  }
  // zona tranquila para el texto: a la izquierda en ancho, abajo en vertical. Solo baja la luz; el polvo sigue tapando.
  vec2 sp = gl_FragCoord.xy/uRes; float calma = uRes.x < uRes.y ? mix(0.30, 1.0, smoothstep(0.10, 0.56, sp.y)) : mix(0.55, 1.0, smoothstep(0.05, 0.48, sp.x));
  o = vec4(L*mix(1.0, calma, uCuerpo), 1.0-T.g)*uVista;
}`;

// Estrellas recién nacidas: el sombreador de vértices mide cuánta nebulosa hay delante.
const TRANS = `float trans(vec3 p, int n){ vec3 v = p-uOjo; float L = length(v), s = 0.0; for(int i=0;i<n;i++){ vec3 u = aTex(uOjo+v*((float(i)+0.5)/float(n))); if(all(greaterThan(u,vec3(0.0))) && all(lessThan(u,vec3(1.0)))) s += polvo(textureLod(uForma, u, 0.0)); } return mix(1.0, exp(-2.2*s*L/float(n)), uVista); }`;
const VS_ESTRELLA = `${COMUN}${LECTURA}${TRANS}
out vec2 vQ; flat out vec3 vCol; flat out float vPx;
void main(){
  int i = gl_InstanceID; vec4 c = proyectar(EST[i].xyz); vec2 e = esquina();
  float foco = abs(uFoco-float(i)) < 0.5 ? uFocoK : 0.0, otros = uFoco >= 0.0 ? uFocoK*(1.0-foco) : 0.0;
  float R = (min(0.55/c.w, 0.12)/uFov + 0.07)*(0.55+0.45*EST[i].w)*(1.0+0.8*foco);
  gl_Position = c.z > 0.0 ? vec4(c.xy + e*R*vec2(uRes.y/uRes.x,1.0)*c.w, 0.0, c.w) : vec4(2.0,2.0,2.0,1.0);
  vQ = e; vPx = R*uRes.y*0.5;
  vCol = cuerpoNegro(TEMP[i])*max(encendida(i), foco)*mix(0.12+0.4*foco, 1.0, trans(EST[i].xyz, 18))*(1.0+1.8*foco)*(1.0-0.55*otros)*smoothstep(1.0, 3.0, c.w);
}`;
const FS_ESTRELLA = `in vec2 vQ; flat in vec3 vCol; flat in float vPx; out vec4 o;
void main(){
  float r = length(vQ), g = clamp(uRes.y/700.0, 1.0, 2.2), px = r*vPx/g; if(r > 1.0) discard;
  float f = 1.0-r; f *= f;
  float nuc = 7.0*exp(-px*px*0.42), halo = 0.045*f*f/(0.02+r*2.0), s = 0.0;
  for(int i=0;i<3;i++){ float a = float(i)*PI/3.0+PI/6.0; vec2 q = vQ*rot(a); s += exp(-cuad(abs(q.y)*vPx/(0.80*g)))*f*f/(0.10+abs(q.x)*2.2); }
  o = vec4(mix(vCol, vec3(luma(vCol)), 0.35*exp(-px*0.3))*(nuc+halo+0.52*s), 0.0);
}`;
// Estrellas de campo dentro del volumen: dan paralaje.
const VS_CAMPO = `${COMUN}${LECTURA}${TRANS}
out vec2 vQ; flat out vec3 vCol;
void main(){
  uint id = uint(gl_InstanceID); vec3 h = h3(id*3u+400u), g = h3(id*3u+401u), p = (h*2.0-1.0)*MC*0.95; vec4 c = proyectar(p); vec2 e = esquina();
  float px = (1.3+2.0*g.x*g.x*g.x)*clamp(uRes.y/700.0, 1.0, 2.2); gl_Position = c.z > 0.0 ? vec4(c.xy + e*px*2.0/uRes*c.w, 0.0, c.w) : vec4(2.0,2.0,2.0,1.0);
  vQ = e; vCol = cuerpoNegro(3500.0+13000.0*g.y)*(0.10+1.5*pow(g.x, 5.0))*trans(p, 8)*smoothstep(0.6, 3.0, c.w)*min(12.0/c.w, 1.0)*smoothstep(80.0, 35.0, c.w);
}`;
const FS_AMPLIA = `uniform sampler2D uTex; out vec4 o; void main(){ o = texture(uTex, gl_FragCoord.xy/uRes); }`;
const FS_CAMPO = `in vec2 vQ; flat in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol*exp(-dot(vQ,vQ)*3.0), 0.0); }`;

interface Horno { forma: Programa; luz: Programa; volumen: Programa; estrella: Programa; campo: Programa; tex: WebGLTexture[]; dim: V3[]; fbo: WebGLFramebuffer | null; capa: number; copia: Programa; mini: { fbo: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number } | null; fin: number; consultas: number }
const hornos = new WeakMap<Pincel, Horno>();
let ultimo: Horno | null = null; // el del contexto en uso: listo() no recibe pincel
const TANDA = 8, ENTRADA = 450; // capas por fotograma y ms que tarda en aparecer el volumen ya horneado
const U_FORMA = 6; // esta unidad de textura y la siguiente no las usa el motor

/** Hornea las dos texturas 3D, unas pocas capas por fotograma para no dar un tirón. Devuelve true al terminar. */
function hornear(k: Pincel, h: Horno, m: Momento): boolean {
  const gl = k.gl;
  if (!h.fbo) {
    const d = VOXELES[m.calidad]!;
    h.dim = [d, [d[0] / 2, d[1] / 2, d[2] / 2]];
    h.fbo = gl.createFramebuffer();
    h.tex = h.dim.map((s, i) => {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + U_FORMA + i);
      gl.bindTexture(gl.TEXTURE_3D, t);
      gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, s[0], s[1], s[2]);
      for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_3D, q, v);
      return t;
    });
  }
  const n0 = h.dim[0]![2], total = n0 + h.dim[1]![2];
  if (h.capa >= total) return true;
  const previo = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  gl.bindFramebuffer(gl.FRAMEBUFFER, h.fbo);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  for (let tanda = TANDA; tanda > 0 && h.capa < total; tanda--) {
    const i = h.capa < n0 ? 0 : 1, z = i ? h.capa - n0 : h.capa, dim = h.dim[i]!, prog = i ? h.luz : h.forma;
    if (!k.usar(prog, { uDim: dim, uCapa: z })) break;
    if (i) ligar(k, prog, h, 1);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, h.tex[i]!, 0, z);
    gl.viewport(0, 0, dim[0], dim[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    h.capa++;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, previo);
  gl.viewport(0, 0, k.ancho, k.alto);
  if (h.capa >= total) h.fin = performance.now();
  return h.capa >= total;
}
const vista = (h: Horno) => (h.fin ? Math.min(1, (performance.now() - h.fin) / ENTRADA) : 0);
/** Une las texturas 3D a un programa activo (los uniformes de Pincel solo admiten texturas 2D). */
function ligar(k: Pincel, p: Programa, h: Horno, n = 2) {
  const gl = k.gl;
  ['uForma', 'uLuces'].slice(0, n).forEach((nombre, i) => {
    const u = p.donde.get(nombre);
    gl.activeTexture(gl.TEXTURE0 + U_FORMA + i);
    gl.bindTexture(gl.TEXTURE_3D, h.tex[i]!);
    if (u) gl.uniform1i(u.loc, U_FORMA + i);
  });
}
/** Nivel bajo: el volumen se traza en un búfer aún más pequeño y se amplía; las estrellas siguen nítidas encima. */
function volumenReducido(k: Pincel, h: Horno, datos: Datos) {
  const gl = k.gl, w = Math.ceil(k.ancho * 0.46), alto = Math.ceil(k.alto * 0.46);
  const previo = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  if (!h.mini || h.mini.w !== w || h.mini.h !== alto) {
    if (h.mini) { gl.deleteTexture(h.mini.tex); gl.deleteFramebuffer(h.mini.fbo); }
    const tex = gl.createTexture()!, fbo = gl.createFramebuffer()!;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : gl.RGBA8, w, alto);
    for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    h.mini = { fbo, tex, w, h: alto };
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, h.mini.fbo);
  gl.viewport(0, 0, w, alto);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  k.pantalla(h.volumen, { ...datos, uRes: [w, alto] });
  gl.bindFramebuffer(gl.FRAMEBUFFER, previo);
  gl.viewport(0, 0, k.ancho, k.alto);
  k.pantalla(h.copia, { uTex: h.mini.tex });
}
const suave = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

function datosDe(h: Horno, m: Momento): Datos {
  const nace = (i: number) => suave(0, 0.1, m.p - 0.02 - 0.028 * i), v = vista(h);
  return { uCuerpo: suave(-0.12, 0.24, m.p), uColor: suave(0.04, 0.30, m.p), uGrupos: [nace(1), nace(5), nace(8)], uVista: v * v * (3 - 2 * v) };
}

export const astro: Astro = {
  id: 'nebulosa',
  radio: 28,
  escala: 0.5,
  tono: [[0.10, 0.34, 0.42], [0.55, 0.24, 0.12]],
  tomas: [
    { p: 0, ojo: [-2.2, 2.6, 21], mira: [0.6, 1.6, -8], fov: 0.5, giro: -0.05, desvio: [0.26, 0], desvioV: [0, 0.38] },
    { p: 0.35, ojo: [-2.6, 1.2, 13.5], mira: [1.0, 1.4, -10], fov: 0.52, giro: 0.03, desvio: [0.28, 0], desvioV: [0, 0.38] },
    { p: 0.7, ojo: [-0.9, 0.5, 6.5], mira: [1.2, 1.4, -12], fov: 0.53, giro: 0.07, desvio: [0.28, 0], desvioV: [0, 0.38] },
    { p: 1, ojo: [0.4, 0.8, -0.5], mira: [0.8, 1.5, -14], fov: 0.5, giro: 0.02, desvio: [0.28, 0], desvioV: [0, 0.38] },
  ],
  preparar(k) {
    ultimo = {
      forma: k.programa('nebulosa-forma', null, FS_FORMA), luz: k.programa('nebulosa-luz', null, FS_LUZ), volumen: k.programa('nebulosa', null, FS_VOLUMEN),
      estrella: k.programa('nebulosa-estrella', VS_ESTRELLA, FS_ESTRELLA), campo: k.programa('nebulosa-campo', VS_CAMPO, FS_CAMPO),
      tex: [], dim: [], fbo: null, capa: 0, copia: k.programa('nebulosa-amplia', null, FS_AMPLIA), mini: null, fin: 0, consultas: 0,
    };
    hornos.set(k, ultimo);
  },
  // Solo hace esperar si se está dibujando: preparada de antemano o dejada atrás a medio hornear no bloquea a nadie (40 consultas sin dibujarla).
  listo: () => !ultimo || vista(ultimo) === 1 || ++ultimo.consultas > 40,
  dibujar(k, m) {
    const h = hornos.get(k)!;
    h.consultas = 0;
    if (!hornear(k, h, m)) return;
    const datos = datosDe(h, m);
    if (k.usar(h.volumen, datos)) ligar(k, h.volumen, h);
    if (m.calidad === 0) volumenReducido(k, h, datos);
    else k.pantalla(h.volumen, datos);
  },
  // Estrellas a resolución completa. Mientras se hornea ya se ven, sobre el cielo.
  encima(k, m) {
    const h = hornos.get(k)!, datos = datosDe(h, m);
    for (const p of [h.campo, h.estrella]) if (k.usar(p, datos)) ligar(k, p, h);
    k.sellos(h.campo, datos, [90, 160, 260][m.calidad]!, 'libre');
    k.sellos(h.estrella, datos, 10, 'libre');
  },
};
