// Binaria: una gigante naranja, deformada en gota, cede materia a su compañera blanca azulada. Alrededor, la órbita común
// con nueve nodos (uno por servicio) y un tren de pulsos: sistemas conectados que trabajan solos.
// Todo está en el sistema que gira con la pareja: las estrellas no se mueven, se mueven la materia, la luz y la cámara.
// Técnicas propias sobre ideas de dominio público: lóbulo de Roche aproximado, trazado por esferas, tubo en coordenadas curvas.
import type { Astro } from '../nucleo/motor';
import { por, type V3 } from '../nucleo/mate';
import type { Programa } from '../nucleo/pincel';

const COMUN = `
const vec3 CG = vec3(-3.6,0.0,0.0), CC = vec3(5.6,0.0,0.0);
const float RG = 2.85, RC = 0.66, RD = 2.25, RO = 9.0;
const vec3 LILA = vec3(0.40,0.39,1.0);
// Radio de la gigante según la dirección: esfera con una punta (cúspide de Roche) hacia la compañera, eje +x.
float rGota(vec3 d){ return RG*(1.0 + 0.56*exp(-sqrt(max(2.0-2.0*d.x, 0.0)+0.002)/0.40)); }
// Regiones activas: de ellas salen los arcos y en ellas se concentran manchas y playas brillantes.
const int NR = 8;
const vec3 REG[NR] = vec3[NR](vec3(-0.35,0.90,0.26), vec3(-0.93,0.22,0.28), vec3(-0.25,-0.90,0.35), vec3(0.22,0.42,0.88),
  vec3(0.52,0.80,-0.30), vec3(-0.55,-0.25,0.80), vec3(0.62,-0.30,0.72), vec3(0.60,0.35,-0.72));
// Ruido que hierve sin desplazarse: dos canales independientes que se turnan.
float vivo(vec3 x, float a){ vec4 v = ruido4(x)-0.5; a += v.w*5.0; return clamp(0.5 + v.x*cos(a) + v.y*sin(a), 0.0, 1.0); }
// Camino de la materia: de la punta de la gota (s=0) al borde del disco (s=1) y luego en espiral hacia dentro (s>1).
const float FI0 = 2.27;
vec3 camino(float s){
  if(s > 1.0){ float k = s-1.0, r = RD*0.93*exp(-0.50*k), f = FI0 - 2.6*k; return CC + vec3(r*cos(f), 0.0, r*sin(f)); }
  vec3 d = CC + RD*0.93*vec3(cos(FI0), 0.0, sin(FI0));
  vec3 a = vec3(CG.x+RG*1.38,0.0,0.0), b = vec3(1.7,0.10,-0.12), c = d - vec3(1.35,-0.06,0.72);
  float q = 1.0-s; return a*q*q*q + 3.0*b*q*q*s + 3.0*c*q*s*s + d*s*s*s;
}
`;

// --- Gigante: superficie, borde y corona en una sola pasada ---
const FS_GIGANTE = `${COMUN}
out vec4 o;
vec3 rampa(float x){                                              // de mancha a plasma: brasa, naranja, oro, casi blanco
  vec3 c = mix(vec3(0.045,0.004,0.001), vec3(0.42,0.060,0.006), smoothstep(0.0, 0.32, x));
  c = mix(c, vec3(1.00,0.235,0.022), smoothstep(0.25, 0.62, x));
  c = mix(c, vec3(1.75,0.74,0.16), smoothstep(0.60, 1.00, x));
  return mix(c, vec3(3.0,2.2,1.15), smoothstep(1.00, 1.60, x));
}
vec3 superficie(vec3 P, vec3 d, float mu, float px){
  float act = 0.0; for(int i=0;i<NR;i++){ vec3 e = d-normalize(REG[i]); act += exp(-dot(e,e)*16.0); }
  vec3 w = torcer(P*1.9+3.0, 0.42)*1.7; if(uCalidad > 0) w = torcer(w, 0.30);
  float grande = vivo(w*0.9, uT*0.05); if(uCalidad > 0) grande = grande*0.6 + vivo(w*2.1+7.0, uT*0.08)*0.4;
  float f1 = 1.0-abs(vivo(w*2.6+1.0, uT*0.10)*2.0-1.0), f2 = 1.0-abs(vivo(w.zxy*6.1, uT*0.16)*2.0-1.0);
  float red = pow(f1, 5.0)*0.55 + pow(f2, 4.0)*0.45;
  grande = smoothstep(0.22, 0.80, grande);
  float x = 0.24 + 0.30*grande + 0.62*red*(0.25+grande);
  float det = clamp(px*0.028, 0.0, 1.0);                          // el detalle fino entra al acercarse
  if(uCalidad > 0){
    float g1 = abs(vivo(P*17.0+w*0.8, uT*0.35)-0.5), g2 = abs(vivo(P.yzx*37.0+w, uT*0.55)-0.5);
    x += (smoothstep(0.0, 0.20, g1)-0.62)*0.15*det + (smoothstep(0.0, 0.20, g2)-0.62)*0.17*det*det;
  }
  float m = vivo(P*5.2+20.0, uT*0.03);
  x += act*(0.10 + 1.15*red);                                     // playa brillante
  x *= 1.0 - 0.80*smoothstep(0.56, 0.70, m)*smoothstep(0.25, 0.75, act);   // manchas
  float hilo = 1.0-abs(ruido(w*1.15+13.0)*2.0-1.0);
  x *= 1.0 - 0.55*smoothstep(0.90, 0.985, hilo)*smoothstep(0.40, 0.60, ruido(P*2.0+5.0)); // filamentos oscuros
  float punta = smoothstep(0.80, 1.0, d.x);
  x += 0.22*punta*(0.3+red) + 0.10*smoothstep(0.2, 1.0, d.x);      // la compañera la calienta por ese lado
  x *= mix(0.34, 1.0, pow(mu, 0.60));                             // oscurecimiento del borde
  return rampa(x) + vec3(1.25,0.30,0.045)*pow(1.0-mu, 4.0)*(0.35+0.9*red+act);
}
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo-CG;
  float zc = 1.0/max(dot(rd, uBase[2]), 0.05);
  vec2 b = cortaEsfera(ro, rd, vec3(0.0), RG*1.58);
  float t = max(b.x, 0.0), cerca = 1e3, tc = t; bool toca = false;
  if(b.y > 0.0) for(int i=0;i<40;i++){
    vec3 p = ro+rd*t; float l = length(p), f = l-rGota(p/l);
    if(f < cerca){ cerca = f; tc = t; }
    if(f < 0.002){ toca = true; break; }
    t += f*0.72; if(t > b.y) break;
  }
  float px = uRes.y/(2.0*uFov*max(tc/zc, 0.05));                  // px por unidad en el punto
  float cob = toca ? 1.0 : clamp(1.0-cerca*px*0.7, 0.0, 1.0);
  // Corona: con el punto del rayo más próximo al centro. Rayos radiales, más densos sobre las regiones activas.
  float s = max(-dot(ro, rd), 0.0); vec3 q = ro+rd*s; float lq = length(q); vec3 dq = q/lq;
  float h = max(lq-rGota(dq), 0.0)/RG;
  vec3 col = vec3(0.0);
  float borde = 1.0-smoothstep(1.55, 1.95, lq/RG);
  if(borde > 0.0 && cob < 1.0){
    float r1 = vivo(dq*4.5+vec3(0.0,h*0.7,0.0), uT*0.06), r2 = ruido(dq*13.0+vec3(h*1.1-uT*0.02)), act = 0.0;
    for(int i=0;i<NR;i++){ vec3 e = dq-normalize(REG[i]); act += exp(-dot(e,e)*9.0); }
    float plumas = mix(0.25, 1.0, smoothstep(0.30, 0.75, r1*0.65+r2*0.35)) + 0.8*act*smoothstep(0.3,0.7,r2);
    col = vec3(0.62,0.17,0.035)*plumas*(0.55*exp(-h*7.5)+0.13*exp(-h*2.6))*borde;
    float esp = uCalidad > 0 ? ruido(dq*46.0+vec3(0.0,uT*0.12,0.0)) : 0.5;    // espículas a ras del borde
    col += vec3(1.5,0.36,0.06)*exp(-h*(38.0+60.0*esp))*0.75;
  }
  if(cob > 0.0){
    vec3 p = ro+rd*tc; vec3 d = normalize(p); vec2 e = vec2(0.012,0.0);
    #define F(v) (length(v)-rGota(normalize(v)))
    vec3 n = normalize(vec3(F(p+e.xyy)-F(p-e.xyy), F(p+e.yxy)-F(p-e.yxy), F(p+e.yyx)-F(p-e.yyx)));
    col = mix(col, superficie(p/RG, d, clamp(dot(n,-rd), 0.0, 1.0), px), cob);
  }
  gl_FragDepth = cob > 0.5 ? profundidad(CG+ro+rd*tc) : 1.0;
  o = vec4(col*(1.0-0.22*uFocoK*step(-0.5,uFoco)), cob);
}`;

// --- Arcos magnéticos: haces de hebras con los pies en una región activa ---
const VS_ARCOS = `${COMUN}
uniform float uTramos; out vec2 vQ; out float vBr, vId; out vec3 vCol;
vec3 arco(vec3 c, vec3 e, vec3 f, float sep, float des, float alto, float a){
  vec3 d = normalize(c + e*cos(a)*sep + f*des*(0.35+0.65*sin(a))); float h = sin(a)*alto;
  return CG + d*(rGota(d)-0.015+h);
}
void main(){
  uint id = uint(gl_InstanceID); int r = int(id)%NR; vec3 h = h3(id*13u+5u), g = h3(id*17u+91u);
  vec3 c = normalize(REG[r]), e = normalize(cross(c, vec3(0.3*sin(float(r)*2.1),0.6,0.8*cos(float(r)*1.7)))), f = cross(c,e);
  float gran = r==0||r==1||r==7 ? 1.0 : r==2||r==4 ? 0.75 : 0.45;  // unas pocas protuberancias grandes y muchas pequeñas
  float gi = (g.z-0.5)*(gran > 0.9 ? 0.35 : 1.1); vec3 e0 = e; e = e*cos(gi)+f*sin(gi); f = cross(c,e);
  float esc = mix(0.25, 1.0, h.x);
  float sep = (0.06+0.24*esc)*gran*mix(0.9,1.1,h.y), alto = (0.05+1.20*esc*esc*esc)*gran*mix(0.75,1.15,g.y), des = (h.z-0.5)*0.30*gran;
  alto *= 1.0+0.03*sin(uT*0.35+g.x*TAU);
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0, a = u*PI;
  vec3 p = arco(c,e,f,sep,des,alto,a), q = arco(c,e,f,sep,des,alto,min(a+0.03,PI)), q0 = arco(c,e,f,sep,des,alto,max(a-0.03,0.0));
  vec3 tg = q-q0, v = uOjo-p, s = normalize(cross(tg, v)+1e-6);
  float px = 1.0/pxPorUnidad(p), w0 = mix(0.012,0.034,g.x*g.x)*(1.0+0.7*sin(a)), w = max(w0, px*1.1);
  vQ = vec2(u, lado); vId = g.z*40.0; vBr = (w0/w)*mix(0.25,1.0,g.y)*mix(1.0,0.75,esc)*(0.75+0.5*gran);
  vCol = mix(vec3(1.5,0.34,0.05), vec3(1.9,1.05,0.42), h.y*h.y);
  gl_Position = proyectar(p+s*lado*w);
}`;
const FS_ARCOS = `in vec2 vQ; in float vBr, vId; in vec3 vCol; out vec4 o;
void main(){
  float n = ruido(vec3(vQ.x*9.0-uT*0.22, vId, vId*0.37)), m = ruido(vec3(vQ.x*26.0-uT*0.5, vId*1.7, 3.0));
  float pies = mix(1.0, 1.9, pow(abs(vQ.x*2.0-1.0), 5.0));
  float b = (0.10+1.5*smoothstep(0.32,0.85,n*0.7+m*0.3))*exp(-vQ.y*vQ.y*3.0)*(1.0-vQ.y*vQ.y);
  o = vec4(vCol*b*vBr*pies*0.62*(1.0-0.22*uFocoK*step(-0.5,uFoco)), 0.0);
}`;

// --- Compañera: pequeña, muy caliente, con la granulación aún legible ---
const FS_BLANCA = `${COMUN} out vec4 o;
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo-CC; float s = -dot(ro,rd); vec3 q = ro+rd*s; float l = length(q);
  float px = pxPorUnidad(CC), cob = clamp((RC-l)*px*0.8+0.5, 0.0, 1.0);
  if(cob <= 0.0 || s < 0.0) discard;
  vec3 p = q - rd*sqrt(max(RC*RC-l*l, 0.0)), n = p/length(p); float mu = clamp(dot(n,-rd), 0.0, 1.0);
  vec3 w = torcer(n*3.0+2.0, 0.4);
  float a = vivo(w*1.6, uT*0.12), f = 1.0-abs(vivo(w*4.3, uT*0.2)*2.0-1.0), det = clamp(px*0.012,0.0,1.0);
  float g = abs(vivo(n*13.0+w, uT*0.4)-0.5), g2 = abs(vivo(n.zxy*27.0+w, uT*0.6)-0.5);
  float x = 0.50+0.42*(a-0.5)+0.30*pow(f,7.0)+(0.30*(smoothstep(0.0,0.20,g)-0.65)+0.22*(smoothstep(0.0,0.20,g2)-0.65))*det;
  x -= 0.30*smoothstep(0.62,0.95,vivo(w*1.9+31.0, uT*0.05));
  x = max(x,0.0)*mix(0.35,1.22,pow(mu,0.7));
  vec3 c = mix(vec3(0.05,0.13,0.62), vec3(0.45,0.72,1.75), smoothstep(0.10,0.55,x)); c = mix(c, vec3(1.9,2.2,2.9), smoothstep(0.45,1.15,x));
  c += vec3(0.30,0.55,1.9)*pow(1.0-mu,3.5);
  gl_FragDepth = profundidad(CC+p+(cob < 0.99 ? rd*RD*2.0 : vec3(0.0))); o = vec4(c, 1.0)*cob;  // el borde suavizado no recorta el disco
}`;

// --- Disco de acreción (losa delgada trazada por pasos) y corona de la compañera ---
const FS_DISCO = `${COMUN} out vec4 o;
const float RINT = 0.92;
float trama(vec3 p, float r, float tau){                          // filamentos que la rotación diferencial estira
  float a = 3.4*log(r) + tau*0.95/(r*sqrt(r)); vec2 q = rot(a)*p.xz;
  float n = ruido(vec3(q*3.1, p.y*5.0+tau*0.01))*0.42 + ruido(vec3(q.yx*8.1+9.0, p.y*9.0))*0.36;
  return n + (uCalidad > 0 ? ruido(vec3(q*19.0+3.0, p.y*9.0)) : 0.5)*0.22;
}
void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo-CC; float s = max(-dot(ro,rd),0.0); vec3 q = ro+rd*s; float lq = length(q);
  vec3 col = vec3(0.0); float tr = 1.0; vec2 cs = cortaEsfera(ro, rd, vec3(0.0), RC);
  float H = 0.14, ty = abs(rd.y) < 1e-3 ? 1e-3*(rd.y<0.0?-1.0:1.0) : rd.y;
  float t0 = (-H-ro.y)/ty, t1 = (H-ro.y)/ty; if(t0>t1){ float z=t0; t0=t1; t1=z; }
  vec2 ce = cortaEsfera(ro, rd, vec3(0.0), RD*1.12); t0 = max(max(t0,ce.x),0.0); t1 = min(t1,ce.y); if(cs.x>0.0) t1 = min(t1,cs.x);
  float zd = s;
  if(ce.y > 0.0 && t1 > t0){
    zd = 0.5*(t0+t1);
    int N = uCalidad==0 ? 4 : uCalidad==1 ? 8 : 12; float dt = (t1-t0)/float(N);
    float j = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))));
    float T = 9.0, f1 = fract(uT/T), f2 = fract(uT/T+0.5), k = abs(f1*2.0-1.0);   // dos fases que se relevan: nunca se enrolla de más
    vec3 pi = RD*0.93*vec3(cos(FI0),0.0,sin(FI0));
    for(int i=0;i<N;i++){
      vec3 p = ro+rd*(t0+(float(i)+0.5+(j-0.5)*0.5)*dt); float r = length(p.xz); if(r<RINT*0.8||r>RD*1.1) continue;
      float x = (r-RINT)/(RD-RINT), fi = atan(p.z,p.x);
      float g = mix(trama(p,r,f1*T+3.0), trama(p,r,f2*T+3.0), k);
      float brazo = 0.5+0.5*cos(2.0*(fi-FI0)+5.2*log(r/RD)); brazo *= brazo;      // choque de marea: dos brazos fijos
      float al = p.y/(0.035+0.055*r), den = exp(-al*al*1.6)*smoothstep(-0.12,0.10,x)*(1.0-smoothstep(0.72,1.12,x+0.35*(g-0.5)));
      den *= 0.05 + 2.6*pow(smoothstep(0.34,0.76,g),1.7)*(0.30+1.1*brazo) + 0.18*brazo;
      vec3 c = mix(vec3(0.55,0.88,1.9), vec3(1.35,0.74,0.27), smoothstep(0.02,0.30,x)); c = mix(c, vec3(1.15,0.26,0.035), smoothstep(0.28,0.80,x));
      c *= mix(1.5, 0.95, smoothstep(0.0,0.6,x))*(0.16+1.25*smoothstep(0.34,0.72,g));
      float da = mod(FI0-fi+0.5, TAU)-0.5;                        // punto caliente y su estela, corriente abajo
      float cal = exp(-dot(p-pi,p-pi)*9.0)*1.6 + exp(-cuad((r-RD*0.90*exp(-0.19*da))*5.0))*smoothstep(-0.1,0.1,da)*exp(-da*1.1)*0.9;
      c += vec3(2.4,1.15,0.42)*cal*smoothstep(0.25,0.75,g)*1.2; den += cal*exp(-al*al)*(0.15+0.9*g);
      float a = 1.0-exp(-den*dt*3.6); col += tr*a*c; tr *= 1.0-a;
    }
  }
  if(cs.x < 0.0){                                                 // corona azulada, con penachos
    float h = max(lq-RC,0.0)/RC; vec3 d = q/lq;
    float r1 = vivo(d*3.6+h*0.2, uT*0.08), r2 = ruido(d*10.0+h*0.35-uT*0.03);
    float borde = 1.0-smoothstep(2.2,3.6,lq/RC);
    col += tr*vec3(0.20,0.42,1.25)*mix(0.3,1.25,smoothstep(0.3,0.7,r1*0.6+r2*0.4))*(0.75*exp(-h*4.5)+0.22*exp(-h*1.4))*borde;
  }
  gl_FragDepth = profundidad(CC+ro+rd*zd);
  o = vec4(col*(1.0-0.22*uFocoK*step(-0.5,uFoco)), (1.0-tr)*0.92);
}`;

// --- Puente de materia: tubo en coordenadas curvas, con la sección trazada por pasos en el fragmento ---
const VS_PUENTE = `${COMUN}
uniform float uTramos; out vec4 vEj; out vec3 vQ;
const float FIN = 1.85;
float grosor(float s){ return 0.75*exp(-s*6.5) + 0.33 + 0.14*smoothstep(0.55,1.0,s)*(1.0-smoothstep(1.0,1.7,s)) - 0.08*smoothstep(1.0,1.8,s); }
void main(){
  float s = float(gl_VertexID>>1)/uTramos*FIN, lado = float(gl_VertexID&1)*2.0-1.0;
  vec3 p = camino(s), tg = normalize(camino(s+0.01)-camino(max(s-0.01,0.0))), v = normalize(uOjo-p);
  vec3 a = normalize(cross(tg,v)+1e-6), d = cross(a,tg), N = normalize(cross(tg,vec3(0,1,0))), B = cross(N,tg);
  vQ = vec3(s, lado, smoothstep(0.10,0.45,length(cross(tg,v))));  // de punta, el tubo se pliega: se apaga
  vEj = vec4(dot(a,N),dot(a,B),dot(d,N),dot(d,B));
  gl_Position = proyectar(p+a*lado*grosor(s));
}`;
const FS_PUENTE = `in vec4 vEj; in vec3 vQ; out vec4 o; uniform float uCaudal;
void main(){
  float s = vQ.x, e = vQ.y, hondo = sqrt(max(1.0-e*e,0.0)); vec3 col = vec3(0.0); float tr = 1.0;
  int N = uCalidad==0 ? 4 : uCalidad==1 ? 6 : 8; float dt = 2.0*hondo/float(N);
  float flujo = uT*0.55, giro = s*10.5 - uT*0.45;
  float grumo = ruido(vec3(s*5.5-flujo*0.9, 2.0, 5.0));
  float D = 0.0, C = 0.0;
  for(int i=0;i<N;i++){
    vec2 q = e*vEj.xy + (hondo-(float(i)+0.5)*dt)*vEj.zw; float r2 = dot(q,q);
    vec2 g = rot(giro)*q*(1.0+0.35*(grumo-0.5));
    vec3 x = vec3(g*2.3, s*0.9-flujo*0.6); x += (ruido4(x*0.9+4.0).xyz-0.5)*0.55;
    float a = 1.0-abs(ruido(x)*2.0-1.0), b = 1.0-abs(ruido(vec3(x.xy*2.9, x.z*2.6)+7.0)*2.0-1.0);
    a *= a; a *= a; b *= b; b *= b;
    D += (a*a*2.2 + b*(0.25+1.3*a) + 0.03)*exp(-r2*2.2)*(1.0-r2)*dt; C += exp(-r2*9.0)*dt;
  }
  D *= 0.55+1.05*smoothstep(0.30,0.75,grumo); D += C*0.06;
  float x = D*mix(1.25,1.05,smoothstep(0.0,1.0,s));
  col = mix(vec3(0.55,0.075,0.008), vec3(1.25,0.36,0.045), smoothstep(0.10,0.45,x)); col = mix(col, vec3(2.2,1.15,0.36), smoothstep(0.40,0.95,x));
  col = mix(col, vec3(3.0,2.5,1.9), smoothstep(0.9,1.7,x)); tr = exp(-x*2.6); col *= 1.0-tr;
  float ex = smoothstep(0.0,0.05,s)*(1.0-smoothstep(1.02,1.8,s))*uCaudal*vQ.z;
  o = vec4(col*ex*(1.0-0.22*uFocoK*step(-0.5,uFoco)), (1.0-tr)*ex*0.8);
}`;

// --- Órbita común, nodos y enlaces ---
const ORBITA = `${COMUN}
uniform float uTrazo;                                             // 0..1: cuánta órbita está dibujada
uniform vec3 uNodos;                                              // ángulo donde empieza el trazo, primer nodo y paso (rad)
float angNodo(float i){ return uNodos.x + uNodos.y + i*uNodos.z; }
float falta(float i){ return uTrazo - (uNodos.y+i*uNodos.z)/TAU; }  // >0: el trazo ya ha pasado por el nodo
vec3 enOrbita(float a){ return vec3(RO*cos(a), 0.0, RO*sin(a)); }
float activo(float i){ return smoothstep(0.0, 0.012, falta(i)); }
float senal(float i){ return uFocoK*(1.0-step(0.5, abs(uFoco-i))); }
`;
const VS_ORBITA = `${ORBITA} uniform float uTramos; out vec4 vQ;
void main(){
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0, a = uNodos.x+u*TAU;
  vec3 p = enOrbita(a), s = cross(vec3(sin(a),0.0,-cos(a)), normalize(uOjo-p)); float seno = length(s); s /= max(seno,1e-4); float px = 1.0/pxPorUnidad(p), w = max(0.30, 4.0*px);
  vQ = vec4(u, lado*w/px, 0.045/px, max(seno,0.15));    // w: escorzo del trazo, para que las cabezas se vean redondas
  gl_Position = proyectar(p+s*lado*w);
}`;
const FS_ORBITA = `${ORBITA} in vec4 vQ; out vec4 o;
void main(){
  float u = vQ.x, d = abs(vQ.y), hecho = 1.0-smoothstep(uTrazo-0.004, uTrazo, u);
  if(uTrazo > 0.999) hecho = 1.0; if(hecho <= 0.0) discard;
  float fino = exp(-d*d*0.9), halo = exp(-d/(1.0+vQ.z*1.3))*(1.0-smoothstep(0.5,1.0,d/(0.30/0.045*vQ.z)));
  float tren = 0.0, du = d*0.045/vQ.z, fi = 1.1*0.045/vQ.z, tope = uRes.y*0.0065*0.045/vQ.z;  // du: distancia al trazo en unidades; fi y tope: grosor mínimo y máximo en px                                               // tres trenes de cinco pulsos, con hueco entre ellos
  float x = fract(u*3.0 - uT*0.085)*10.0;                         // posición dentro del tramo
  for(int i=0;i<5;i++){ float c = x-(8.6-float(i)*0.85); float l = c*1.885*vQ.w, w = max(fi, min(0.050,tope)*exp(min(l,0.0)*1.2)), b = max(fi, min(0.052,tope));
    tren += (exp(-(l*l+du*du)/(b*b))*1.3 + (l<0.0 ? exp(l*2.2-du*du/(w*w)) : 0.0) + 0.10*exp(-(l*l*0.6+du*du)*45.0))*(1.0-0.14*float(i)); }
  float punta = exp(-abs(uTrazo-u)*70.0)*(1.0-smoothstep(0.985,1.0,uTrazo));
  float cuerpo = exp(-d*d/(0.8+vQ.z*vQ.z*0.7));
  vec3 c = LILA*(0.55*fino+0.07*halo) + (LILA*2.2+0.45)*(tren*1.7+punta*1.5*(cuerpo+0.10*halo));
  o = vec4(c*hecho*(1.0-0.40*uFocoK*step(-0.5,uFoco)), 0.0);
}`;
const VS_NODOS = `${ORBITA} out vec2 vE; out vec3 vK; out float vPx;
void main(){
  float i = float(gl_InstanceID); vec3 p = enOrbita(angNodo(i)); float f = senal(i), k = activo(i);
  float px = pxPorUnidad(p), r = max(0.62*(1.0+0.9*f), 7.0/px); vE = esquina(); vPx = r*px;
  vK = vec3(max(k,f), f, uFocoK*step(-0.5,uFoco)*(1.0-f));
  gl_Position = proyectar(p + (uBase[0]*vE.x+uBase[1]*vE.y)*r);
}`;
const FS_NODOS = `${ORBITA} in vec2 vE; in vec3 vK; in float vPx; out vec4 o;
void main(){
  float d = length(vE), aa = 1.6/vPx; if(d > 1.0) discard;
  float R = mix(0.40,0.52,vK.y), g = max(0.022, aa);
  float nuc = 1.0-smoothstep(0.10-aa,0.12+aa,d), aro = exp(-cuad((d-R)/g)), aro2 = exp(-cuad((d-0.80)/g))*vK.y;
  float halo = pow(1.0-d,3.0);
  vec3 c = (LILA*1.6+0.9)*nuc*(1.6+1.6*vK.y) + LILA*(aro*(0.9+2.2*vK.y)+aro2*1.3+halo*(0.55+1.1*vK.y));
  float ap = 0.10*(nuc+0.5*aro);
  o = vec4((c*vK.x + LILA*ap*(1.0-vK.x))*(1.0-0.45*vK.z), 0.0);
}`;
// Enlace nodo -> estrella: aparece al señalarlo, y un instante cuando el nodo se activa.
const VS_ENLACE = `${ORBITA} uniform float uTramos; out vec4 vQ;
void main(){
  float n = float(gl_InstanceID>>1); bool aBlanca = (gl_InstanceID&1)==1; float f = senal(n), q = falta(n)*TAU/uNodos.z;
  float nace = smoothstep(0.0,0.25,q)*(1.0-smoothstep(0.9,1.7,q)), k = max(f, nace*0.55*(1.0-uFocoK));
  if(k < 0.002){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
  float u = float(gl_VertexID>>1)/uTramos, lado = float(gl_VertexID&1)*2.0-1.0;
  vec3 a = enOrbita(angNodo(n)), c = aBlanca ? CC : CG, hacia = normalize(a-c), b = c + hacia*(aBlanca ? RC*1.05 : rGota(hacia)*1.01);
  vec3 m = (a+b)*0.5 + vec3(0.0, 0.16*length(a-b)+0.35, 0.0), p = mix(mix(a,m,u), mix(m,b,u), u), tg = mix(m-a, b-m, u);
  float px = 1.0/pxPorUnidad(p), w = max(0.16, 4.0*px); vec3 s = normalize(cross(tg, uOjo-p));
  vQ = vec4(u, lado*w/px, k, f > 0.0 ? -1.0 : q); gl_Position = proyectar(p+s*lado*w);
}`;
const FS_ENLACE = `${ORBITA} in vec4 vQ; out vec4 o;
void main(){
  float d = abs(vQ.y), fino = exp(-d*d*0.9), ancho = exp(-d*d*0.12);
  float x = vQ.w < 0.0 ? fract(vQ.x*1.5-uT*0.42) : 1.0-abs(vQ.x-vQ.w*0.9)*1.5;   // con foco, pulsos sin fin; al activarse, uno solo
  float pul = vQ.w < 0.0 ? exp(-cuad((x-0.7)*(x>0.7?16.0:6.0))) : exp(-cuad((vQ.x-vQ.w*0.9)*(vQ.x>vQ.w*0.9?22.0:7.0)));
  o = vec4((LILA*0.45*fino + (LILA*2.0+0.6)*pul*(ancho*0.9+fino*0.6))*vQ.z*smoothstep(0.0,0.04,vQ.x), 0.0);
}`;

let gigante: Programa, arcos: Programa, blanca: Programa, disco: Programa, puente: Programa, orbita: Programa, nodos: Programa, enlace: Programa;
const suave = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

export const astro: Astro = {
  id: 'binaria',
  radio: 11.5,
  tono: [[0.38, 0.4, 0.95], [0.85, 0.42, 0.34]],
  tomas: [
    { p: 0, ojo: [-1.5, 6.2, 17.4], mira: [0.6, 0, 0], desvio: [-0.40, 0], desvioV: [0, 0.45] },
    { p: 0.3, ojo: [4, 6.6, 13.5], mira: [1.0, 0, 0.2], desvio: [-0.42, 0], desvioV: [0, 0.45] },
    { p: 0.6, ojo: [8.5, 5.6, 6.8], mira: [2.0, 0, 0.6], desvio: [-0.46, 0.05], desvioV: [0, 0.38] },
    { p: 1, ojo: [11.9, 3.9, 4.4], mira: [1.4, 0, 0.2], desvio: [-0.50, 0.08], desvioV: [0, 0.40] },
  ],
  preparar(k) {
    gigante = k.programa('binaria-gigante', null, FS_GIGANTE);
    arcos = k.programa('binaria-arcos', VS_ARCOS, FS_ARCOS);
    blanca = k.programa('binaria-blanca', null, FS_BLANCA);
    disco = k.programa('binaria-disco', null, FS_DISCO);
    puente = k.programa('binaria-puente', VS_PUENTE, FS_PUENTE);
    orbita = k.programa('binaria-orbita', VS_ORBITA, FS_ORBITA);
    nodos = k.programa('binaria-nodos', VS_NODOS, FS_NODOS);
    enlace = k.programa('binaria-enlace', VS_ENLACE, FS_ENLACE);
  },
  dibujar(k, m) {
    // La pareja se inclina (la compañera queda abajo a la derecha); en vertical más, y además encoge para caber en la columna.
    // Es un giro rígido del astro: se consigue girando la cámara al revés alrededor del eje z y alejándola del origen.
    const vista = k.vista, comunes = k.comunes, [giro, lejos] = m.vertical ? [0.56, 1.6] : [0.26, 1.04];
    const c = Math.cos(giro), s = Math.sin(giro), g = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
    const ojo = por(g(vista.ojo), lejos), ejes = [g(vista.ejes[0]), g(vista.ejes[1]), g(vista.ejes[2])] as const;
    k.vista = { ...vista, ojo, ejes };
    k.comunes = { ...comunes, uOjo: ojo, uBase: ejes.flat() };
    // En ancho los nueve nodos van seguidos en el arco que se ve siempre, junto a la lista de servicios: primero se enciende
    // uno tras otro y después la órbita se cierra. En vertical no cabe ese arco y se reparten por toda la vuelta.
    const rad = Math.PI / 180, uNodos = m.vertical ? [-140 * rad, 20 * rad, 40 * rad] : [-127 * rad, 8 * rad, 12.4 * rad];
    const q = Math.min(1, Math.max(0, m.p));
    const uTrazo = m.vertical ? Math.min(1, 0.03 + q * 1.2) : 0.012 + q * 0.47 + 0.55 * suave((q - 0.68) / 0.3), n = m.calidad;
    k.cuerpo(gigante, {}, 5.7, [-3.6, 0, 0], 'solido');
    k.cuerpo(blanca, {}, 0.7, [5.6, 0, 0], 'solido');
    k.cuerpo(disco, {}, 2.55, [5.6, 0, 0]);
    k.cintas(puente, { uTramos: 72, uCaudal: 0.7 + 0.3 * suave(m.p * 2) }, 72, 1, 'tapa');
    k.cintas(arcos, { uTramos: [24, 36, 36][n]! }, [24, 36, 36][n]!, [80, 176, 256][n]!);
    k.cintas(orbita, { uTramos: [180, 320, 320][n]!, uTrazo, uNodos }, [180, 320, 320][n]!);
    k.cintas(enlace, { uTramos: 40, uTrazo, uNodos }, 40, 18);
    k.sellos(nodos, { uTrazo, uNodos }, 9);
    k.vista = vista;
    k.comunes = comunes;
  },
};
