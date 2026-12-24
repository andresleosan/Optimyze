# Optimyze · web

Web pública de Optimyze, en inglés y español: una portada que es un viaje de 13 escenas por el espacio dibujado en WebGL2, un catálogo de servicios, una página por área y por servicio, y paquetes, preguntas, nosotros, contacto y privacidad. Este archivo manda sobre las pautas generales de la carpeta superior.

## Reglas de trabajo

- Gestor de paquetes: **pnpm**, con la versión fijada en `package.json`. No uses npm ni yarn.
- Se trabaja y se publica en `main`. Commits cortos, en inglés e imperativo. Nunca `--no-verify`, `reset --hard`, rebase ni force-push.
- **El repositorio es público.** No entran en commits, fichas ni mensajes: nombres o piezas de clientes sin permiso confirmado, correos sin confirmar, documentos internos ni rutas de fuera del repositorio. Las muestras de trabajo se llaman «muestra A» y «muestra B» hasta que haya permiso.
- Cloudflare Pages se maneja solo con `wrangler` y `wrangler.jsonc`. No uses la CLI `cf`.
- No copies código de sitios de ejemplos (shaders incluidos) sin una licencia expresa compatible con uso comercial. Anota de dónde sale cada técnica.
- No inventes datos del negocio (correo, dirección, cifras, testimonios) ni texto comercial nuevo. Lo que falte se marca como pendiente y la compilación de producción falla mientras lo esté.
- El mínimo código que cumple. Sin dependencias nuevas para lo que resuelven pocas líneas.

## Arquitectura en dos capas

1. **Documento.** Todo el contenido es HTML estático, legible y navegable sin JavaScript ni WebGL. Los textos viven en un juego de archivos por idioma; las rutas, en una sola lista. De ahí salen páginas, menús, migas, datos estructurados y sitemap.
2. **Escena.** Un lienzo fijo (`#universo`) y decorativo: sin texto, sin foco y sin eventos de puntero. Tiene transparencia: en pantalla ancha los títulos gigantes van detrás y los astros los tapan.

`html[data-viaje]` dice en qué estado está la escena: `espera` (hay WebGL2 y las escenas ya nacen en capas fijas), `vivo` (dibujando) o `no` (sin WebGL2 útil: flujo normal y fondo en CSS). Sin JavaScript el atributo no existe y vale lo mismo que `no`.

Con movimiento reducido o en pausa se dibuja un fotograma quieto por tramo (`QUIETOS` en `viaje.ts`). La visibilidad del contenido nunca depende del bucle de animación. Solo dos cosas del lienzo casan con el documento: el anillo del `portal`, que se coloca sobre la «O» del nombre, y el hueco del `agujero`, donde va el título final.

### Motor (`src/universo/`)

WebGL2 propio, sin dependencias, texturas descargadas ni modelos: todo es procedural.

- `arranque.ts`: botón de pausa y montaje de la escena. `viaje.ts`: une scroll, enlaces, foco y preferencias con el motor.
- `nucleo/recorrido.ts` (del scroll a la cámara) y `nucleo/tiempo.ts` (suavizado, ritmo, calidad): lógica pura, con pruebas en Vitest. En reposo se dibuja a 30 fps; con actividad, a 60.
- `nucleo/motor.ts`: cielo, astros, polvo, resplandor y revelado, con tres niveles de calidad. `nucleo/pincel.ts`: qué se puede dibujar. `nucleo/glsl.ts`: biblioteca común de los sombreadores.
- La pausa guarda `viaje-pausa` en `localStorage`, alterna `html[data-pausa]` y avisa con el evento `viaje-pausa`. Un script en línea del `<head>` (`Universo.astro`) la aplica antes de pintar.

### Contrato de un astro

`src/universo/astros/<id>.ts` exporta `const astro: Astro` (interfaz en `motor.ts`). El `id` es el de su escena y se carga por proximidad. Los archivos con `_` delante son piezas comunes.

- Está en el origen y `radio` contiene todo lo que dibuja. `tomas` son los encuadres de cámara, de p = 0 a p = 1; con `desvio` y `desvioV` se deja sitio al texto.
- `p` es el avance de la escena (0 llegada, 1 salida; negativo llegando, más de 1 alejándose). `t` solo mueve lo ambiental. **Mismo p y t, mismos píxeles**: sin estado acumulado ni `Math.random()`.
- Color lineal HDR con alfa premultiplicada: 1 tapa y 0 suma luz. El resplandor lo pone el motor.
- `uFoco` y `uFocoK`: servicio señalado, numerado en el orden de `fichas` de su escena.
- Lo que se calcula una sola vez (texturas horneadas) va en `adelantar`, a trozos pequeños: el motor pide uno por fotograma desde la escena vecina, y así un teléfono no se queda parado.
- Si al cruzarla deprisa una escena parpadea, `prisa` dice desde qué velocidad se ve en larga exposición (lo que se mueve deja trazo).
- `demanda` y `regreso` se montan con las piezas de `astros/_origen/`: `comun.ts` convierte el avance en el estado de todo (`guion` → `Cuadro` → `datos`) y cada pieza (`mundo`, `roca`, `golpes`, `agua`, `gente`, `sistema`, `cosmos`) solo dibuja ese estado. `demanda` cuenta la acreción, así nacen los planetas: cada luz es una roca que cae y cada roca, un cliente. Sus tiempos son de película; `aPelicula` y `aRollo` los pasan de y a scroll. Los botones de `demanda` quitan una condición (`falta`), que llega por `uFoco` y `uFocoK`; un bloque con `data-mando` no se señala solo y apaga una opción antes de encender la siguiente.
- Los pasos de los bucles dependen de `uCalidad`. Nada parpadea a más de dos veces por segundo en una zona grande (WCAG 2.3.1).

## Comandos

| Para | Comando |
| --- | --- |
| Instalar | `pnpm install --frozen-lockfile` |
| Desarrollo | `pnpm dev` |
| Tipos | `pnpm check` |
| Pruebas de lógica | `pnpm test` |
| Compilar | `pnpm build` |
| Comprobaciones de publicación | `pnpm check:release` (con `--strict` para producción: falla si queda algo pendiente del dueño) |
| Recorrido en navegador | `pnpm e2e` (Chrome del sistema, 360 y 1280 px, un solo worker) |
| Una sola prueba de navegador, sobre el `dist/` que haya | `pnpm e2e -g "<título>"` |
| Ver un astro suelto | `pnpm dev` y abrir `/lab/?a=<astro>&p=0.5&t=4&nivel=2` |
| Fotografiar un astro | `node scripts/foto.mjs <astro> --p=0,0.5,1 --talla 390x844 --foco 2 --salida <hoja.png>` |
| Fotografiar la web con su escena | `node scripts/recorrido.mjs --en=portal:0,gigante:0.5 --ruta /es/ --salida <hoja.png>` |
| Ver como en Cloudflare, en local | `pnpm local` |
| Publicar vista previa a mano | `pnpm run deploy` |

Los dos guiones de fotos necesitan `pnpm dev` en marcha y avisan de los errores de consola. `/lab/` solo existe en desarrollo.

Ayudas de prueba en la URL, para máquinas sin GPU: `?software` permite dibujar por software, `?directo` pinta el fotograma exacto del scroll sin inercia y se para, y `&nivel=0` baja la calidad.

Antes de cada commit: `pnpm check && pnpm test && pnpm build && pnpm check:release`, y `pnpm e2e` si cambia lo que se ve.

Cada push a `main` ejecuta `.github/workflows/desplegar.yml`, que comprueba, compila y publica en la rama `preview` de Cloudflare Pages (https://preview.optimyzejersey.pages.dev, con `noindex`). El flujo necesita los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en GitHub. Si faltan, avisa y omite la publicación.

Para publicar en producción, ejecuta ese flujo en GitHub Actions sobre `main` con la opción `produccion` activada. Solo publica en la rama `main` de Pages si pasa `pnpm check:release --strict`. Conecta el dominio público cuando estén resueltos los pendientes de producción.

## Dónde está cada cosa

- `src/textos/rutas.ts`: todas las páginas, con URL, título, H1, descripción y servicios de cada una. `escenas.ts`: orden y duración de las 13 escenas, y qué servicios señala cada una. `tipos.ts`: forma de los textos.
- `src/textos/<idioma>/`: un archivo por página de área o servicio, con el `id` de su ruta. Con `_` delante, los comunes: `_comun` (interfaz), `_inicio` (portada), `_paginas` (paquetes, preguntas, nosotros…) y `_privacidad`.
- `src/textos/negocio.ts`: datos del negocio, precios y lo que confirma el dueño (`textos`, `avisoPrivacidad`, `perfiles`). Mientras un `confirmado` sea `false`, la página lleva `data-pendiente` y `pnpm check:release --strict` falla.
- `src/pages/`: la portada de cada idioma, la 404 y `[...ruta].astro`, que genera las demás con la plantilla de su tipo.
- `src/components/`: `Viaje.astro` (portada), `PaginaServicio`, `Catalogo`, `Paquetes`, `Preguntas`, `Nosotros`, `Contacto` y `Privacidad` (plantillas); `Cabecera`, `Pie`, `Titular`, `Cierre`, `Dudas`, `Constelacion` y `DatosEstructurados` (piezas). `src/layouts/Universo.astro` es el esqueleto común y `src/lib/paginas.ts`, lo que comparten las plantillas.
- `src/estilos/`: `base.css` (variables, letra y piezas comunes), `viaje.css` (portada) y `pagina.css` (resto). Una sola letra, Mona Sans variable: la jerarquía sale del tamaño, el peso y la anchura.
- `src/seguimiento/`: lista de lo que falta para publicar. Solo sale en desarrollo y en la vista previa.
- `scripts/check-release.mjs`: la puerta de publicación. Mira `dist/`: metadatos, datos estructurados, precios, enlaces y anclas, catálogo completo, pesos y pendientes.
- `e2e/`: `documento.spec.ts` (sin WebGL, sin JavaScript, geometría y precios), `escena.spec.ts` (lienzo, foco, movimiento reducido y pausa) y `destellos.spec.ts` (WCAG 2.3.1).

### Añadir un servicio

1. Si cabe en una página que ya existe, añade su ficha (`id` y `ancla`) a esa ruta en `rutas.ts` y su texto en `fichas` de los dos idiomas. Si necesita página propia, añade además un elemento a `rutas` y un archivo de texto por idioma.
2. Añade el `id` a `fichas` de una escena en `escenas.ts`: cada servicio sale una sola vez en el viaje.
3. El astro de esa escena tiene que dibujar un elemento más para el foco nuevo.

`pnpm check`, `pnpm test` y `pnpm check:release` avisan si falta alguna pieza de los dos primeros pasos; el tercero se mira con `foto.mjs --foco`.

## Tareas

Las fichas de construcción están en `docs/roadmap/tasks/WEB-*.json`. El resto de la hoja de ruta es local y no se versiona.
