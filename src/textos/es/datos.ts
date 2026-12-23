import type { TextoServicio } from '../tipos';

export default {
  menu: 'Datos y paneles',
  respuesta:
    'El análisis de datos consiste en reunir los registros que ya tienes, como ventas, reservas, horas y facturas, para ver qué está pasando y decidir. En Optimyze lo hacemos en Jersey (Islas del Canal) para pequeñas y medianas empresas. Recibes cifras con definiciones claras, un panel que se entiende sin ayuda y a alguien que repasa contigo los resultados.',
  resumen: 'Reunimos registros dispersos para que veas ventas, carga de trabajo y margen en un solo sitio y decidas con pruebas.',
  fichas: {
    'preparacion-de-datos': {
      corto: 'Preparación',
      nombre: 'Preparación y limpieza de datos',
      problema: 'El mismo cliente sale tres veces: con su nombre completo, con iniciales y como «Dave furgoneta». Cada total depende de quién lo sume.',
      hacemos: 'Reunimos los archivos y sistemas que usas, quitamos duplicados y acordamos qué fuente vale para cada cifra. Los originales se quedan como estaban.',
      recibes: ['Un conjunto de datos limpio, con sus fuentes anotadas', 'Una lista de huecos y dudas para que los resuelvas', 'Reglas sencillas para que el desorden no vuelva'],
      medimos: 'Duplicados, campos vacíos y totales que no coinciden entre fuentes.',
    },
    'paneles-de-control': {
      corto: 'Paneles',
      nombre: 'Paneles e indicadores',
      problema: 'Tu programa te da cuarenta gráficos. Aun así, llamas a la oficina para saber cómo va la semana.',
      hacemos: 'Partimos de las decisiones que tomas cada semana y elegimos las pocas cifras que influyen en ellas: ventas, reservas, tiempo por encargo, consultas ganadas o margen.',
      recibes: ['Una pantalla con los indicadores acordados', 'Una frase que explica cómo se calcula cada uno', 'Actualización desde tus sistemas cuando lo permiten'],
      medimos: 'Decisiones tomadas con el panel y tiempo dedicado a preparar informes.',
    },
    'analisis-de-negocio': {
      corto: 'Análisis',
      nombre: 'Análisis de negocio: dónde actuar',
      problema: 'Las ventas suben y no sabes decir por qué. Puede ser un tipo de cliente nuevo, un canal o un buen mes.',
      hacemos: 'Separamos las cifras por servicio, tipo de cliente, canal y temporada, y buscamos diferencias que justifiquen hacer algo. También te decimos cuándo los datos no alcanzan para responder.',
      recibes: ['Un informe corto que contesta a tu pregunta', 'Las dos o tres diferencias que más pesan', 'Una propuesta que puedes probar a pequeña escala'],
      medimos: 'Si el cambio que hiciste movió la cifra que vigilábamos.',
    },
    'prediccion-de-demanda': {
      corto: 'Previsión',
      nombre: 'Previsión de demanda y su incertidumbre',
      problema: 'Pides género y repartes turnos por intuición. Hay semanas en que aciertas y otras que acaban en la basura o en horas extra.',
      hacemos: 'Si hay historial suficiente, estimamos las reservas o la carga de las próximas semanas y te damos un margen. Después lo comparamos con lo que ocurrió.',
      recibes: ['Una previsión con cifra baja, probable y alta', 'Un registro de cuánto se desviaron las anteriores'],
      medimos: 'La distancia entre la previsión y la realidad, comparada con tu cálculo de siempre.',
      nota: 'Con poco historial, o tras un cambio grande, te diremos que es pronto para prever.',
    },
    'seguimiento-de-gestion': {
      corto: 'Seguimiento',
      nombre: 'Seguimiento periódico con dirección',
      problema: 'Llega el informe, todos dicen «qué interesante» y nadie vuelve a abrirlo.',
      hacemos: 'Repasamos las cifras contigo cada cierto tiempo, vemos qué se ha desviado y acordamos un solo paso siguiente.',
      recibes: ['Una reunión con un orden fijo', 'Una nota de cada decisión, con persona y fecha'],
      medimos: 'Decisiones cumplidas al llegar la siguiente reunión.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta trabajar con tus datos',
    parrafos: [
      'Lo que más pesa en el precio es la preparación: cuántas fuentes hay, lo desordenadas que están y si se pueden conectar. Un trabajo pequeño y bien delimitado, como un panel con una sola fuente limpia, puede hacerse como mejora suelta, por £650. Lo demás se presupuesta por escrito. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'De una pregunta a una decisión',
    pasos: [
      { nombre: 'Tu pregunta', texto: 'Empezamos por algo que tengas que decidir, como qué servicio promocionar.' },
      { nombre: 'Una muestra', texto: 'Miramos una parte pequeña de tus datos para ver si pueden responder.' },
      { nombre: 'El análisis', texto: 'Trabajamos con los mínimos datos personales y te explicamos cada paso.' },
      { nombre: 'La decisión', texto: 'La tomas tú. Acordamos cómo sabrás si acertaste.' },
    ],
  },
  ejemplo: {
    titulo: 'Una cafetería llena que sigue con dudas',
    parrafos: [
      'Imagina una cafetería que abre todos los días porque siempre lo ha hecho. La caja sabe qué se vende cada hora y el cuadrante sabe quién trabajaba. Nadie los ha puesto juntos.',
      'Con las dos cosas en una pantalla, su dueño podría ver qué horas cubren su propio coste. Quizá acortaría una tarde durante un mes, para comprobar si esos clientes vienen a otra hora o dejan de venir.',
    ],
  },
  preguntas: [
    {
      p: '¿Qué indicadores debe seguir una pyme?',
      r: 'Pocos, y cada uno unido a una decisión. A muchos negocios de servicios les bastan estos: consultas recibidas, cuántas acaban en encargo, horas por encargo frente a las presupuestadas, margen por servicio y dinero pendiente de cobro. Si una cifra sube o baja y tú no harías nada distinto, deja de seguirla.',
    },
    {
      p: '¿Mis datos sirven para prever la demanda?',
      r: 'Pueden servir si tienes registros con fecha de ventas o reservas que cubran tus temporadas altas y bajas, mejor si es más de una vez. Además, tienen que haberse apuntado siempre igual. Si a mitad de camino cambiaste precios, horarios o servicios, la previsión será más floja. Lo comprobamos con una muestra antes de proponerte ningún trabajo.',
    },
    {
      p: '¿Podéis trabajar con nuestras hojas de cálculo?',
      r: 'Sí. A muchos negocios pequeños les basta con una hoja bien organizada. Buscamos fórmulas rotas, fechas mezcladas y clientes duplicados, y la dejamos de forma que nadie la estropee sin querer. Solo propondríamos otra herramienta si varias personas tienen que editarla a la vez o si ya va demasiado lenta.',
    },
  ],
  accion: 'Quiero ver claros mis números',
  asunto: 'Datos y paneles',
} satisfies TextoServicio;
