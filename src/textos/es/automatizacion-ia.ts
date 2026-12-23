import type { TextoServicio } from '../tipos';

export default {
  menu: 'Automatización e IA',
  respuesta:
    'La automatización con IA se encarga de tareas que tu equipo repite cada día: avisos, seguimiento, borradores y lectura de facturas. La ponemos en marcha en pequeñas empresas de Jersey (Islas del Canal), con tus herramientas actuales cuando lo permiten. Antes de activar nada, acordamos qué hace sola y qué pasos tiene que aprobar una persona.',
  resumen: 'Avisos, documentos, facturas y seguimiento que avanzan solos, con una persona que revisa lo importante.',
  fichas: {
    automatizacion: {
      corto: 'Automatización',
      nombre: 'Qué conviene automatizar primero',
      problema: 'Un presupuesto salió hace diez días. Nadie lo ha seguido, porque quien los sigue estaba ocupado enviando otros.',
      hacemos: 'Buscamos tareas que se repitan, sigan una regla y no exijan criterio: asignar un trabajo, enviar un aviso, rellenar un documento. Fijamos la regla y decidimos qué ocurre cuando un caso no encaja.',
      recibes: ['La automatización, probada con tus propios casos', 'Una lista de excepciones y quién recibe cada una', 'Una forma de pararla sin tener que llamarnos'],
      medimos: 'Horas que ocupaba la tarea y tareas que se quedan sin hacer.',
    },
    'agentes-y-asistentes-de-ia': {
      corto: 'Asistentes de IA',
      nombre: 'Asistentes de IA que redactan, clasifican y buscan',
      problema: 'Media mañana se va en leer correos, averiguar qué quiere cada uno y escribir respuestas muy parecidas a las de ayer.',
      hacemos: 'Preparamos un asistente que clasifica los mensajes, busca la respuesta en tus documentos y deja un borrador. Una persona lo lee antes de que llegue al cliente.',
      recibes: ['Un asistente limitado a las fuentes que apruebes', 'Reglas sobre lo que nunca debe contestar solo', 'Una revisión de sus errores durante las primeras semanas de uso'],
      medimos: 'Borradores enviados sin cambios, borradores corregidos y tiempo por respuesta.',
      nota: 'La IA puede sonar segura y equivocarse. Los precios, las quejas y todo lo legal o médico se quedan con una persona.',
    },
    'captura-de-facturas': {
      corto: 'Facturas',
      nombre: 'Captura de facturas con revisión humana',
      problema: 'Las facturas de proveedores llegan en papel, por correo y en fotos hechas desde la furgoneta. Alguien las teclea a fin de mes, ya cansado.',
      hacemos: 'El sistema guarda el original, lee fecha, número, conceptos e importes (OCR) y comprueba que el total cuadra. Lo que no se ve claro queda señalado para que lo mire una persona.',
      recibes: ['Un registro de cada factura, unido a su imagen', 'Una lista de campos dudosos por revisar', 'Un archivo listo para quien lleva tus libros'],
      medimos: 'Tiempo por factura y campos corregidos a mano.',
      nota: 'No aprueba pagos ni decide cómo se contabiliza. Eso corresponde a tu contable.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta automatizar en Jersey',
    parrafos: [
      'Una automatización bien delimitada, entre herramientas que ya lo permiten, puede hacerse como mejora suelta, por £650. El precio sube con el número de herramientas, las excepciones y el estado de tus datos.',
      'Puede haber además un coste mensual del servicio de IA o de la herramienta de automatización. Verás una estimación en el presupuesto, calculada con tu volumen. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Qué sigue en manos de una persona',
    pasos: [
      { nombre: 'Medir la tarea', texto: 'Cada cuánto ocurre, cuánto lleva y qué cuesta un error. Si son diez minutos al mes, mejor dejarla como está.' },
      { nombre: 'Poner el límite', texto: 'Acordamos qué pasos van solos y cuáles esperan un visto bueno. Esa lista la apruebas tú.' },
      { nombre: 'Trabajar en paralelo', texto: 'Durante un tiempo, el sistema prepara y tu equipo lo revisa todo. Después aflojamos los controles.' },
      { nombre: 'Vigilarla', texto: 'Alguien de tu equipo recibe los avisos y sabe cómo detenerla.' },
    ],
  },
  ejemplo: {
    titulo: 'Una empresa de fontanería y sus presupuestos olvidados',
    parrafos: [
      'Supón que una empresa de fontanería envía presupuestos por correo y confía en la memoria para seguirlos. Una automatización podría escribir un recordatorio amable unos días después y dejarlo listo para enviar.',
      'Si el cliente contesta, el recordatorio se detiene y el mensaje llega a quien corresponde. Si es una urgencia, ni siquiera entra en la cola. La empresa compararía cuántos presupuestos acaban en sí, en no o en silencio, antes y después.',
    ],
  },
  preguntas: [
    {
      p: '¿Cómo puedo automatizar mi negocio?',
      r: 'Empieza por una tarea que se repita cada semana y siga siempre los mismos pasos, como los recordatorios de citas. Apunta qué la pone en marcha, qué información necesita y qué puede fallar. Mira si la hace alguna herramienta que ya pagas. Pruébala con unos pocos casos antes de confiarle todos y deja los raros a una persona.',
    },
    {
      p: '¿Quién automatiza pequeños negocios en Jersey?',
      r: 'Nosotros. Optimyze trabaja con pequeñas y medianas empresas de Jersey: estudiamos la tarea, conectamos las herramientas y formamos a tu equipo. Elijas a quien elijas, pide que te enseñe qué pasa con las excepciones, adónde van tus datos, qué se paga al mes y cómo se apaga. Si no te lo explica con claridad, sigue buscando.',
    },
    {
      p: '¿Qué puede hacer hoy la IA por una pyme?',
      r: 'Sirve para clasificar mensajes, resumir documentos largos, encontrar una respuesta en tus archivos, leer facturas y preparar borradores. Falla más cuando la decisión pide un contexto que no tiene o cuando un error pequeño sale caro. Dale tareas en las que revisar cueste menos que hacer.',
    },
    {
      p: '¿Hay ayudas en Jersey para automatizar?',
      r: 'Ahora mismo no, que sepamos. La Productivity Grant de Jersey se cerró a nuevas solicitudes en junio de 2026, y en diciembre de 2026 no encontramos fechas para 2027. Consulta la web de Jersey Business antes de decidir, porque puede cambiar.',
    },
  ],
  accion: 'Quiero dejar de hacer esto a mano',
  asunto: 'Automatización e IA',
} satisfies TextoServicio;
