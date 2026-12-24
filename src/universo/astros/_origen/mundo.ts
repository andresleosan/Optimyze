// El mundo: joven y de corteza a medio hacer, herido por lo que le cae encima y, con las condiciones puestas, vivo y con
// ciudades. Es el pasado del mundo de `horizonte`: comparte con él la red de ciudades y carreteras y el color del aire.
import type { Pincel, Programa } from '../../nucleo/pincel';
import { cruz, punto, por, suma, unidad, type V3 } from '../../nucleo/mate';
import { clamp, mix } from '../../nucleo/tiempo';
import { GLSL_MAPA, crearHorno } from './mundo-mapa';
import { CAIDA, GLSL, GOLPE, P_CAIDA, P_GOLPE, R, datos, tramo, type Cuadro } from './comun';

// --- Sitios fijos del suelo, en ejes propios del mundo ---
const azar = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** Reparto regular por la esfera (espiral de Fibonacci) con algo de desorden. */
const reparto = (n: number, desorden: number, semilla: number): V3[] => Array.from({ length: n }, (_, i) => {
  const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + semilla;
  return unidad([r * Math.cos(a) + desorden * (azar(i + semilla) - 0.5), y + desorden * (azar(i + 40 + semilla) - 0.5), r * Math.sin(a) + desorden * (azar(i + 80 + semilla) - 0.5)]);
});
const PLACAS = reparto(22, 0.85, 8);
const conLuz = (v: V3) => Math.abs(v[1]) < 0.8;
/** Los primeros clientes atendidos: dónde queda su luz (ejes del mundo) y en qué p se enciende y se apaga. */
export const LUCES = PLACAS.filter(conLuz).map((en, i, l) => ({ en, nace: 0.072 + 0.07 * (((i * 7) % l.length) / l.length), muere: 0.245 + 0.075 * (0.5 + 0.5 * en[0]) }));
const TORMENTAS = reparto(7, 0.2, 1.3);

// Heridas de la avalancha: ocho a la vez, en la cara que ve la cámara. Cada una se abre, manda una onda, gira con el suelo y se enfría.
const V1 = unidad([0.62, 0.22, 0.75]), V2 = unidad(cruz([0, 1, 0], V1)), V3_ = cruz(V1, V2);
/** `sig`: dónde se abrirá la siguiente. Función cerrada de p y t. */
export function heridas({ p, t, eje }: Cuadro): { en: V3; sig: V3; edad: number }[] {
  return Array.from({ length: 8 }, (_, i) => {
    const f = t * 0.075 + p * 13 + i * 0.381966, k = Math.floor(f), edad = f - k;
    const sitio = (k: number) => { const n = i * 57 + k * 13, z = 0.12 + 0.86 * azar(n), a = azar(n + 5) * 6.2832, r = Math.sqrt(1 - z * z); return suma(por(V1, z), suma(por(V2, r * Math.cos(a)), por(V3_, r * Math.sin(a)))); };
    return { en: girar(sitio(k), eje, 0.667 * edad), sig: sitio(k + 1), edad };
  });
}
/** Una dirección del espacio, en ejes del mundo. */
const alMundo = (v: V3, m: number[]) => [0, 3, 6].map((j) => v[0] * m[j]! + v[1] * m[j + 1]! + v[2] * m[j + 2]!);

const FS_MUNDO = GLSL + GLSL_MAPA + `
uniform mat3 uMundo; uniform vec3 uSol, uFalta, uHerida, uLunaEn; uniform vec4 uLuces[${LUCES.length}], uImpactos[8]; uniform sampler2D uM0, uM1, uM2, uM3; uniform float uGolpes, uLado, uHayLuz; uniform vec3 uTormentas[7];
uniform float uFusion, uVida, uEstrella, uCiudades, uDesborde, uLuna, uCalor, uOnda, uMar, uVelo;
out vec4 o;
const vec3 ORO = vec3(1.0,0.56,0.15);
float fp;                                                              // tamaño del píxel sobre el suelo, en radios
float fbmL(vec3 x, float f, int oct){                                  // fbm que se detiene en el tamaño del píxel
  float s = 0.0, a = 0.5; x *= f;
  for(int i=0;i<8;i++){ float w = i < oct ? clamp(1.7-2.6*f*fp, 0.0, 1.0) : 0.0; if(w <= 0.0){ s += a; break; }
    s += a*mix(0.5, ruido(x), w); x = x.yzx*2.03+vec3(11.3,7.7,3.1); f *= 2.03; a *= 0.5; }
  return s;
}
float hilo(float d, float a){ float m = max(a, fp*1.6); return (1.0-smoothstep(m*0.15, m, d))*min(a/m, 1.0); }                                  // línea que no baja de un píxel: se apaga
vec3 brasa(float k){ return mix(mix(vec3(0.42,0.030,0.004), vec3(1.0,0.24,0.030), smoothstep(0.0, 0.45, k)), vec3(1.0,0.66,0.24), smoothstep(0.40, 1.0, k))*k; }  // de rescoldo a oro
vec3 pendiente(float h, vec3 P, vec3 n, float tope){                             // gradiente de h sobre el suelo, desde la pantalla
  vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, n), b = cross(n, dx); float det = dot(dx, a);
  vec3 g = (a*dFdx(h)+b*dFdy(h))*sign(det)/max(abs(det), 1e-10); float l = length(g); return g*min(1.0, tope/max(l, 1e-6));
}

// Relieve de la corteza joven y del mundo vivo, a partir del mapa (altura, distancia al borde de placa, detalle, montañas)
float relieve(vec4 T, float ancho, float vida){
  float j = T.x*1.25+0.085*smoothstep(0.0, 0.09, T.y)-0.07*smoothstep(ancho+0.014, 0.0, T.y)+T.z;
  return mix(j, max(T.x, uMar)*1.05+0.11*T.w*smoothstep(uMar, uMar+0.03, T.x), vida); }

// --- Nubes: masas de ruido retorcidas por borrascas ---
float masaN;                                                           // cuánta nube hay, sin recortar
float nubes(vec3 q, int oct){
  float brazo = 0.0; float gal = uFalta.z;
  vec3 T = vec3(0); float d = -2.0; for(int i=0;i<7;i++){ float c = dot(q, uTormentas[i]); if(c > d){ d = c; T = uTormentas[i]; } }          // la borrasca más cercana
  if(d > 0.80){ float a = sqrt(max(2.0-2.0*d, 0.0)), k = smoothstep(mix(0.50, 0.63, gal), 0.0, a), sg = T.y > 0.0 ? 1.0 : -1.0;
    if(FALTA){ vec3 u = normalize(cross(T, vec3(0.1,1.0,0.0))); float an = atan(dot(q,cross(T,u)), dot(q,u))+2.2*(ruido(q*5.0+3.0)-0.5)+1.3*(ruido(q*14.0)-0.5);
      brazo += gal*k*(0.23*sin(2.0*an+sg*(7.0*log(a+0.03)+uT*0.22))+0.24*k-0.70*smoothstep(0.050, 0.012, a)); }
    q = girarEje(q, T, -sg*k*k*mix(1.6, 3.4, gal)); }
  vec4 b = ruido4(q*2.1+vec3(0.0,uT*0.006,7.0)); vec3 x = q+(b.xyz-0.5)*0.30; x.y *= 1.7;
  float s = fbmL(x, 3.7, oct) + brazo + 0.015*gal - 0.07*uFalta.x; masaN = s; float u = mix(0.62, 0.47, b.w);
  return smoothstep(u, u+0.27, s);
}

// --- Vapor del mundo que hierve: masas que suben de las grietas, con el fuego por debajo ---
float bruma(vec3 q, int oct){
  vec4 b = ruido4(q*1.7+vec3(2.0,uT*0.012,5.0)), c = ruido4(q*4.6+(b.yzw-0.5)*1.9+vec3(uT*0.016,0.0,3.0));
  vec3 x = q+(b.xyz-0.5)*0.46+(c.xyz-0.5)*0.17; x.y *= 1.4; return fbmL(x, 3.3, oct)+0.16*(b.w-0.5);
}

// Aire por fuera del borde: ascua en el mundo herido, azul en el vivo; a contraluz se enciende. x: altura, en radios
vec3 aureola(vec3 rd, vec3 pc, float x){
  float mc = dot(pc, uSol), contra = pow(max(dot(rd, uSol), 0.0), 5.0)*uEstrella, fino = exp(-x*50.0), ancho = exp(-x*15.0); vec3 h = vec3(0);
  if(!JOVEN){ float dia = smoothstep(-0.50, 0.35, mc)*uEstrella, alba = exp(-cuad((mc+0.12)*4.5))*uEstrella;
    h += mix(mix(vec3(0.16,0.42,1.0), vec3(0.95,0.34,0.13), 0.80*uFalta.z), vec3(1.0,0.46,0.18), alba*0.55)*(1.25*dia+1.5*contra+0.035)*uVida*(fino+0.22*ancho); }
  if(!VIVO) h += (1.0-uVida)*((vec3(1.0,0.34,0.10)*(0.10+0.34*uDesborde)*(1.0-0.72*uEstrella)*exp(-x*mix(22.0, 10.0, uDesborde))*(1.9*smoothstep(0.30, 0.75, ruido(pc*2.6+vec3(0.0,uT*0.03,4.0))))+vec3(1.0,0.60,0.36)*0.13*fino)*(0.35+uFusion)*(1.0-0.62*uVelo)
    + vec3(1.0,0.62,0.34)*uEstrella*2.4*smoothstep(-0.12, 0.34, mc)*(fino+0.16*ancho));
  if(!VIVO && uCalor > 0.0) h += vec3(1.0,0.50,0.20)*uCalor*0.55*exp(-x*9.0)*smoothstep(0.1, 1.0, dot(pc, uHerida));
  if(!VIVO && uVelo > 0.0){                                         // el vapor sobresale y se escapa en jirones
    float j = ruido(pc*7.0+vec3(0.0,uT*0.03,0.0))*0.6+ruido(pc*17.0-vec3(uT*0.05))*0.4, fl = max(dot(pc, FARO)+0.25, 0.0);
    h += uVelo*(vec3(1.0,0.62,0.40)*(0.10+0.85*fl*(1.0-0.7*uEstrella))+vec3(1.0,0.72,0.50)*uEstrella*1.3*smoothstep(-0.2, 0.5, mc))*(exp(-x*34.0)*0.75+smoothstep(0.35, 0.85, j)*exp(-x*13.0)*0.55); }
  return (h+vec3(1.0,0.62,0.34)*contra*0.12*ancho)*smoothstep(0.58, 0.25, x);
}

void main(){
  vec3 rd = rayo(gl_FragCoord.xy), ro = uOjo; float tm = -dot(ro,rd), b = sqrt(max(dot(ro,ro)-tm*tm, 0.0)), x = max(b/R-1.0, 0.0); if(x > 0.58) discard; vec3 pc = normalize(ro+rd*tm);
  float t0 = tm-sqrt(max(R*R-b*b, 0.0)); vec3 P = b < R ? ro+rd*t0 : pc*R; float px = pxPorUnidad(P), cubre = clamp((R-b)*px+0.5, 0.0, 1.0);
  vec3 halo = cubre < 1.0 ? aureola(rd, pc, x) : vec3(0);
  if((b-R)*px > 2.5){ gl_FragDepth = 1.0; o = vec4(halo, 0.0); return; }                                                             // con margen: las derivadas del borde siguen siendo buenas

  vec3 n = normalize(P), q = n*uMundo; float cosv = max(dot(n,-rd), 0.0); fp = 1.0/(px*R*sqrt(max(cosv, 0.06)));
  vec2 uv = plegar(q); float lod = max(log2(fp*uLado*0.282)-0.2, 0.0); vec4 T = textureLod(uM0, uv, lod), C = textureLod(uM2, uv, lod);   // C: humedad, manchas, y dos ruidos anchos
  float mu = dot(n, uSol), e = T.x, lampara = 0.0, charco = 0.0, ondas = 0.0, golpe = 0.0, vida = smoothstep(0.0, 1.0, clamp(uVida*1.8-0.8*C.w, 0.0, 1.0)), anchoR = 0.012;
  vec4 cli = vec4(0); float dc = -2.0; if(uHayLuz > 0.0) for(int i=0;i<${LUCES.length};i++){ float d = dot(q, uLuces[i].xyz); if(d > dc){ dc = d; cli = uLuces[i]; } }   // la luz del cliente más cercano
  if(cli.w > 0.0 && dc > 0.93){ float a = max(1.0-dc, 0.0)*2.0; lampara = cli.w*exp(-a/max(0.00013, fp*fp*1.7)); charco = cli.w*exp(-sqrt(a)*17.0); }

  // --- Corteza joven: placas con el magma asomando entre ellas ---
  vec3 fuego = vec3(0), corteza = vec3(0); float seco = 1.0-uVida;
  if(!VIVO && vida < 0.995){                                       // donde ya hay mar o tierra viva, ni se calcula
    float g = T.y; vec4 F = textureLod(uM1, uv, lod);
    // la onda de cada golpe aviva las grietas a su paso
    float onda = 0.0, calor = 0.0;
    if(JOVEN && uGolpes > 0.0) for(int i=0;i<8;i++){ vec3 u = uImpactos[i].xyz; float k = uImpactos[i].w, a = sqrt(max(2.0-2.0*dot(q,u), 0.0))+(C.y-0.5)*0.09, r = 0.05+1.5*k, f = (1.0-k)*(1.0-k);
      onda += cuad(max(1.0-0.45*cuad((a-r)/(0.035+0.07*k)), 0.0))*f; calor += cuad(max(1.0-0.45*cuad(a/(0.085+0.10*k)), 0.0))*min(k*10.0, 1.0)*f; }
    onda *= uGolpes; calor *= uGolpes; ondas = onda; golpe = calor;
    float ag = sqrt(max(2.0-2.0*dot(n, uHerida), 0.0))+(C.x-0.5)*0.35+(C.w-0.5)*0.25, frente = uCalor > 0.0 ? exp(-cuad((ag-uOnda)/0.10)) : 0.0, hondo = uCalor*exp(-cuad(ag/(0.26+0.26*uOnda)));
    float abre = clamp(uFusion*0.75+0.35*onda+0.8*hondo, 0.0, 1.3), ancho = mix(0.006, 0.034, abre)*(0.10+1.7*smoothstep(0.25, 0.75, C.z)); anchoR = ancho;
    // fisuras finas: donde el ruido cruza su valor medio; se abren desde los bordes de las placas hacia dentro
    float piel = ruido(q*23.0+C.wyz*1.5+vec3(0.0,uT*0.05,0.0));
    float f1 = F.x/7.0, f2 = F.z/14.0, a1 = ancho*0.50*smoothstep(0.62, 0.95, abre*0.62+F.y), a2 = ancho*0.34*smoothstep(0.72, 1.05, abre*0.65+F.w);
    float pozo = max(max(hilo(g, ancho), 0.85*hilo(f1, a1)), 0.7*hilo(f2, a2));
    float k = pozo*(0.42+0.38*abre)*(0.50+0.85*piel);
    float nata = fbmL(q+vec3(0.0,uT*0.0012,0.0), 27.0, uCalidad == 0 ? 2 : 4); k *= mix(1.0, 0.16+1.25*smoothstep(0.40, 0.60, nata), 0.85*smoothstep(0.0, 0.5, abre));             // la nata que se enfría encima del fuego
    k = max(k, calor*(0.18+0.95*smoothstep(0.34, 0.66, 0.5*piel+0.5*nata))); k = max(k, hondo*(0.06+0.85*smoothstep(0.22, 0.80, 0.55*piel+0.45*C.y+0.35*exp(-ag*5.0)))+frente*uCalor*0.35*(0.3+piel)); k = min(k, 0.95);
    float brillo = (0.80+0.45*uDesborde+0.7*onda)*seco;
    fuego = brasa(k)*1.7*brillo + vec3(1.0,0.15,0.020)*(exp(-g/(ancho*1.8+0.010))*0.13*(0.3+abre)+0.10*exp(-f1/(a1*2.0+0.004))*step(0.0006, a1)+0.16*calor+0.075*hondo)*brillo;   // y su luz en las paredes
    corteza = mix(vec3(0.026,0.022,0.026), vec3(0.165,0.105,0.080), smoothstep(0.34, 0.68, e+0.9*(T.z-0.08))); corteza = mix(corteza, vec3(0.24,0.13,0.070), smoothstep(0.50, 0.80, C.y)*0.45*(1.0-uDesborde)); corteza *= 1.0-0.6*min(k*2.0, 1.0);
  }

  // --- Tierra, mares y hielo ---
  float mar = uMar, orilla = max(0.004, fp*0.9), hielo = 0.0, tierra = 1.0, alt = max(e-mar, 0.0), lat = abs(q.y); vec3 viva = vec3(0);
  if(!JOVEN){
    tierra = smoothstep(mar-orilla, mar+orilla, e);
    float hume = C.x-0.30*uFalta.z-0.10*uFalta.y, helada = mix(0.90, 0.03, uFalta.x);
    vec3 verde = mix(vec3(0.022,0.060,0.022), vec3(0.075,0.115,0.036), C.y), arena = mix(vec3(0.34,0.22,0.115), vec3(0.23,0.125,0.065), C.z);
    vec3 suelo = mix(arena, verde, smoothstep(0.40, 0.56, hume+0.45*smoothstep(0.35, 0.75, lat)-0.22*smoothstep(0.30, 0.10, lat)*(0.5-C.w)));
    suelo = mix(suelo, vec3(0.13,0.105,0.090), smoothstep(0.055, 0.12, alt)*0.75); suelo *= 0.70+0.75*T.w; suelo = mix(vec3(0.33,0.27,0.17), suelo, smoothstep(0.0, 0.010, alt));
    vec3 agua = mix(vec3(0.0030,0.0135,0.045), vec3(0.010,0.100,0.120), smoothstep(mar-0.055, mar, e)); agua = mix(agua, vec3(0.05,0.24,0.23), smoothstep(mar-0.012, mar, e)*0.7);
    hielo = smoothstep(helada-0.03, helada+0.03, lat+0.20*(e-0.5)+0.10*(C.y-0.5)+0.10*alt*(1.0-uFalta.x)); hielo = max(hielo, smoothstep(0.135, 0.17, alt+0.03*lat));
    float placa = 1.0; if(FALTA) placa = mix(1.0, (0.62+0.38*smoothstep(0.0, 0.022, min(abs(C.y-0.5), 0.8*abs(ruido(q*13.0+4.0)-0.5))))*(tierra > 0.5 ? 1.05 : 0.78+0.9*(C.x-0.5)+0.5*(C.w-0.5)), uFalta.x);                      // banquisa: témpanos y grietas
    viva = mix(mix(agua, suelo, tierra), mix(vec3(0.42,0.60,0.74), vec3(0.78,0.84,0.90), tierra)*placa, hielo);
  }

  // --- Luz ---
  // pendiente: dos catas más del mapa, a un paso de la primera
  vec3 e1 = normalize(cross(q, abs(q.y) < 0.9 ? vec3(0,1,0) : vec3(1,0,0))), e2 = cross(q, e1); float da = max(1.3/(uLado*0.282), fp*0.9), h0 = relieve(T, anchoR, vida);
  vec3 gr = (e1*(relieve(textureLod(uM0, plegar(q+e1*da), lod), anchoR, vida)-h0) + e2*(relieve(textureLod(uM0, plegar(q+e2*da), lod), anchoR, vida)-h0))/da;
  gr *= min(1.0, 7.0/max(length(gr), 1e-6)); vec3 nn = normalize(n-uMundo*gr*mix(0.36, 0.21, vida));
  vec3 paso = exp(-vec3(0.10,0.26,0.60)*uVida*0.20/(max(mu, 0.0)+0.06)), sol = vec3(1.0,0.88,0.72)*3.0*uEstrella*paso;            // el sol bajo llega rojo
  float ds = max(dot(nn, uSol)+0.10*seco, 0.0)*(1.0+0.9*seco)*smoothstep(-0.10, 0.10, mu);
  vec3 lleno = normalize(uBase[1]*0.7-uBase[0]*0.35-uBase[2]*0.65); vec3 lunaD = normalize(uLunaEn-P);                               // penumbra que deja leer la cara de noche
  vec3 fondo = vec3(0.10,0.15,0.28)*(0.05*(1.0-uFalta.x)+0.20*cuad(max(dot(nn, lleno), 0.0))*(1.0+1.8*uFalta.x)+0.05*max(dot(nn, lleno), 0.0))*mix(0.45, 1.0, uVida) + vec3(0.40,0.55,1.0)*0.16*uLuna*uEstrella*max(dot(nn, lunaD), 0.0);
  vec3 faro = vec3(1.0,0.66,0.38)*(mix(4.2, 2.0, uDesborde)*max(dot(nn, FARO), 0.0)*smoothstep(-0.25, 0.35, dot(n, FARO))+0.07)*(1.0-0.70*uEstrella)*seco;    // la luz del faro, de donde vendrán los clientes
  vec3 luz = sol*ds+fondo+faro, col = mix(corteza, viva, vida);
  float sombra = 0.0, den = 0.0, rel = 0.0, noche = smoothstep(0.05, -0.12, mu); vec3 qn = q, Pn = n;
  if(!JOVEN){
    if(uCalidad > 0 && b < R){ float tn = tm-sqrt(max(R*R*1.018-b*b, 0.0)); Pn = normalize(ro+rd*tn); }                               // las nubes van por encima: paralaje
    float dv = uT*0.0035; qn = Pn*uMundo; qn.xz = rot(dv)*qn.xz; vec3 ls = uSol*uMundo; ls.xz = rot(dv)*ls.xz;
    den = nubes(qn, uCalidad == 0 ? 4 : 6); float ms = masaN;
    if(uCalidad > 0){ vec3 lt = ls-qn*dot(ls, qn); sombra = nubes(normalize(qn+lt*0.030), uCalidad == 1 ? 3 : 5); rel = den-sombra; }
    else { sombra = den; vec3 gn = pendiente(den, P, n, 9.0); rel = -dot(gn, uSol)*0.035; }
    masaN = ms;
  }
  luz -= sol*ds*sombra*0.72*uVida; col *= luz;
  if(!JOVEN){                                                      // brillo del sol y de la luna en el mar
    float liso = (1.0-tierra)*(1.0-hielo)*vida, fr = pow(1.0-cosv, 5.0); vec3 ola = n; if(uCalidad > 0) ola = normalize(n+(ruido4(q*46.0+uT*0.04).xyz-0.5)*0.055);
    float s = max(dot(ola, normalize(uSol-rd)), 0.0), l = max(dot(ola, normalize(lunaD-rd)), 0.0);
    col += liso*(1.0-0.8*sombra)*(sol*(0.05+fr)*(pow(s, 420.0)*6.0*mix(1.0, 0.25+1.9*ruido(q*vec3(95.0,210.0,95.0)+uT*0.12), smoothstep(0.012, 0.004, fp))+pow(s, 60.0)*0.42)*smoothstep(-0.06, 0.10, mu) + vec3(0.40,0.55,1.0)*0.30*uLuna*uEstrella*pow(l, 90.0));
  }
  col += fuego*(1.0-vida*0.97);
  col += corteza*ORO*charco*3.2*seco + (vec3(1.0,0.74,0.38)*lampara*7.0 + ORO*charco*mix(0.34, 0.16, uVida))*(1.0-uVida*(1.0-smoothstep(0.05, -0.12, mu)));                                     // cada cliente atendido, su luz

  // --- Ciudades, en la cara de noche ---
  vec3 urbe = vec3(0);
  if(!JOVEN && uCiudades > 0.0 && noche > 0.0){
    vec4 U = textureLod(uM3, uv, max(lod-0.4, 0.0)); float hab = tierra*smoothstep(0.20, 0.09, alt)*(1.0-0.96*hielo)*smoothstep(0.92, 0.78, lat), foco = U.x*U.x*2.0, z = U.w;
    float turno = uCiudades*1.12-z*0.98-0.02, on = smoothstep(0.0, 0.05, turno)*(1.0+0.9*exp(-max(turno, 0.0)*26.0)*step(uCiudades, 0.999));   // de una en una; al encenderse, cada ciudad luce un poco más
    float lleno = smoothstep(0.76, 0.79, z), sat = lleno*uFalta.y*smoothstep(0.012, 0.20, foco);
    on *= mix(1.0, 0.03+3.4*lleno*smoothstep(0.03, 0.22, foco), uFalta.y)*(1.0-uFalta.x*(0.72+0.28*smoothstep(0.28, 0.32, z))); foco = foco*on+charco*0.20; float calles = U.y*min(on, 1.0);
    float corte = 1.0; if(FALTA){ float zz = ruido(q*2.6+4.0)+0.10*sin(uT*0.55+q.x*5.0+q.z*3.0); corte = mix(1.0, smoothstep(0.46, 0.56, zz), uFalta.z); }
    float lz = calles*0.30+foco*0.80+U.z*U.z*2.5*(foco*1.3+calles*0.12);
    urbe = mix(vec3(1.0,0.46,0.13), vec3(1.0,0.80,0.48), clamp(lz*0.7, 0.0, 1.0))*lz*hab*noche*corte*3.4;
    urbe = mix(urbe, vec3(1.0,0.22,0.05)*(lz*1.6+sat*2.6)*hab*noche*corte, clamp(sat*2.2, 0.0, 0.92));                              // saturada: la luz se le va al rojo
    urbe += vec3(1.0,0.40,0.10)*foco*0.09*noche*corte*(0.12*(1.0-uFalta.y)+hab);
    col += urbe*(1.0-0.82*den);
  }

  // --- Nubes y vapor ---
  if(!JOVEN){
    float a = (1.0-exp(-den*3.4))*uVida, muN = dot(Pn, uSol), vol = clamp(0.74+rel*1.5, 0.22, 1.25)*mix(1.0, 0.35+1.5*smoothstep(0.30, 0.72, masaN), 0.45);
    vec3 cn = sol*(max(muN+0.10, 0.0)*0.62*vol+0.02) + (vec3(0.055,0.075,0.130)*(0.16+0.85*max(dot(Pn, lleno), 0.0))+vec3(0.30,0.42,0.80)*0.06*uLuna*uEstrella*max(dot(Pn, lunaD), 0.0))*(0.35+0.75*den)*vol;
    cn += urbe*0.10;
    if(FALTA) for(int i=0;i<7;i++){                            // relámpagos: lentos, por dentro de la borrasca
      vec3 T = uTormentas[i]; float f = uT*0.21+float(i)*0.37, z = floor(f), k = fract(f); vec3 s = normalize(T+(h3(uint(i)*31u+uint(int(z)+64)*7u)-0.5)*0.42);
      cn += vec3(0.50,0.56,1.0)*uFalta.z*2.6*(exp(-max(1.0-dot(qn,s), 0.0)*160.0)+0.22*exp(-max(1.0-dot(qn,s), 0.0)*22.0))*(0.15+den*masaN*1.6)*pow(sin(k*PI), 6.0); }
    col = mix(col, cn, a*0.95);
  }

  if(!VIVO && uVelo > 0.04){                                       // el vapor atrapa el calor: por los claros se ve el fuego
    vec3 V = b < R ? normalize(ro+rd*(tm-sqrt(max(R*R*1.045-b*b, 0.0)))) : n, qv = V*uMundo, lv = normalize(mix(FARO, uSol, uEstrella)), lt = (lv-V*dot(lv, V))*uMundo;
    float s = bruma(qv, uCalidad == 0 ? 3 : 5), u = mix(0.80, 0.31, uVelo), a = smoothstep(u, u+0.30, s+0.05*golpe-0.28*min(ondas, 1.0)), re = uCalidad == 0 ? (s-0.5)*0.5 : s-bruma(normalize(qv+lt*0.045), 3);
    float vol = clamp(0.62+re*3.4, 0.10, 1.5), fl = dot(V, lv), h = uFusion*smoothstep(0.12, 0.72, 0.65*C.z+0.35*C.x), fino = 1.0-a;
    vec3 cv = vec3(0.56,0.42,0.36)*(mix(vec3(1.0,0.46,0.21)*1.15, vec3(1.0,0.86,0.68)*2.6, uEstrella)*pow(max(fl*0.92+0.08, 0.0), 1.7)*vol+mix(vec3(0.022,0.019,0.034), vec3(0.13,0.10,0.088), uEstrella)*(0.10+1.25*vol*vol));
    cv += vec3(1.0,0.21,0.030)*h*(2.5*fino*fino+0.62*pow(max(0.72-s, 0.0)*2.4, 2.0)) + vec3(1.0,0.36,0.09)*min(golpe*1.6+ondas*0.25, 1.4)*(0.35+0.65*fino)*1.3;
    col = mix(col, cv, a*0.97); }

  // --- Aire por delante ---
  float masa = 1.0-exp(-0.085/(cosv+0.055)), cre = exp(-cuad((mu+0.03)*5.5)), contra = pow(max(dot(rd, uSol), 0.0), 5.0);
  vec3 aire = mix(mix(vec3(0.17,0.42,1.0), vec3(0.80,0.30,0.13), 0.80*uFalta.z), vec3(1.0,0.45,0.17), cre*0.62)*(1.15*smoothstep(-0.22, 0.45, mu)+0.9*contra)*uEstrella + vec3(0.05,0.10,0.24)*0.35;
  col = mix(col, aire, clamp(masa*0.92, 0.0, 1.0)*uVida);
  col += pow(1.0-cosv, 3.5)*seco*(vec3(1.0,0.30,0.08)*(0.10+0.75*uDesborde*(1.0-0.85*uVelo))*uFusion*(1.0-0.72*uEstrella)+vec3(1.0,0.56,0.32)*0.16*smoothstep(-0.4, 0.8, dot(n, FARO)));
  o = vec4(mix(halo, col, cubre), cubre); gl_FragDepth = cubre > 0.0 ? profundidad(P) : 1.0;
}`;

// Tres momentos y un cuarto para cuando falta algo: cada uno compila solo lo que usa (y el nivel bajo, con la calidad fijada).
const MOMENTOS = ['joven', 'cambia', 'vivo', 'falta'] as const;
type Momentos = Record<(typeof MOMENTOS)[number], Programa>;
const encargar = (k: Pincel, bajo: boolean) => Object.fromEntries(MOMENTOS.map((m) => {
  const fs = `#define JOVEN ${m === 'joven'}\n#define VIVO ${m === 'vivo' || m === 'falta'}\n#define FALTA ${m === 'falta'}\n${FS_MUNDO}`;
  return [m, k.programa(`origen-mundo-${m}`, null, bajo ? fs.replace(/uCalidad/g, '0') : fs)];
})) as Momentos;
let mundos: [Momentos?, Momentos?], enUso: Momentos, horno: ReturnType<typeof crearHorno>;
let deQuien: Pincel | undefined;
export function preparar(k: Pincel) {
  if (deQuien === k) return; // `demanda` y `regreso` comparten mundo: se hornea una vez por contexto
  deQuien = k;
  const bajo = k.comunes.uCalidad === 0;
  mundos = [];
  mundos[bajo ? 0 : 1] = enUso = encargar(k, bajo);
  horno = crearHorno(k, PLACAS, LUCES.map((l) => l.en), reparto);
}
/** Hornea un trozo del suelo. Hasta que está entero el mundo no se dibuja: mejor que llegue un poco tarde que parar el viaje. */
export const adelantar = (_k: Pincel, calidad: 0 | 1 | 2) => horno.adelantar(calidad);
export const listo = () => !!horno.mapa;

const girar = (v: V3, e: V3, a: number): V3 => suma(suma(por(v, Math.cos(a)), por(cruz(e, v), Math.sin(a))), por(e, punto(e, v) * (1 - Math.cos(a))));
export function dibujar(k: Pincel, c: Cuadro) {
  const { p, choque } = c;
  if (!horno.mapa) return;
  const { tex, lado } = horno.mapa;
  const calor = choque > 0 ? tramo(0, 0.05, choque) * Math.exp(-3.2 * choque) * (1 - tramo(0.55, 0.95, choque)) : 0;
  // Si cambia el nivel, se sigue con la versión anterior hasta que la nueva compile.
  const bajo = c.calidad === 0, pedido = (mundos[bajo ? 0 : 1] ??= encargar(k, bajo));
  if (pedido !== enUso && MOMENTOS.every((m) => k.usar(pedido[m]))) enUso = pedido;
  k.cuerpo(enUso[p < 0.725 ? 'joven' : p < 0.816 ? 'cambia' : Math.max(...c.falta) > 0 ? 'falta' : 'vivo'], {
    ...datos(c),
    uDesborde: c.desborde * (1 - tramo(0.76, 0.8, p)), // en el mundo vivo el desborde se cuenta con tormentas, no con lava
    uGolpes: p < 0.16 ? 1 : c.desborde * (1 - tramo(0.66, 0.70, p)),
    uHerida: girar(GOLPE, c.eje, 5 * (p - P_GOLPE)), uCalor: calor, uOnda: 0.12 + 1.9 * clamp(choque / 0.55) ** 0.7,
    uMar: mix(0.30, 0.474, tramo(0.742, 0.80, p)) - 0.085 * c.falta[2] - 0.03 * c.falta[1],
    uTormentas: TORMENTAS.flat(),
    uM0: tex[0]!, uM1: tex[1]!, uM2: tex[2]!, uM3: tex[3]!, uLado: lado,
    uHayLuz: (p > 0.07 && p < 0.36) || p > 0.785 ? 1 : 0,
    uLuces: LUCES.flatMap(({ en, nace, muere }) => [...en, tramo(nace, nace + 0.012, p) * (1 - tramo(muere, muere + 0.03, p)) + tramo(0.785, 0.80, p) * (1 - 0.85 * c.falta[0]) * (1 - 0.95 * c.falta[1])]),
    uImpactos: p < 0.16 ? Array.from({ length: 8 }, (_, i) => (i || p < P_CAIDA ? [0, 1, 0, 1] : [...alMundo(girar(CAIDA, c.eje, 5 * (p - P_CAIDA)), c.mundo), clamp((p - P_CAIDA) / 0.085)])).flat() : heridas(c).flatMap(({ en, edad }) => [...alMundo(en, c.mundo), edad]),
  }, R * 1.6, [0, 0, 0], 'solido');
}
