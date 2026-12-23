import type { TextoServicio } from '../tipos';

export default {
  menu: 'Estudio de mercado',
  respuesta:
    'En Optimyze hacemos estudios de mercado en Jersey (Islas del Canal) para dueños que van a abrir, lanzar algo, crecer o cambiar precios. Averiguamos quién compra, con quién te compara y cuánto pagaría, con métodos que sirven en una isla pequeña. Acabas con una recomendación que puedes aplicar, dudas incluidas.',
  resumen: 'Quién compra, con quién te compara y cuánto pagaría, antes de firmar un alquiler o encargar mercancía.',
  fichas: {
    'estudio-de-mercado': {
      corto: 'Mercado',
      nombre: 'Estudio de clientes y mercado',
      problema:
        'Vas a firmar un local, comprar una máquina o contratar a alguien porque notas que hay demanda. Esa impresión viene de tus clientes actuales, que son justo los que dijeron que sí.',
      hacemos:
        'Escribimos qué tendría que ser cierto para que la decisión salga bien. Luego lo comprobamos con estadísticas oficiales, tus propias ventas, conversaciones con compradores y con gente que eligió a otro, y pruebas pequeñas, como aceptar encargos por adelantado.',
      recibes: [
        'Los tipos de cliente, qué necesitan y cómo compran',
        'Una estimación de la demanda en forma de rango, con su cálculo',
        'Una recomendación: seguir, cambiar algo o parar',
      ],
      medimos: 'Cada suposición queda como confirmada, dudosa o falsa. Cuando abras, comparas los primeros meses con nuestro rango.',
      nota: 'Ningún estudio quita el riesgo. Te dice dónde está y cuánto costaría saber más.',
    },
    'analisis-de-competencia': {
      corto: 'Competencia',
      nombre: 'Análisis de la competencia',
      problema: 'Conoces a tus competidores por el nombre, pero no lo que encuentra un cliente cuando os pide lo mismo a todos.',
      hacemos:
        'Hacemos el camino de quien está eligiendo: qué ve en Google, qué precios son públicos, qué repiten las reseñas. Contamos también a los de fuera de la isla, como las tiendas en línea que envían aquí.',
      recibes: [
        'Una comparación de oferta, mensaje, precios públicos y experiencia de compra',
        'Lo que nadie atiende bien y lo que puedes ignorar',
      ],
      medimos: 'Cada hueco se convierte en un cambio concreto de tu oferta, y miramos si los compradores lo mencionan.',
    },
    'estrategia-de-precios': {
      corto: 'Precios',
      nombre: 'Estrategia de precios',
      problema:
        'Pusiste los precios sumando algo al coste o mirando al de al lado. Unos trabajos dejan margen, otros te tienen ocupado para nada, y no sabes cuáles son cuáles.',
      hacemos:
        'Calculamos lo que cuesta de verdad cada servicio, con desplazamientos, repeticiones y las horas que nadie apunta. Lo comparamos con las alternativas del cliente y proponemos opciones, mínimos, suplementos y descuentos con tope.',
      recibes: [
        'Coste y margen de tus productos o servicios principales',
        'Una propuesta de tarifas, con sus motivos',
        'Un plan para contárselo a tus clientes de siempre',
      ],
      medimos: 'Comparamos margen por trabajo, presupuestos aceptados y clientes perdidos con el periodo anterior.',
      nota: 'El precio final lo decides tú. Hacen falta costes fiables; si no los hay, se empieza por ahí.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta un estudio de mercado',
    parrafos: [
      'Una revisión inicial de hasta seis horas cuesta £390 y deja definida la pregunta. El estudio se presupuesta por escrito antes de empezar.',
      'El precio depende de cuántas personas se entrevistan, cuántos competidores se comparan y si tus datos de ventas están en orden. Si la decisión es pequeña, puede bastar una prueba barata, y te lo diremos. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Cómo investigamos una decisión',
    pasos: [
      { nombre: 'La pregunta', texto: 'Escribimos la decisión en una frase, con su fecha y su coste.' },
      { nombre: 'Lo que ya se sabe', texto: 'Repasamos tus ventas y los datos públicos antes de preguntar a nadie.' },
      { nombre: 'Lo que falta', texto: 'Investigamos solo lo que podría cambiar la respuesta.' },
      { nombre: 'La respuesta', texto: 'Te la presentamos en persona o por llamada, separando hechos de opiniones.' },
    ],
  },
  ejemplo: {
    titulo: 'Una cafetería que piensa en un segundo local',
    parrafos: [
      'La dueña de una cafetería quiere abrir junto a un edificio de oficinas porque «allí hay mucha gente». El estudio cuenta quién pasa a cada hora, pregunta qué comen hoy y prueba una semana de encargos.',
      'Supongamos que pasa mucha gente de martes a jueves y poca los lunes y los viernes. Ahora toca calcular si tres días buenos pagan el alquiler de cinco y si convendría repartir desde la cocina actual.',
    ],
  },
  preguntas: [
    {
      p: '¿Cómo se estudia un mercado tan pequeño como Jersey?',
      r: 'Hablando con menos gente y preguntando mejor. En una isla de este tamaño cuesta completar una encuesta grande, y enseguida te contestan conocidos. Suelen decir más unas conversaciones largas con compradores recientes, tu propio registro de ventas, las estadísticas oficiales y una prueba pequeña con clientes de verdad.',
    },
    {
      p: '¿Cómo pongo precios sin perder clientes?',
      r: 'Empieza por saber qué clientes y qué trabajos te dejan margen, porque quizá no haga falta subirlo todo. Después cambia la estructura antes que la cifra: un mínimo, dos opciones, un suplemento por urgencia. Avisa con tiempo a los habituales y calcula de antemano cuántos te podrías permitir perder.',
    },
    {
      p: '¿En qué se diferencia de una empresa de encuestas?',
      r: 'Una empresa de encuestas mide qué opina un grupo grande, muchas veces con un panel propio. Nosotros ayudamos a un dueño a tomar una decisión, y para eso juntamos compradores, competencia, costes y capacidad. Si necesitas una muestra representativa, por ejemplo para publicar un resultado, te diremos que acudas a una firma especializada.',
    },
  ],
  accion: 'Quiero comprobar una idea antes de invertir',
  asunto: 'Estudio de mercado antes de decidir',
} satisfies TextoServicio;
