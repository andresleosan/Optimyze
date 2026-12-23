import type { TextoServicio } from '../tipos';

export default {
  menu: 'Mejora de procesos',
  respuesta:
    'La mejora de procesos consiste en dibujar cómo se hace hoy una tarea, quitar los pasos que no aportan y dejar escrita la nueva forma para que todos la sigan. En Optimyze trabajamos con equipos pequeños y medianos en Jersey (Islas del Canal). Te conviene si el mismo trabajo sale distinto según quién lo haga.',
  resumen: 'Dibujamos cómo se trabaja hoy, quitamos los pasos que sobran y dejamos instrucciones claras que tu equipo puede seguir.',
  fichas: {
    'rediseno-de-procesos': {
      corto: 'Rediseño',
      nombre: 'Mapa y rediseño de procesos',
      problema: 'Los datos de un cliente se escriben en un correo, luego en una hoja de cálculo y luego en la factura. Cada copia lleva tiempo y abre la puerta a un error.',
      hacemos: 'Nos sentamos con quienes hacen el trabajo y dibujamos cada paso, esperas incluidas. Después los cuestionamos uno por uno: quién lo necesita y qué pasaría si desapareciera.',
      recibes: ['El mapa del proceso actual en una página', 'La versión nueva, con menos pasos y menos cambios de manos', 'Una prueba con un caso normal y una excepción'],
      medimos: 'Tiempo de principio a fin y veces que una tarea vuelve al paso anterior.',
    },
    'procedimientos-de-trabajo': {
      corto: 'Procedimientos',
      nombre: 'Procedimientos y listas de verificación',
      problema: 'La forma correcta de hacerlo está en la cabeza de una persona. Cuando se va de vacaciones, el equipo improvisa.',
      hacemos: 'Observamos a quien hace bien la tarea y la escribimos en pasos cortos, con fotos cuando ayudan. Antes de darla por buena, la prueba alguien que nunca la ha hecho.',
      recibes: ['Un procedimiento por cada tarea acordada', 'Listas para abrir, entregar o cerrar', 'Un criterio claro de cuándo el trabajo está terminado'],
      medimos: 'Errores y trabajo repetido antes y después, y cuántas veces tiene que preguntar alguien nuevo.',
    },
    'gestion-documental': {
      corto: 'Documentos',
      nombre: 'Gestión documental y base de conocimiento',
      problema: 'Hay tres versiones de la lista de precios y la buena está en el correo de alguien.',
      hacemos: 'Reunimos los documentos que usáis, elegimos la versión válida de cada uno y los ponemos donde el equipo pueda buscarlos. Puede ser en Notion o en una herramienta que ya pagas.',
      recibes: ['Un solo sitio donde buscar, con un orden que se entiende', 'Permisos según la función', 'Una regla sobre quién actualiza cada cosa'],
      medimos: 'Cuánto se tarda en encontrar cinco documentos de uso diario.',
    },
    'formacion-y-soporte': {
      corto: 'Formación',
      nombre: 'Formación y soporte después del cambio',
      problema: 'El lunes se estrena una forma nueva de trabajar. El viernes, medio equipo ha vuelto a la de antes.',
      hacemos: 'Formamos con vuestros propios casos, apuntamos lo que no encaja con el día a día y lo corregimos.',
      recibes: ['Sesiones prácticas con trabajos recientes', 'Una guía breve para consultar', 'Un registro de incidencias y de lo que hicimos con cada una'],
      medimos: 'Cuántos trabajos siguen el proceso nuevo unas semanas después.',
      nota: 'Hace falta una persona del equipo que cuide el proceso cuando nosotros nos vayamos.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta rediseñar un proceso',
    parrafos: [
      'Un proceso con principio y final claros puede hacerse como mejora suelta, por £650. El precio sube cuando intervienen varios equipos, cuando el proceso cambia según el cliente o cuando hay muchos documentos que ordenar.',
      'Si no sabes por cuál empezar, la revisión inicial de £390 te da el orden. Todo lo que sea mayor se presupuesta por escrito antes de empezar. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Cómo cambiar un proceso sin parar el negocio',
    pasos: [
      { nombre: 'Elegir uno', texto: 'Escogemos un proceso que se repita mucho y dé problemas. De uno en uno.' },
      { nombre: 'Dibujarlo tal como es', texto: 'Los atajos y las notas en un papel suelto también cuentan. Suelen explicar por qué nadie usa la versión oficial.' },
      { nombre: 'Probar la versión nueva', texto: 'Unas pocas personas la usan durante un periodo corto y acordado. Las demás siguen como siempre.' },
      { nombre: 'Escribirlo y entregarlo', texto: 'Cuando funciona, se convierte en un procedimiento con una persona a cargo.' },
    ],
  },
  ejemplo: {
    titulo: 'Una empresa de limpieza y sus llaves',
    parrafos: [
      'Piensa en una empresa de limpieza que atiende alojamientos turísticos. La reserva llega por correo, el código de la puerta por mensaje y lo que pide cada propietario está apuntado en una pizarra de la oficina.',
      'El proceso nuevo podría caber en una ficha por alojamiento: fecha, acceso, peticiones y una foto al terminar. Para comprobarlo, contaríamos las llamadas que piden un código, dos semanas antes del cambio y dos semanas después.',
    ],
  },
  preguntas: [
    {
      p: '¿Qué es un mapa de procesos?',
      r: 'Es un dibujo de cómo se hace una tarea, paso a paso, desde lo que la inicia hasta lo que la termina. Muestra quién hace cada paso, con qué herramienta y dónde se queda esperando el trabajo. Para que sirva tiene que contar lo que ocurre de verdad, con sus apaños.',
    },
    {
      p: '¿Cómo se escribe un manual de procedimientos?',
      r: 'Empieza por una tarea que falle a menudo y mira cómo la hace quien la hace bien. Escribe cada paso como una instrucción que empiece por un verbo, añade una foto si ahorra palabras y explica cómo es un buen resultado. Luego dáselo a alguien que nunca haya hecho esa tarea y corrige cada punto donde dude.',
    },
    {
      p: '¿Tenemos que cambiar de herramientas?',
      r: 'Muchas veces no. Buena parte de los problemas viene de pasos poco claros, y una herramienta nueva solo los cambiaría de sitio. Primero miramos qué pueden hacer las que ya tenéis y las adaptamos. Si alguna estorba de verdad, te explicamos por qué, qué opciones hay y qué supone el cambio. La decisión es tuya.',
    },
  ],
  accion: 'Quiero arreglar un proceso',
  asunto: 'Mejora de procesos',
} satisfies TextoServicio;
