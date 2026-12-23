// Galaxia: disco espiral con espesor real. El plano (brazos, polvo, regiones rosas) se hornea una vez en dos texturas 2D;
// en cada fotograma se recorre el rayo por el disco integrando la altura de forma exacta, y encima van grano y estrellas sueltas.
// Procedencia: escrita para este proyecto. Espiral logarítmica, onda de densidad, Beer-Lambert y perfil de Plummer son física de manual.
import type { Astro } from '../nucleo/motor';
import { por } from '../nucleo/mate';
import type { Datos, Pincel, Programa } from '../nucleo/pincel';

const LADO = [768, 1024, 1024] as const; // lado de las texturas del plano
const REDUCCION = [0.27, 0.38, 0.41] as const; // tamaño del búfer del disco frente a la pantalla
const SUELTAS = [450, 3000, 4600] as const;
const CUMULOS = 34;

const COMUN = `
const float RM = 12.5, R0 = 1.55, ANCHO = 0.845;                                // semilado del mapa, borde de la primera capa y ancho de capa
const float GIRO = 0.006;                                                      // los brazos son una onda: giran como un sólido y no se enrollan nunca
float capa(float r){ return (r-R0)/ANCHO; }                                     // 0..10 dentro de las capas
float orden(float r){ float a = 0.05+0.047*clamp(capa(r), 0.0, 10.0); return smoothstep(a, a+0.22, uP); }  // se asienta de dentro afuera
float omega(float c){ return 0.055/(1.6+c); }                                   // cada capa gira a su ritmo
vec3 tinte(float c){                                                           // un matiz por capa: marfil, oro, rosa, lila, azul, verde agua
  float k = clamp(c, 0.0, 9.0)/9.0;
  vec3 a = mix(vec3(1.22,0.98,0.66), vec3(1.28,0.80,0.78), smoothstep(0.0,0.30,k));
  a = mix(a, vec3(0.98,0.78,1.32), smoothstep(0.25,0.52,k)); a = mix(a, vec3(0.62,0.92,1.42), smoothstep(0.50,0.76,k));
  return mix(a, vec3(0.50,1.18,1.18), smoothstep(0.78,1.0,k));
}
float foco(float c){ return uFoco < 0.0 ? 0.0 : uFocoK*step(abs(c-uFoco-0.5), 0.5); }
vec2 alMapa(vec2 q){ return q*rot(GIRO*uT)/(2.0*RM)+0.5; }
`;

// --- Horneado: plano ordenado (uCual 0: R jóvenes, G viejas, B polvo, A regiones rosas) y revuelto (uCual 1: R luz, G polvo, B rosa) ---
const FS_MAPA = `${COMUN}
uniform float uCual; out vec4 o;
float grumo(vec2 q, float n, uint sem){                                        // nubes redondas sueltas, una por celda
  vec2 g = q*n; float s = 0.0; ivec2 c = ivec2(floor(g));
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ ivec2 k = c+ivec2(i,j); vec3 h = h3(uint(k.x+512)+uint(k.y+512)*2048u+sem); float m = h3(uint(k.x+512)*31u+uint(k.y+512)*4096u+sem).x;
    vec2 d = g-(vec2(k)+0.5+(h.xy-0.5)*0.9); float R = 0.10+0.26*h.z*h.z; s += step(0.45, m)*m*exp(-dot(d,d)/(R*R)); }
  return s;
}
void main(){
  vec2 q = (gl_FragCoord.xy/uRes*2.0-1.0)*RM; vec3 q3 = vec3(q, 3.7);
  vec4 w = ruido4(q3*0.55); vec2 qt = q + (w.xy-0.5)*0.5 + (ruido4(q3*1.7).xy-0.5)*0.22;
  if(uCual > 0.5){
    vec2 v = q + (w.xy-0.5)*3.4 + (ruido4(q3*1.1+5.0).xy-0.5)*1.3; float r = length(q*vec2(1.0,1.12)+(w.zw-0.5)*4.0);
    float env = smoothstep(12.0, 6.5, r), n = fbm(vec3(v*0.42, 1.0), 6), c = crestas(vec3(v*0.36, 9.0), 6);
    float luz = env*(0.10+1.5*pow(smoothstep(0.30,0.78,n), 1.7))*(0.4+1.1*c)*exp(-r*0.09);
    float pol = env*pow(smoothstep(0.38,0.80,crestas(vec3(v*0.50+4.0, 2.0), 6)), 1.6)*1.3;
    o = sqrt(clamp(vec4(luz, pol, grumo(qt, 1.5, 77u)*smoothstep(0.45,0.7,n)*env, 0.0), 0.0, 1.0)); return;
  }
  float r = length(qt), th = atan(qt.y, qt.x), l = log(max(r, 0.35)), psi = th+2.45*l;
  float n1 = fbm(vec3(cos(psi)*1.5, sin(psi)*1.5, l*2.6), 4)-0.47;
  psi += n1*1.3;
  float f = atan(sin(2.0*psi), cos(2.0*psi))*0.5;                                // distancia angular al brazo más cercano; negativa: borde interior
  float f2 = atan(sin(2.0*psi+2.7), cos(2.0*psi+2.7))*0.5;                       // brazos secundarios, más tenues y rotos
  float hilo = fbm(vec3(cos(psi)*4.5, sin(psi)*4.5, l*3.5+7.0), 5);              // vetas a lo largo del brazo
  float chi = th+1.35*l+n1*1.1, pluma = crestas(vec3(cos(chi)*4.6, sin(chi)*4.6, l*5.0), 5);   // espolones: cruzan el brazo más abiertos que él
  float g = fbm(vec3(qt*1.35, 2.0), 6), g2 = fbm(vec3(q*4.7, 8.0), 5), cr = crestas(vec3(qt*0.95, 6.0), 6), cr2 = crestas(vec3(q*3.1+w.zw*0.6, 4.0), 5);
  float brazo = smoothstep(-0.34,-0.12,f)*exp(-cuad(max(f-0.04,0.0)/mix(0.24,0.36,smoothstep(2.0,8.0,r))));
  float brazo2 = exp(-cuad(f2/0.17))*smoothstep(2.6, 5.0, r)*smoothstep(0.42,0.60,hilo);
  float perfil = smoothstep(0.9, 2.6, r)*smoothstep(11.0, 7.4, r+(g-0.5)*3.0);
  float espol = pow(smoothstep(0.50,0.92,pluma), 1.6)*smoothstep(-0.1,0.15,f)*smoothstep(1.1,0.35,f);
  float jov = perfil*(1.25*brazo+0.50*brazo2+0.55*espol+0.05)*(0.42+1.5*pow(smoothstep(0.24,0.76,g), 1.6))*(0.25+2.2*pow(smoothstep(0.22,0.78,g2),1.8))*(0.35+1.5*pow(smoothstep(0.2,0.75,hilo),1.4))*(0.7+0.6*cr2);
  float cum = grumo(qt, 3.1, 5u)*0.5+grumo(qt, 6.3, 9u)*0.7+grumo(q, 11.0, 19u)*0.7;     // cúmulos abiertos
  jov += perfil*cum*(brazo+0.3*espol)*0.75*smoothstep(0.40,0.58,g);
  float vie = (exp(-r/2.0)*1.1+0.16*exp(-r/6.0))*(0.45+1.1*g2)*(0.60+0.70*brazo)*smoothstep(11.8,8.5,r);
  // polvo: veta principal en el borde interior del brazo, plumas que salen de ella y filamentos finos
  float df = f+0.25+(hilo-0.5)*0.26;
  float veta = (1.25*exp(-cuad(df/0.085))+0.6*exp(-cuad((df-0.17)/0.05))*smoothstep(0.42,0.60,g))*(0.35+1.3*hilo)*(0.45+1.0*cr2);
  float zona = smoothstep(-0.55,-0.26,f)*smoothstep(0.75,0.0,f);
  float plu = pow(smoothstep(0.50,0.90,crestas(vec3(cos(chi)*6.0+3.0, sin(chi)*6.0, l*6.0), 5)), 1.4)*zona, fil = pow(smoothstep(0.50,0.90,cr*0.55+cr2*0.45), 1.5);
  float pol = (veta*1.25+plu*0.95+fil*(0.25+1.0*zona))*smoothstep(0.6,1.7,r)*smoothstep(11.0,7.0,r)*(0.35+1.3*g2);
  float rosa = (grumo(qt+3.0, 1.9, 31u)*0.9+grumo(qt, 4.2, 57u)*1.0+grumo(q, 7.7, 91u))*exp(-cuad((f+0.08)/0.15))*smoothstep(1.9,3.2,r)*smoothstep(10.4,8.0,r)*(0.3+1.6*cr2);
  o = sqrt(clamp(vec4(jov*0.55, vie, pol*0.62, rosa), 0.0, 1.0));
}`;

// --- Disco, bulbo y halo ---
const FS_DISCO = `${COMUN}
uniform sampler2D uPlano, uRevuelto; out vec4 o;
float F(float y, float h){ return sign(y)*h*(1.0-exp(-abs(y)/h)); }             // primitiva de exp(-|y|/h)
float plum(float s, float b2){ float b = sqrt(b2); return s/(2.0*b2*(b2+s*s))+atan(s/b)/(2.0*b2*b); }   // primitiva de 1/(b²+s²)²
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo; o = vec4(0.0);
  vec2 e = cortaEsfera(ro, rd, vec3(0.0), 14.0); if(e.y < 0.0) return; e.x = max(e.x, 0.02);
  ivec2 tr = ivec2(gl_FragCoord.xy)&1; float n = uCalidad == 0 ? 0.25+0.5*float(tr.x^tr.y) : (float((tr.x^tr.y)*2+tr.y)+0.5)/4.0;   // trama de 2x2: el revelado promedia justo 2x2 y desaparece
  float asentado = smoothstep(0.05, 0.60, uP), px = 2.0*uFov/uRes.y;
  // bulbo y halo: integral exacta a lo largo del rayo, partida en trozos para que el polvo tape solo lo que queda detrás
  vec3 es = vec3(1.0, 1.42, 1.0), bo = ro*es, bd = rd*es; float bl = length(bd); bd /= bl; float bs = dot(bo,bd), bq = dot(bo,bo)-bs*bs;
  const float A = 0.92; float b2 = A*A+bq, kb = A*A*A*2.0/PI;
  float grande = exp(-bq*0.10);
  vec3 cb = mix(vec3(1.0,0.50,0.22), vec3(1.0,0.80,0.53), smoothstep(5.0, 0.15, bq))*mix(1.6, 2.1, asentado);
  float tb = plum(e.x*bl+bs, b2); vec3 L = vec3(0.0), T = vec3(1.0);
  // tramo del rayo dentro de la losa que contiene el disco
  float H = mix(2.9, 0.62, smoothstep(0.48, 0.73, uP)), iy = 1.0/(abs(rd.y) < 1e-4 ? 1e-4 : rd.y), ta = (-H-ro.y)*iy, tc = (H-ro.y)*iy;
  float t0 = max(min(ta,tc), e.x), t1 = min(max(ta,tc), e.y);
  // fuera del cilindro de radio 12.4 tampoco hay disco
  float ca = dot(rd.xz,rd.xz), cbz = dot(ro.xz,rd.xz), cd = cbz*cbz-ca*(dot(ro.xz,ro.xz)-153.0);
  if(cd > 0.0){ cd = sqrt(cd); t0 = max(t0, (-cbz-cd)/ca); t1 = min(t1, (-cbz+cd)/ca); } else t1 = t0-1.0;
  if(t1 > t0){
    { float s = plum(t0*bl+bs, b2); L += cb*(s-tb)*kb; tb = s; }
    float D = t1-t0; int N = int(clamp(D*(uCalidad == 2 ? 2.4 : uCalidad == 1 ? 1.8 : 1.3), 5.0, uCalidad == 2 ? 18.0 : uCalidad == 1 ? 15.0 : 9.0));
    float vf = sqrt(rd.y*rd.y+0.035), vp = pow(vf, 0.55), k0 = t0 < 0.5 ? 1.7 : 1.0;   // cerca de la cámara, pasos más cortos
    float a = t0, frente = smoothstep(0.10, 0.30, abs(rd.y)); vec2 pie = ro.xz-rd.xz*ro.y*iy;   // ya asentado y visto de frente, el disco es casi una lámina: se lee donde el rayo la corta
    for(int i=0;i<N;i++){
      float b = t0+D*pow((float(i)+1.0)/float(N), k0), t = mix(a, b, n), dt = b-a; vec3 q = ro+rd*t; float ya = ro.y+rd.y*a, yb = ro.y+rd.y*b; a = b;
      float r = length(q.xz), c = capa(r), od = orden(r), des = 1.0-od, hs = mix(0.62, 0.12, od)*(1.0+0.04*r);
      if(r > 12.0 || min(abs(ya),abs(yb)) > hs*4.0+des*0.65 && ya*yb > 0.0) continue;   // aquí no hay nada que leer
      float lod = log2(max(t*px*(uCalidad == 2 ? 1024.0 : 900.0)/(2.0*RM)/sqrt(vf), 1.0));   // lo que aún es grueso va borroso: si no, el mapa se extruye en columnas
      vec2 p2 = mix(q.xz, pie, 0.85*smoothstep(0.0, 0.6, od)*frente); vec4 w = vec4(0.5);
      if(des > 0.01){ w = ruido4(q*0.42+3.0); p2 += (w.xy-0.5)*5.0*des; }
      vec4 M = vec4(0.0); if(od > 0.02){ M = textureLod(uPlano, alMapa(p2), lod+3.0*des); M *= M; }
      if(des > 0.01){ vec4 Z = textureLod(uRevuelto, alMapa(q.xz+(w.zw-0.5)*vec2(2.0,3.0)*q.y), lod+(uCalidad == 0 ? 2.0 : 1.1)); Z *= Z; M = mix(M, vec4(Z.r*1.35, Z.r*0.40+M.g*0.3, Z.g*0.9, Z.b*0.8), smoothstep(0.0, 0.98, des)); if(M.r+M.g+M.b < 0.004) continue; }
      // huecos entre capas: la materia se aparta y se aprieta un poco en los bordes
      float bor = abs(fract(c+0.5)-0.5)*ANCHO, en = step(-0.5, c)*step(c, 10.5), ff = foco(c);
      float hueco = mix(1.0, smoothstep(0.025, 0.125, bor)*(1.0+0.30*exp(-cuad((bor-0.17)/0.07))), en*od*0.75);
      M *= hueco*smoothstep(H, H*0.55, abs(ro.y+rd.y*t));
      float hj = hs*mix(1.0,0.55,od), hp = mix(0.42, 0.055, od);
      float yo = (w.z-0.5)*1.3*des, dy = yb-ya, inv = abs(dy) < 1e-3 ? 0.0 : dt/dy, ym = 0.5*(ya+yb)-yo;
      vec3 z = inv == 0.0 ? exp(-abs(vec3(ym))/vec3(hs,hj,hp))*dt : vec3(F(yb-yo,hs)-F(ya-yo,hs), F(yb-yo,hj)-F(ya-yo,hj), F(yb-yo,hp)-F(ya-yo,hp))*inv;
      z = abs(z)/(2.0*vec3(hs,hj,hp));
      if(t < 8.0 && uCalidad > 0 && M.r+M.b > 0.01){ vec4 d = ruido4(q*vec3(2.6,4.5,2.6)), d2 = t < 4.0 && uCalidad == 2 ? ruido4(q*vec3(6.5,9.0,6.5)+d.xyz) : d; float k = smoothstep(8.0, 3.0, t), m = mix(d.x, d2.x, 0.35*smoothstep(4.0, 2.5, t)); M.b *= mix(1.0, 0.25+3.0*m*m, k); M.r *= mix(1.0, 0.4+2.4*m*m, k); }
      z *= smoothstep(0.0, 1.4, t);
      vec3 ti = mix(vec3(1.0), tinte(floor(c)), od*en*0.85);
      float luz = mix(1.0, 1.0-0.62*uFocoK, uFoco < 0.0 ? 0.0 : 1.0)*(1.0-ff)+ff*2.7;
      vec3 em = (vec3(0.30,0.52,1.0)*M.r*2.7*z.y + vec3(1.0,0.73,0.47)*M.g*1.15*z.x)*ti + vec3(1.0,0.17,0.36)*M.a*1.0*z.y;
      em *= vf*luz;
      vec3 tau = M.b*z.z*vec3(2.3,3.6,5.4)*vp*1.75;
      if(bq < 16.0){ float s = plum(b*bl+bs, b2); em += cb*(s-tb)*kb; tb = s; }
      vec3 tr = exp(-tau); L += T*em*(1.0-tr)/max(tau, vec3(1e-4)) * step(vec3(1e-4), tau) + T*em*(1.0-step(vec3(1e-4), tau)); T *= tr;
    }
  }
  L += T*cb*(plum(e.y*bl+bs, b2)-tb)*kb;
  L += T*vec3(0.42,0.40,0.62)*0.020*grande*asentado;
  o = vec4(L, 1.0-dot(T, vec3(0.3333)));
}`;

// --- Revelado del disco: amplía el búfer y le pone grano de estrellas (celdas sobre el plano, al tamaño justo del píxel) y el borde de la capa señalada ---
const FS_GRANO = `${COMUN}
uniform sampler2D uTex, uPlano; out vec4 o;
float estrellas(vec2 q, mat2 aPx, float s, uint sem){
  vec2 g = q/s; ivec2 c = ivec2(floor(g)); uint a = pcg(uint(c.x+32768)+uint(c.y+32768)*65536u+sem); vec3 h = vec3(a&1023u, (a>>10)&1023u, a>>22)/1023.0; vec2 d = aPx*((fract(g)-0.25-0.5*h.xy)*s);
  float m = h.z*h.z; m *= m; return (0.10+2.6*m*m)*exp(-dot(d,d)*0.95);
}
void main(){
  vec2 sp = gl_FragCoord.xy/uRes, h = 0.5/vec2(textureSize(uTex,0));      // cuatro lecturas a medio texel = media exacta de 2x2: borra la trama del trazado
  vec4 v; if(uCalidad == 0) v = 0.5*(texture(uTex, sp+vec2(h.x,0.0))+texture(uTex, sp-vec2(h.x,0.0))); else v = 0.25*(texture(uTex, sp+h)+texture(uTex, sp-h)+texture(uTex, sp+vec2(h.x,-h.y))+texture(uTex, sp+vec2(-h.x,h.y)));
  vec3 rd = rayo(gl_FragCoord.xy); float t = -uOjo.y/rd.y; vec2 q = uOjo.xz+rd.xz*t, dx = dFdx(q), dy = dFdy(q); float r = length(q);
  vec2 dr = vec2(dFdx(r), dFdy(r));                                             // las derivadas, antes de cualquier salida
  o = v; if(max(v.r, max(v.g, v.b)) < 0.004) return;
  float area = abs(dx.x*dy.y-dx.y*dy.x), asp = area/max(max(dot(dx,dx),dot(dy,dy)), 1e-9);  // asp: cuánto se ve de frente el plano
  vec3 col = v.rgb;
  if(t > 0.0 && r < 11.5 && asp > 0.05){
    float c = floor(capa(r)); mat2 g = rot(-omega(max(c,-1.0))*uT), J = mat2(dx,dy); vec2 qg = g*q; mat2 aPx = inverse(J)*transpose(g);
    float L = log2(sqrt(area)*6.0), L0 = floor(L), k = L-L0; if(uCalidad == 0) k = smoothstep(0.35, 0.65, k);   // nivel bajo: casi siempre basta una celda
    int n0 = int(L0)+64; float e = 1.35*((k < 1.0 ? estrellas(qg, aPx, exp2(L0), uint(n0))*sqrt(1.0-k) : 0.0)+(k > 0.0 ? estrellas(qg, aPx, exp2(L0+1.0), uint(n0+1))*sqrt(k) : 0.0)+0.02);   // dos tamaños de celda que se relevan al acercarse
    float w = smoothstep(0.05, 0.30, asp)*smoothstep(11.5, 9.5, r);
    // detalle a resolución completa: lo que el búfer reducido no puede llevar se recupera del mapa
    float cc = capa(r), od = orden(r)*smoothstep(0.08, 0.35, asp), lod = log2(sqrt(area)*float(textureSize(uPlano,0).x)/(2.0*RM))-0.3; vec2 u = alMapa(q);
    if(od > 0.01){
    vec4 fi = textureLod(uPlano, u, lod), gr = textureLod(uPlano, u, max(lod,0.0)+2.4); fi *= fi; gr *= gr;
    float del = clamp((fi.r+0.4*fi.g+0.03)/(gr.r+0.4*gr.g+0.03), 0.3, 2.6);
    col *= mix(vec3(1.0), del*exp(-(fi.b-gr.b)*vec3(2.6,3.9,5.6)), od*smoothstep(0.7,2.2,r));
    col += vec3(1.0,0.20,0.40)*max(fi.a-gr.a,0.0)*0.6*od*(uFocoK > 0.0 && foco(capa(r)) < 0.5 ? 0.5 : 1.0);
    float bor = abs(fract(cc+0.5)-0.5)*ANCHO, fr = length(dr); bor += (fi.b-0.12)*0.05; col *= 1.0-0.62*od*(1.0-smoothstep(0.030-fr*0.5, 0.065+fr*0.7, bor))*step(-0.5,cc)*step(cc,10.5);
    }
    col *= mix(1.0, 1.32-0.62*fract(cc), od*step(0.0,cc)*step(cc,10.0));                // cada capa cae de dentro afuera: se lee como un escalón
    e *= smoothstep(0.0, 0.06, abs(fract(cc+0.5)-0.5)*ANCHO);                      // el grano gira por capas: se apaga en la junta
    col *= mix(1.0, 0.72+2.5*e, w);
  }
  if(uFocoK > 0.0 && uFoco >= 0.0 && t > 0.0){
    float a = R0+uFoco*ANCHO, b = a+ANCHO, fr = max(length(dr), 1e-5), ga = 0.05;
    float l = exp(-cuad((r-a-ga)/fr/0.95))+exp(-cuad((r-b+ga)/fr/0.95));
    col += vec3(1.0,0.56,0.15)*uFocoK*(1.7*l*(1.0-0.7*v.a)+0.09*step(a,r)*step(r,b))*smoothstep(0.02,0.10,asp);
  }
  float calma = uRes.x < uRes.y ? mix(0.25, 1.0, smoothstep(0.18, 0.50, sp.y)) : mix(1.0, 0.5, smoothstep(0.58, 0.90, sp.x));
  o = vec4(col*calma, v.a);
}`;

// --- Estrellas sueltas: dan profundidad cuando el disco está cerca. Giran a su ritmo y se encienden al cruzar un brazo ---
const VS_ESTRELLA = `${COMUN}
uniform sampler2D uPlano, uRevuelto; uniform float uCuantas; out vec2 vQ; flat out vec3 vCol;
void main(){
  uint id = uint(gl_InstanceID)*5u+901u; vec3 h = h3(id), g = h3(id+1u), j = h3(id+2u);
  float c = 10.4*pow(h.x, 0.72); float ci = floor(c), fr = fract(c); fr = j.z < 0.4 ? (j.z < 0.2 ? 0.0 : 1.0)+(fr-0.5)*0.08 : fr; c = ci+0.13+0.74*fr;   // parte de las estrellas se alinea en los bordes
  float r = R0+c*ANCHO, od = orden(r), des = 1.0-od;
  float th = h.y*TAU+omega(ci)*uT+(j.x-0.5)*2.6*des*des, y = (h.z < 0.5 ? -1.0 : 1.0)*-log(max(g.z, 0.01))*mix(0.55, 0.075, od);
  vec3 p = vec3(cos(th)*r, y, sin(th)*r) + enEsfera(id+3u)*vec3(3.4,1.5,3.4)*sqrt(j.y)*des;
  vec4 M = textureLod(uPlano, alMapa(p.xz), 2.0); M *= M; vec4 Z = textureLod(uRevuelto, alMapa(p.xz), 2.0); Z *= Z;
  float br = mix(Z.r*0.8+0.12, M.r*1.5+0.10, od), pol = M.b*od*step(y*uOjo.y, 0.0);
  float m = g.x*g.x; m *= m; float ff = foco(c), otras = uFoco < 0.0 ? 1.0 : 1.0-0.65*uFocoK;
  vec4 k = proyectar(p); float u = pxPorUnidad(p), R = max((0.010+0.020*m)*u, 0.8), RR = min(R, 5.0); vec2 e = esquina();
  gl_Position = k.z > 0.0 ? vec4(k.xy+e*RR*2.2*2.0/uRes*k.w, 0.0, k.w) : vec4(2.0,2.0,2.0,1.0);
  vQ = e*2.2;
  float cerca = clamp(7.0/k.w, 0.0, 1.0);
  vec3 col = mix(cuerpoNegro(g.y < 0.25 ? 3600.0 : 6500.0+9000.0*g.y), vec3(1.0), 0.15)*mix(vec3(1.0), tinte(ci), 0.6*od);
  vCol = col*(0.05+2.6*m)*br*(0.10+1.45*cerca)*exp(-pol*3.0)*smoothstep(0.25, 1.6, k.w)*mix(otras, 2.0, ff)*(R/RR)*smoothstep(1.0, 0.85, float(gl_InstanceID)/uCuantas);
  vec2 sp = k.xy/k.w*0.5+0.5; vCol *= uRes.x < uRes.y ? mix(0.25, 1.0, smoothstep(0.18, 0.50, sp.y)) : mix(1.0, 0.5, smoothstep(0.58, 0.90, sp.x));
}`;
const FS_ESTRELLA = `in vec2 vQ; flat in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol*exp(-dot(vQ,vQ)*1.1), 0.0); }`;

// --- Cúmulos globulares del halo: bolas de estrellas viejas ---
const VS_CUMULO = `${COMUN}
out vec2 vQ; flat out vec3 vCol; flat out float vPx; flat out uint vId;
void main(){
  uint id = uint(gl_InstanceID)*7u+5003u; vec3 h = h3(id); vec3 p = enEsfera(id+1u)*(2.6+9.6*pow(h.x, 1.3)); p.y *= 0.85; p = girarEje(p, normalize(enEsfera(id+2u)+vec3(0.0,1.5,0.0)), 0.004*uT);
  vec4 k = proyectar(p); float R = max((0.10+0.12*h.y)*pxPorUnidad(p), 2.2); vec2 e = esquina();
  gl_Position = k.z > 0.0 ? vec4(k.xy+e*R*2.0/uRes*k.w, 0.0, k.w) : vec4(2.0,2.0,2.0,1.0);
  vQ = e; vPx = R; vId = id; float tapa = p.y*uOjo.y < 0.0 && length(p.xz) < 9.0 ? 0.3 : 1.0;
  vCol = mix(vec3(1.0,0.66,0.36), vec3(1.0,0.84,0.64), h.z)*(0.35+0.5*h.z)*tapa*smoothstep(1.0, 4.0, k.w)*(1.0-0.5*uFocoK);
  vec2 sp = k.xy/k.w*0.5+0.5; vCol *= uRes.x < uRes.y ? mix(0.25, 1.0, smoothstep(0.18, 0.50, sp.y)) : 1.0;
}`;
const FS_CUMULO = `in vec2 vQ; flat in vec3 vCol; flat in float vPx; flat in uint vId; out vec4 o;
void main(){
  float r = length(vQ); if(r > 1.0) discard; float f = cuad(1.0-r)/(1.0+22.0*r*r), g = 1.0;
  if(vPx > 6.0){ vec2 q = vQ*vPx/2.3; ivec2 c = ivec2(floor(q)); vec3 h = h3(uint(c.x+512)+uint(c.y+512)*1024u+vId); vec2 d = fract(q)-0.3-0.4*h.xy; g = mix(1.0, 0.45+4.0*h.z*h.z*h.z*exp(-dot(d,d)*7.0), smoothstep(6.0, 14.0, vPx)); }
  o = vec4(vCol*f*g, 0.0);
}`;

interface Taller { mapa: Programa; disco: Programa; grano: Programa; estrella: Programa; cumulo: Programa; planos: WebGLTexture[]; lado: number; franja: number; mini: { fbo: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number } | null }
const talleres = new WeakMap<Pincel, Taller>();

function textura(gl: WebGL2RenderingContext, w: number, h: number, formato: number, niveles: number) {
  const tex = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, niveles, formato, w, h);
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, niveles > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, q, v);
  return tex;
}
/** Dibuja en un búfer propio y deja el del motor como estaba. */
function en(k: Pincel, fbo: WebGLFramebuffer, w: number, h: number, pintar: () => void) {
  const gl = k.gl, previo = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.viewport(0, 0, w, h);
  pintar();
  gl.bindFramebuffer(gl.FRAMEBUFFER, previo);
  gl.viewport(0, 0, k.ancho, k.alto);
}
const FRANJAS = 16;
/** Hornea una franja de los dos planos. Devuelve true cuando están enteros. */
function hornear(k: Pincel, h: Taller, calidad: 0 | 1 | 2): boolean {
  if (h.franja >= 2 * FRANJAS) return true;
  if (!k.usar(h.mapa)) return false;
  const gl = k.gl, n = (h.lado ||= LADO[calidad]), uCual = Math.floor(h.franja / FRANJAS), f = h.franja % FRANJAS;
  const tex = (h.planos[uCual] ??= textura(gl, n, n, gl.RGBA8, 7)), fbo = gl.createFramebuffer()!;
  en(k, fbo, n, n, () => {
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, (f * n) / FRANJAS, n, n / FRANJAS);
    k.pantalla(h.mapa, { uCual, uRes: [n, n] });
    gl.disable(gl.SCISSOR_TEST);
  });
  gl.deleteFramebuffer(fbo);
  if (f === FRANJAS - 1) {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  return ++h.franja >= 2 * FRANJAS;
}
function disco(k: Pincel, h: Taller, datos: Datos, calidad: 0 | 1 | 2): WebGLTexture {
  const gl = k.gl, w = Math.ceil(k.ancho * REDUCCION[calidad]), alto = Math.ceil(k.alto * REDUCCION[calidad]);
  if (!h.mini || h.mini.w !== w || h.mini.h !== alto) {
    if (h.mini) { gl.deleteTexture(h.mini.tex); gl.deleteFramebuffer(h.mini.fbo); }
    const hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    const mini = (h.mini = { fbo: gl.createFramebuffer()!, tex: textura(gl, w, alto, hdr ? gl.RGBA16F : gl.RGBA8, 1), w, h: alto });
    en(k, mini.fbo, w, alto, () => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mini.tex, 0));
  }
  en(k, h.mini.fbo, w, alto, () => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    k.pantalla(h.disco, { ...datos, uRes: [w, alto] });
  });
  return h.mini.tex;
}

export const astro: Astro = {
  id: 'galaxia',
  radio: 14,
  tono: [[0.24, 0.34, 0.72], [0.46, 0.34, 0.60]],
  tomas: [
    { p: 0, ojo: [-6.4, 0.75, 9.7], mira: [0, 0.1, 0], fov: 0.55, giro: -0.16, desvio: [-0.3, 0], desvioV: [0, 0.4] },
    { p: 0.35, ojo: [-2.8, 2.3, 11.4], mira: [0, 0, 0], fov: 0.55, giro: -0.12, desvio: [-0.36, 0], desvioV: [0, 0.4] },
    { p: 0.7, ojo: [1.8, 6.0, 13.0], mira: [0, -0.2, 0], fov: 0.56, giro: -0.08, desvio: [-0.4, 0], desvioV: [0, 0.4] },
    { p: 1, ojo: [5.0, 12.4, 12.6], mira: [0, -1.2, 0], fov: 0.6, giro: -0.05, desvio: [-0.42, 0], desvioV: [0, 0.4] },
  ],
  preparar(k) {
    talleres.set(k, {
      mapa: k.programa('galaxia-mapa', null, FS_MAPA), disco: k.programa('galaxia-disco', null, FS_DISCO), grano: k.programa('galaxia-grano', null, FS_GRANO),
      estrella: k.programa('galaxia-estrella', VS_ESTRELLA, FS_ESTRELLA), cumulo: k.programa('galaxia-cumulo', VS_CUMULO, FS_CUMULO), planos: [], lado: 0, franja: 0, mini: null,
    });
  },
  adelantar: (k, calidad) => hornear(k, talleres.get(k)!, calidad),
  dibujar(k, m) {
    const h = talleres.get(k)!;
    if (h.franja < 2 * FRANJAS) return;
    // En vertical no cabe a lo ancho: según se asienta, se encoge (alejar el ojo del centro es lo mismo que encoger la galaxia).
    const a = Math.min(1, Math.max(0, (m.p - 0.2) / 0.8)), lejos = m.vertical ? 1 + 0.5 * a * a * (3 - 2 * a) : 1;
    const datos: Datos = { uPlano: h.planos[0]!, uRevuelto: h.planos[1]!, uOjo: por(k.vista.ojo, lejos) };
    const tex = disco(k, h, datos, m.calidad);
    k.sellos(h.cumulo, datos, CUMULOS, 'libre');
    k.cuerpo(h.grano, { ...datos, uTex: tex }, 14 / lejos, [0, 0, 0], 'libre');
    // De lejos las sueltas no se distinguen (ya está el grano): se dibujan menos, y las que salen se apagan poco a poco.
    const n = SUELTAS[m.calidad] * Math.min(1, 9 / m.dist);
    k.sellos(h.estrella, { ...datos, uCuantas: n }, n, 'libre');
  },
};
