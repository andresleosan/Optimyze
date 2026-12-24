// El agua que traen las rocas. Mientras el mundo hierve, sube en vapor y se escapa en una cola; cuando el ritmo baja, vuelve en forma
// de lluvia: agujas que caen por zonas, a contraluz de la estrella, mientras se llenan los mares.
import type { Pincel, Programa } from '../../nucleo/pincel';
import { GLSL, datos, type Cuadro } from './comun';

const VS_LLUVIA = GLSL + `uniform mat3 uMundo; uniform vec3 uSol; uniform float uLluvia, uEstrella; out vec2 vQ; out vec3 vCol;
void main(){
  uint id = uint(gl_InstanceID)*3u+17u; vec3 h = h3(id), n = enEsfera(id+50000u), c = normalize(uOjo); if(dot(n,c) < 0.0) n -= 2.0*c*dot(n,c);   // solo la cara que se ve
  float celda = ruido(n*uMundo*3.4+vec3(0.0,uT*0.02,3.0)), f = fract(h.x+uT*(0.26+0.12*h.y)+uP*9.0), alto = R*(0.03+0.13*h.z*h.z), r = R*1.004+alto*(1.0-f*f), l = 0.008+0.034*f*(0.4+h.z);
  vec3 a = n*r, b = n*(r+l); vec4 A = proyectar(a), B = proyectar(b); if(A.w < 0.15 || B.w < 0.15){ gl_Position = vec4(2,2,2,1); return; }
  float asp = uRes.x/uRes.y, px = 1.15/uRes.y, w0 = 0.0016/(A.w*uFov), w = max(w0, px); vec2 pa = A.xy/A.w*vec2(asp,1), pb = B.xy/B.w*vec2(asp,1), d = pb-pa, e = esquina(); float len = max(length(d), 1e-5); vec2 u = d/len, v = vec2(-u.y,u.x);
  vec2 q = pa+u*(e.x*0.5+0.5)*len+v*e.y*w*2.0; vQ = vec2(e.x*0.5+0.5, e.y*2.0);
  vec3 rd = normalize(a-uOjo); float contra = pow(max(dot(rd,uSol), 0.0), 5.0), dia = smoothstep(-0.25, 0.35, dot(n,uSol));
  vCol = (vec3(0.55,0.74,1.0)*(0.10+0.55*dia)+vec3(1.0,0.86,0.66)*contra*2.2)*uEstrella*smoothstep(0.0, 0.12, f)*smoothstep(1.0, 0.93, f)*smoothstep(0.42, 0.62, celda)*smoothstep(0.0, 0.4, uLluvia)*min(w0/w*1.6, 1.0)*0.85;
  gl_Position = vec4(q.x/asp, q.y, A.z/A.w, 1.0); }`;
const FS_LLUVIA = `in vec2 vQ; in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol*exp(-vQ.y*vQ.y*1.6)*pow(1.0-vQ.x, 1.4), 0.0); }`;

// Vapor que se escapa: de unas pocas bocas del suelo salen velos de hilos, que suben y el viento tumba, como la cola de un cometa
const VS_VAPOR = GLSL + `uniform float uVelo; out vec2 vU; out float vF, vI;
vec3 velo(float u, vec3 n, vec3 h){ return n*(R*0.985+1.9*(1.0-exp(-2.4*u)))+normalize(vec3(0.86,-0.14,0.46))*(0.15*u+7.0*u*u)+(ruido4(h*20.0+vec3(u*1.7-uT*0.03)).xyz-0.5)*(0.05+2.6*u); }
void main(){
  int i = gl_InstanceID; float u = float(gl_VertexID>>1)/40.0, v = float(gl_VertexID&1)*2.0-1.0; vec3 h = h3(uint(i)*7u+3u), n = normalize(enEsfera(uint(i%9)*13u+5u)+enEsfera(uint(i)*3u+90u)*0.22);
  vec3 a = velo(u, n, h), b = velo(u+0.012, n, h), l = normalize(cross(b-a, a-uOjo)+1e-6); vU = vec2(u, v); vI = float(i); float z = dot(a-uOjo, uBase[2]);
  vF = uVelo*(1.0-smoothstep(0.46, 0.54, uP))*smoothstep(0.8, 3.0, z)*(0.55+0.9*h.y)*smoothstep(0.22, 0.60, length(cross(normalize(b-a), normalize(a-uOjo)))); gl_Position = proyectar(a+l*v*(0.05+(0.35+0.75*h.z)*pow(u, 0.75))); }`;
const FS_VAPOR = `in vec2 vU; in float vF, vI; out vec4 o;
void main(){ float u = vU.x, va = uT*0.10+uP*7.0, w = vU.y+(ruido(vec3(u*3.0-va, vI, 2.0))-0.5)*0.9*smoothstep(0.0, 0.4, u);
  float hilo = ruido(vec3(w*3.2+vI*3.7, u*2.6-va, vI))*0.66+ruido(vec3(w*9.0, u*5.5-va*1.6, vI+9.0))*0.34, borde = 1.0-vU.y*vU.y;
  float f = borde*borde*(0.16+pow(smoothstep(0.28, 0.86, hilo), 1.4))*smoothstep(0.0, 0.03, u)*exp(-u*2.9)*(1.0-u)*vF;
  o = vec4(mix(vec3(1.0,0.40,0.13)*1.5, mix(vec3(0.95,0.80,0.72), vec3(0.52,0.66,0.95), smoothstep(0.12, 0.6, u)), smoothstep(0.0, 0.16, u))*f*0.80, f*0.10); }`;

let lluvia: Programa, vapor: Programa;
export const preparar = (k: Pincel) => { lluvia = k.programa('origen-lluvia', VS_LLUVIA, FS_LLUVIA); vapor = k.programa('origen-vapor-cola', VS_VAPOR, FS_VAPOR); };
export function dibujar(k: Pincel, c: Cuadro) {
  if (c.velo > 0 && c.p < 0.54) k.cintas(vapor, datos(c), 40, [18, 36, 54][c.calidad]!, 'tapa');
  if (c.lluvia > 0) k.sellos(lluvia, datos(c), [650, 3600, 7000][c.calidad]!);
}
