// Biblioteca GLSL común. El motor la antepone a todos los sombreadores: no hay que importarla.
// Procedencia: escrita para este proyecto (ruido de valor, fbm, intersecciones y cuerpo negro son técnicas de dominio público).

export const CABECERA = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;
// La especificación deja sin definir pow() con base negativa y smoothstep() con los bordes al revés, y no todas las GPU
// hacen lo mismo. Aquí quedan definidos para todos los sombreadores.
float cuad(float x){ return x*x; }
float potencia(float b, float e){ return pow(max(b, 0.0), e); }
vec2 potencia(vec2 b, vec2 e){ return pow(max(b, 0.0), e); }
vec3 potencia(vec3 b, vec3 e){ return pow(max(b, 0.0), e); }
#define pow potencia
float escalon(float a, float b, float x){ x = clamp((x-a)/(b-a), 0.0, 1.0); return x*x*(3.0-2.0*x); }
vec2 escalon(vec2 a, vec2 b, vec2 x){ x = clamp((x-a)/(b-a), 0.0, 1.0); return x*x*(3.0-2.0*x); }
vec3 escalon(vec3 a, vec3 b, vec3 x){ x = clamp((x-a)/(b-a), 0.0, 1.0); return x*x*(3.0-2.0*x); }
vec4 escalon(vec4 a, vec4 b, vec4 x){ x = clamp((x-a)/(b-a), 0.0, 1.0); return x*x*(3.0-2.0*x); }
vec2 escalon(float a, float b, vec2 x){ return escalon(vec2(a), vec2(b), x); }
vec3 escalon(float a, float b, vec3 x){ return escalon(vec3(a), vec3(b), x); }
vec4 escalon(float a, float b, vec4 x){ return escalon(vec4(a), vec4(b), x); }
#define smoothstep escalon
// --- Los pone el motor en cada programa que los use ---
uniform vec2 uRes;       // tamaño del búfer en px
uniform vec3 uOjo;       // cámara en coordenadas del astro (el astro está en el origen)
uniform mat3 uBase;      // columnas: derecha, arriba, adelante
uniform float uFov;      // tan(fov/2)
uniform vec2 uDesvio;    // centro óptico en pantalla
uniform float uT;        // segundos de animación propia (se congela en pausa y con movimiento reducido)
uniform float uP;        // progreso de la escena: 0..1 dentro, <0 llegando, >1 saliendo
uniform float uVel;      // velocidad de la cámara, 0..1
uniform float uFoco;     // -1, o el índice del servicio que el visitante señala en la lista
uniform float uFocoK;    // 0..1, entrada suave de ese foco
uniform int uCalidad;    // 0 baja, 1 media, 2 alta
uniform sampler3D uRuido; // 32^3, cuatro canales de ruido blanco; úsalo a través de ruido()/fbm()
const float PI = 3.14159265359, TAU = 6.28318530718, CERCA = 0.05;

// --- azar ---
uint pcg(uint v){ uint s = v*747796405u+2891336453u; uint w = ((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float h1(uint n){ return float(pcg(n)>>8)*(1.0/16777216.0); }
vec3 h3(uint n){ uint a = pcg(n), b = pcg(a), c = pcg(b); return vec3(uvec3(a,b,c)>>8u)*(1.0/16777216.0); }
vec3 enEsfera(uint n){ vec3 h = h3(n); float z = h.x*2.0-1.0, a = h.y*TAU, r = sqrt(1.0-z*z); return vec3(r*cos(a), z, r*sin(a)); }

// --- ruido (una lectura de textura por octava) ---
vec4 ruido4(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return textureLod(uRuido, (i+f+0.5)/32.0, 0.0); }
float ruido(vec3 x){ return ruido4(x).x; }                                    // 0..1
float fbm(vec3 x, int oct){ float s = 0.0, a = 0.5; for(int i=0;i<8;i++){ if(i>=oct) break; s += a*ruido(x); x = x.yzx*2.03+vec3(11.3,7.7,3.1); a *= 0.5; } return s; }
float crestas(vec3 x, int oct){ float s = 0.0, a = 0.5; for(int i=0;i<8;i++){ if(i>=oct) break; float n = 1.0-abs(ruido(x)*2.0-1.0); s += a*n*n; x = x.zxy*2.07+vec3(5.1,13.7,9.2); a *= 0.5; } return s; }
vec3 torcer(vec3 x, float k){ vec4 n = ruido4(x); return x + (n.xyz-0.5)*2.0*k; }  // deforma el dominio

// --- geometría ---
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec3 girarEje(vec3 v, vec3 e, float a){ float c = cos(a); return v*c + cross(e,v)*sin(a) + e*dot(e,v)*(1.0-c); }
vec2 cortaEsfera(vec3 ro, vec3 rd, vec3 c, float r){ vec3 q = ro-c; float b = dot(q,rd), d = b*b-dot(q,q)+r*r; if(d < 0.0) return vec2(-1.0); d = sqrt(d); return vec2(-b-d, -b+d); }

// --- cámara ---
vec3 rayo(vec2 px){ vec2 q = ((px*2.0-uRes)/uRes.y - uDesvio)*uFov; return normalize(uBase*vec3(q, 1.0)); }
vec4 proyectar(vec3 p){ vec3 v = (p-uOjo)*uBase; float asp = uRes.x/uRes.y; return vec4((v.xy/uFov + uDesvio*v.z)*vec2(1.0/asp, 1.0), v.z-2.0*CERCA, v.z); }
float profundidad(vec3 p){ float z = max(dot(p-uOjo, uBase[2]), CERCA); return 1.0-CERCA/z; }     // para gl_FragDepth de un cuerpo trazado por rayo
float pxPorUnidad(vec3 p){ return uRes.y/(2.0*uFov*max(dot(p-uOjo, uBase[2]), CERCA)); }
// Sello que siempre mira a cámara: esq en [-1,1]^2 (de esquina()), radio en unidades, con un mínimo en px.
#define esquina() (vec2(float(gl_VertexID&1), float(gl_VertexID>>1))*2.0-1.0)   /* solo en el sombreador de vértices */

// --- color (lineal, HDR: por encima de 1 florece) ---
float luma(vec3 c){ return dot(c, vec3(0.2126,0.7152,0.0722)); }
vec3 cuerpoNegro(float T){                                                    // T en kelvin, 1000..20000; brillo normalizado
  float t = clamp(T, 1000.0, 20000.0)/100.0; vec3 c;
  c.r = t <= 66.0 ? 1.0 : clamp(1.293*pow(t-60.0, -0.1332), 0.0, 1.0);
  c.g = t <= 66.0 ? clamp(0.3901*log(t)-0.6318, 0.0, 1.0) : clamp(1.1299*pow(t-60.0, -0.0755), 0.0, 1.0);
  c.b = t >= 66.0 ? 1.0 : t <= 19.0 ? 0.0 : clamp(0.5432*log(t-10.0)-1.1963, 0.0, 1.0);
  return c*c;
}

// --- cielo profundo: estrellas y polvo por dirección. Sirve para lentes gravitatorias: evalúalo con el rayo ya curvado ---
vec3 capaEstrellas(vec2 q, float n, int id, float pxRad, float estira){
  vec2 g = q*n; ivec2 c = ivec2(floor(g)); vec2 f = fract(g);
  uint s = pcg(uint(c.x) + uint(c.y)*4099u + uint(id)*65537u);
  float m = float(s&255u)/255.0; m *= m; m *= m; m *= m; m *= m;
  vec2 centro = 0.15 + vec2(float((s>>8)&255u), float((s>>16)&255u))*(0.7/255.0);
  float d = length(f-centro)*(2.0/n)*pxRad*estira;
  vec3 tinte = mix(vec3(1.0,0.80,0.60), vec3(0.62,0.76,1.0), float(s>>24)/255.0);
  return tinte*m*exp(-d*d*0.9);
}
uniform vec3 uTonoA, uTonoB;                                                  // tinte del espacio en esta región
vec3 cielo(vec3 d){
  vec3 a = abs(d); vec2 uv; int cara;
  if(a.x>=a.y && a.x>=a.z){ uv = d.yz/a.x; cara = d.x>0.0?0:1; }
  else if(a.y>=a.z){ uv = d.zx/a.y; cara = d.y>0.0?2:3; }
  else { uv = d.xy/a.z; cara = d.z>0.0?4:5; }
  float pxRad = uRes.y/(2.0*uFov), estira = 1.0/(1.0+dot(uv,uv));
  vec2 q = uv*0.5+0.5;
  vec3 c = capaEstrellas(q, 15.0, cara, pxRad, estira)*5.0 + capaEstrellas(q, 38.0, cara+8, pxRad, estira)*1.1;
  // Vía láctea: franja con grumos, vetas oscuras de polvo y estrellas finas que se amontonan en ella.
  float lat = dot(d, normalize(vec3(0.30,0.88,0.36)));
  vec3 w = torcer(d*2.3+4.0, 0.35);
  float n = fbm(w, 4), veta = smoothstep(0.34, 0.62, fbm(w*2.6-3.0, 3)), banda = exp(-lat*lat*11.0);
  c += capaEstrellas(q, 96.0, cara+16, pxRad, estira)*(0.10+1.3*banda*veta);
  c += mix(uTonoA, uTonoB, smoothstep(0.35, 0.65, n))*(banda*(0.012+0.13*n*n*veta) + 0.030*smoothstep(0.50, 0.80, n*1.12)*(1.0-banda));
  return c + uTonoA*0.0012;
}
`;
