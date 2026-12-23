import type { TextoServicio } from '../tipos';

export default {
  menu: 'Marketing',
  respuesta:
    'En Optimyze hacemos marketing digital en Jersey (Islas del Canal) para pequeñas y medianas empresas que quieren más clientes adecuados y poder atenderlos bien. Definimos objetivo, público, mensaje y canal, y antes comprobamos quién va a responder, presupuestar y cumplir. Así la campaña trae trabajo que puedes hacer.',
  resumen: 'Campañas, correo y fidelización, con alguien preparado para responder cuando lleguen las consultas.',
  fichas: {
    'marketing-y-campanas': {
      corto: 'Campañas',
      nombre: 'Campañas: objetivo, público, mensaje y canal',
      problema:
        'El marketing funciona. Por eso mismo puede hacer daño: una buena campaña llena el mismo día el teléfono, el correo y la agenda. Si nadie contesta o no quedan horas, has pagado por decepcionar a gente que quería comprarte.',
      hacemos:
        'Primero seguimos una consulta real, del mensaje al cobro, y calculamos cuántas más puedes atender por semana. Si algo falla, lo arreglamos o hacemos la campaña más pequeña. Después elegimos un objetivo, un público y una oferta, y publicamos donde esa gente ya mira.',
      recibes: [
        'Un plan de campaña de una página, con presupuesto y fechas',
        'Los anuncios, los textos y la página de destino que haga falta',
        'Un responsable y una respuesta preparada para cada vía de entrada',
        'Una revisión con lo que se repite, se cambia o se deja',
      ],
      medimos:
        'Contamos consultas adecuadas, presupuestos, ventas y margen frente a lo gastado. Las visualizaciones ayudan a corregir un anuncio, pero no pagan nóminas.',
      nota: 'Tú apruebas el mensaje y el tope de gasto. Si hoy no puedes atender más trabajo, te aconsejaremos esperar.',
    },
    'correo-y-comunicacion': {
      corto: 'Correo',
      nombre: 'Email marketing y seguimiento',
      problema: 'Alguien pide precio, lo recibe y no vuelve a saber de ti. O le llega la misma oferta cada semana hasta que se da de baja.',
      hacemos:
        'Escribimos mensajes ligados a un momento: una bienvenida, el recordatorio de una cita, una pregunta unos días después del presupuesto. Cada uno llega por un motivo y se detiene cuando la persona contesta.',
      recibes: [
        'Las secuencias escritas y montadas en tu herramienta de correo',
        'Una lista limpia, con el permiso y el origen anotados',
      ],
      medimos: 'Miramos respuestas, reservas y presupuestos recuperados, y también las bajas, que avisan cuando te pasas.',
      nota: 'No compramos listas.',
    },
    'fidelizacion-y-reputacion': {
      corto: 'Fidelización',
      nombre: 'Fidelización, reseñas y clientes que vuelven',
      problema: 'Persigues clientes nuevos mientras los contentos se olvidan de volver, y su buena opinión nunca llega a Google.',
      hacemos:
        'Elegimos cuándo preguntar qué tal fue e invitamos a todos los clientes a dejar una reseña. Si te conviene un programa de fidelización, calculamos lo que cuesta cada recompensa antes de anunciarlo.',
      recibes: [
        'Una forma de pedir reseñas y una guía para contestarlas',
        'Un programa de fidelización que tu margen aguante',
      ],
      medimos: 'Comparamos cuántos clientes vuelven y qué queda después de pagar la recompensa.',
      nota: 'Se premia volver a comprar, nunca dejar una reseña. No escribimos, compramos ni filtramos opiniones.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta el marketing en Jersey',
    parrafos: [
      'Puedes contratar una sola cosa. El SEO cuesta £295 al mes; el contenido y la publicación en redes, £495; la gestión de anuncios, £295, con la inversión aparte. Las campañas puntuales, el correo y los programas de fidelización se presupuestan por escrito según las piezas.',
      'El paquete Luz guía junta web, contenido, SEO y medición: £2.940 de puesta en marcha y £895 al mes, con un mínimo de seis meses. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Qué miramos antes de gastar una libra tuya',
    pasos: [
      { nombre: 'Capacidad', texto: 'Cuántos clientes más caben en la semana y en qué servicio.' },
      { nombre: 'Respuesta', texto: 'Quién contesta y qué pasa cuando esa persona libra.' },
      { nombre: 'Margen', texto: 'Qué deja cada venta, para no anunciar un trabajo que pierde dinero.' },
      { nombre: 'Campaña', texto: 'Empezamos con un tamaño que puedas atender y subimos si los resultados lo permiten.' },
    ],
  },
  ejemplo: {
    titulo: 'La peluquería llena el sábado y vacía el martes',
    parrafos: [
      'Una peluquería de St Helier quiere anunciarse porque tiene días flojos. Pero la gente pide el sábado, que está lleno, y el teléfono suena mientras todos tienen las manos en el tinte. Un anuncio general traería más llamadas perdidas.',
      'Primero se abren las reservas en línea, con los huecos a la vista, y una persona devuelve las llamadas a horas fijas. Después sale la campaña, solo para citas de color de martes a jueves. La dueña cuenta huecos ocupados.',
    ],
  },
  preguntas: [
    {
      p: '¿Necesito marketing u otra cosa?',
      r: 'Necesitas marketing si puedes atender más trabajo y te conoce poca gente. Si las consultas se quedan sin respuesta, necesitas seguimiento. Si vendes mucho y no ves el beneficio, mira los precios y las operaciones. Apunta qué pasó con tus diez últimas consultas: donde se pararon casi todas es por donde hay que empezar.',
    },
    {
      p: '¿Una foto, un diseño o un CRM son marketing?',
      r: 'Son partes de la misma venta, y cada una hace un trabajo distinto. La fotografía enseña lo que ofreces. El diseño hace que se entienda. La campaña lo acerca a un público. Alguien de tu equipo contesta. El CRM guarda lo hablado y el siguiente paso. Operaciones entrega lo prometido. Si compras una y esperas el trabajo de las seis, te vas a llevar un disgusto.',
    },
    {
      p: '¿Cuánto debería invertir en marketing un negocio de Jersey?',
      r: 'Calcúlalo desde el margen que te deja un cliente nuevo, no desde un porcentaje leído por ahí. Decide qué parte de ese margen darías por conseguirlo, multiplícala por los clientes que puedes atender y tendrás el tope. Si no sabes el margen de cada venta, averígualo antes de anunciarte.',
    },
    {
      p: '¿Cómo consigo más reseñas en Google?',
      r: 'Pídesela a todos los clientes poco después de terminar, con un enlace directo y una frase corta. No ofrezcas descuentos a cambio ni se la pidas solo a los contentos: engaña a quien las lee e incumple las normas de Google. Contesta a todas, también a las malas, con calma y con una forma de arreglarlo.',
    },
    {
      p: '¿Cómo sabéis si una campaña funcionó?',
      r: 'La comparamos con un objetivo fijado de antemano y con el periodo anterior. Anotamos de dónde vino cada consulta, si encajaba y si acabó en venta. Con pocas consultas al mes, una semana buena demuestra muy poco, así que también preguntamos a los clientes cómo te encontraron.',
    },
  ],
  accion: 'Quiero clientes a los que pueda atender bien',
  asunto: 'Marketing para mi negocio',
} satisfies TextoServicio;
