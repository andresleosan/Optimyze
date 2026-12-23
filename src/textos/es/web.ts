import type { TextoServicio } from '../tipos';

export default {
  menu: 'Páginas web',
  respuesta:
    'En Optimyze hacemos diseño web en Jersey (Islas del Canal) para pequeñas y medianas empresas que quieren recibir más consultas útiles. Planificamos las páginas según lo que preguntan tus clientes antes de comprar, escribimos los textos, construimos la web y medimos cuánta gente se pone en contacto. Una web de hasta ocho páginas cuesta £2.600, con textos y medición.',
  resumen: 'Webs y landing pages que explican lo que vendes, resuelven las dudas de siempre y facilitan el contacto.',
  fichas: {
    'web-orientada-a-ventas': {
      corto: 'Web de venta',
      nombre: 'Webs orientadas a la venta',
      problema:
        'Alguien oye hablar de ti, te busca y encuentra una página que dice que te apasiona la calidad. Sigue sin saber qué haces, si llegas a su parroquia o cuánto cuesta más o menos. Llama a otro.',
      hacemos:
        'Preguntamos qué quiere saber un cliente antes de decir que sí y damos un sitio a cada respuesta. Cada servicio tiene su página, con fotos reales, la zona que cubres y un siguiente paso claro.',
      recibes: [
        'Hasta ocho páginas planificadas, escritas y construidas',
        'Textos que has leído, corregido y aprobado',
        'Una web que funciona en el móvil y que los buscadores pueden leer',
        'La medición de las consultas que trae cada página',
      ],
      medimos: 'Consultas recibidas, de qué página vienen y cuántas son del trabajo que te interesa.',
      nota: 'Tú confirmas precios, servicios y todo lo que se diga de tu trabajo. No publicamos opiniones ni cifras que no puedas enseñarnos.',
    },
    'landing-page': {
      corto: 'Landing page',
      nombre: 'Landing pages para una sola oferta',
      problema:
        'Pagas un anuncio de un servicio concreto y mandas a la gente a tu portada. Allí tienen que buscar lo que prometía el anuncio, y muchos no lo harán.',
      hacemos:
        'Creamos una sola página para esa oferta. Repite lo que decía el anuncio, explica qué incluye, responde a las dudas principales y pide una única cosa: una llamada, un correo o una reserva.',
      recibes: ['Una página con texto y dirección propios', 'Una sola acción, siempre a la vista', 'El recuento de visitas y consultas'],
      medimos: 'Cuántas de las personas que llegan se ponen en contacto.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta una web en Jersey',
    parrafos: [
      'Con nosotros, una web de hasta ocho páginas en un idioma cuesta £2.600, con los textos y la medición de consultas. El segundo idioma suma £590. Una landing de una página puede hacerse como mejora suelta, por £650.',
      'Las tiendas en línea, los sistemas de reservas y la fotografía se presupuestan aparte. También el dominio, el alojamiento y las licencias de terceros. Si además quieres contenido y trabajo en buscadores cada mes, el paquete Luz guía (captación y ventas) incluye la web: £2.940 de puesta en marcha y £895 al mes, con un mínimo de seis meses. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Cómo la planificamos, escribimos y construimos',
    pasos: [
      { nombre: 'Escuchar', texto: 'Leemos las preguntas que ya te mandan tus clientes. Suelen darnos la mitad del texto.' },
      { nombre: 'Escribir primero', texto: 'Apruebas las palabras antes que el diseño, para que nadie rellene huecos con lo que quepa.' },
      { nombre: 'Construir y revisar', texto: 'Probamos en móviles y con conexiones lentas, y hacemos nosotros mismos el recorrido hasta el contacto.' },
      { nombre: 'Medir tras publicar', texto: 'Con visitas reales, miramos qué páginas traen consultas y cuáles se abandonan.' },
    ],
  },
  ejemplo: {
    titulo: 'Un jardinero que solo quiere mantenimiento',
    parrafos: [
      'Imagina un jardinero de St Brelade cuya web dice «todo tipo de jardinería». Le piden limpiezas de un solo día, y lo que su negocio necesita es mantenimiento fijo.',
      'Pondríamos el mantenimiento delante: cada cuánto, qué incluye la visita, a qué parroquias llega y qué hace variar el precio. Las limpiezas pasarían a una segunda página. Después de publicar, contaríamos cuántas consultas piden visitas regulares, que es el dato que importa a este negocio.',
    ],
  },
  preguntas: [
    {
      p: '¿Cuánto cuesta una página web en Jersey?',
      r: 'El precio de Optimyze es de £2.600 por una web de hasta ocho páginas, con textos y medición. En otros sitios depende de lo que incluya, así que pregunta lo mismo a todos: quién escribe, cuántas rondas de cambios hay, a nombre de quién queda el dominio, qué se paga cada año y qué pasa si te vas. Dos presupuestos parecidos pueden cubrir trabajos muy distintos.',
    },
    {
      p: '¿Necesito una web completa o una landing?',
      r: 'Elige una landing si tienes una sola oferta y una forma de llevar gente hasta ella, como un anuncio o un envío de correo. Elige una web completa si vendes varios servicios, si te buscan por tu nombre o si quieres aparecer en Google con búsquedas distintas. Puedes empezar por una página y añadir el resto más adelante.',
    },
    {
      p: '¿Podéis mejorar mi web actual?',
      r: 'Sí, si la base está bien. Miramos cómo está hecha, si puedes editarla y qué páginas ya traen visitas, porque esas hay que tratarlas con cuidado. A veces basta con mejores textos, un contacto más claro y algunos arreglos técnicos. Si repararla sale más caro que empezar de nuevo, te enseñamos por qué y decides tú.',
    },
    {
      p: '¿Cuánto se tarda en hacer una web?',
      r: 'Depende sobre todo del contenido: cuándo podemos hablar contigo, quién aprueba los textos y si hay fotos. La construcción es más fácil de calcular. Acordamos por escrito un calendario con las fechas de tus revisiones, para que sepas qué necesitamos de ti y cuándo. Si abres un día concreto, dínoslo al principio.',
    },
  ],
  accion: 'Quiero una web que me traiga consultas',
  asunto: 'Web nueva',
} satisfies TextoServicio;
