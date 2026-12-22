import type { ContenidoServicios } from './tipos';

// Borrador en español de las páginas de servicio. Fuente única: pilares, apoyo, equipo, preguntas y contacto de `es.ts`.
// Pendiente del visto bueno del dueño: mientras `revisado` sea false, la compilación estricta falla.
export const servicios = {
  revisado: false,
  hub: {
    slug: 'servicios',
    nombre: 'Servicios',
    titulo: 'Servicios de marketing para negocios en Jersey | Optimyze',
    descripcion:
      'Marca y oferta, SEO, redes sociales y anuncios, fotografía y vídeo, y diseño web para negocios en Jersey. Mira qué hacemos y cómo trabajamos.',
    h1: 'Servicios de marketing para negocios en Jersey',
    realce: ['Servicios'],
    entrada:
      'Optimyze es un equipo en Jersey que reúne marketing, diseño y producción audiovisual. Estos son los servicios que ofrecemos. Puedes empezar por uno solo, y elegimos los canales según el público y el presupuesto.',
    preguntas: [
      {
        pregunta: '¿Puedo contratar un servicio suelto?',
        respuesta:
          'Sí. Puedes empezar con una sesión de fotos, la edición de un vídeo, un folleto, una revisión de SEO local, la gestión de redes o una campaña. Si varias piezas tienen el mismo objetivo, las preparamos como un solo proyecto.',
      },
      {
        pregunta: 'Mi presupuesto es limitado, ¿qué servicio me conviene primero?',
        respuesta:
          'Depende de dónde esté la dificultad. Si casi nadie te descubre, empezamos por la visibilidad. Si ya recibes visitas pero pocas consultas, empezamos por la oferta y la facilidad de contacto.',
      },
      {
        pregunta: '¿Cómo os pido información y qué coste tiene?',
        respuesta:
          'Escríbenos por correo y cuéntanos qué te gustaría mejorar. Te explicaremos qué opciones encajan y, cuando sepamos qué trabajo incluye, podremos enviarte alcance y precio.',
      },
    ],
  },
  rotulos: {
    inicio: 'Inicio',
    que: 'Qué hacemos',
    paraQuien: 'Para quién es',
    como: 'Cómo trabajamos',
    preguntas: 'Preguntas',
    afines: 'Servicios relacionados',
    todos: 'Todos los servicios',
    migas: 'Migas de pan',
  },
  lista: [
    {
      id: 'marca',
      slug: 'marca',
      pilar: 0,
      nombre: 'Marca y oferta',
      titulo: 'Marca, identidad visual y oferta en Jersey | Optimyze',
      descripcion:
        'Definimos a quién te diriges y qué hace valioso tu servicio, con identidad visual, textos y folletos para tu negocio en Jersey. Hablemos.',
      h1: 'Marca y oferta para negocios en Jersey',
      realce: ['Marca y oferta'],
      entrada:
        'Este servicio responde a una pregunta sencilla: ¿se entiende por qué deberían elegirte? Ayudamos a negocios en Jersey a explicar con claridad qué ofrecen y qué hace valioso su servicio.',
      resumen:
        'Definimos a quién te diriges y cómo explicar lo que haces, con identidad visual, textos y material comercial.',
      partes: [
        {
          nombre: 'Posicionamiento',
          texto:
            'Definimos a quién te diriges y qué hace valioso tu servicio. Con eso claro, resulta más fácil explicarlo de una forma que tus clientes reconozcan como útil para ellos.',
        },
        {
          nombre: 'Identidad visual',
          texto:
            'Diseñamos la identidad visual de tu negocio, para que lo que se ve vaya en la misma dirección que lo que se dice.',
        },
        {
          nombre: 'Textos',
          texto:
            'Redactamos los textos de la web y de los anuncios. Explican tu servicio con claridad y llevan a quien los lee hacia una acción concreta.',
        },
        {
          nombre: 'Folletos y material de venta',
          texto:
            'Preparamos folletos y materiales comerciales que presentan tu oferta de forma ordenada y coherente con el resto de tu marca.',
        },
      ],
      paraQuien:
        'Para negocios en Jersey que hacen bien su trabajo, pero a los que cuesta explicar por qué elegirlos. También para quien ya recibe visitas y pocas consultas.',
      como:
        'Empezamos por entender qué quieres conseguir y qué materiales tienes. Después te proponemos qué producir, dónde utilizarlo y cómo valorar el resultado.',
      preguntas: [
        {
          pregunta: '¿Puedo encargar solo un folleto?',
          respuesta:
            'Sí, un folleto es uno de los trabajos que puedes contratar por separado. Si comparte objetivo con otras piezas, como los textos de la web, podemos prepararlo todo como un solo proyecto.',
        },
        {
          pregunta: 'Tengo poco presupuesto, ¿puedo empezar por la oferta?',
          respuesta:
            'Depende de dónde esté la dificultad. Si ya recibes visitas pero pocas consultas, la oferta, las pruebas de tu trabajo y la facilidad de contacto son un buen punto de partida.',
        },
      ],
      afines: ['web', 'foto-video'],
    },
    {
      id: 'seo',
      slug: 'seo',
      pilar: 1,
      nombre: 'SEO',
      titulo: 'SEO y visibilidad local para negocios en Jersey | Optimyze',
      descripcion:
        'SEO, SEO local y Perfil de Empresa en Google para que te encuentren quienes necesitan lo que haces en Jersey. Cuéntanos qué quieres mejorar.',
      h1: 'SEO para negocios en Jersey',
      realce: ['SEO'],
      entrada:
        'Visibilidad significa que te encuentren las personas que necesitan lo que haces. Trabajamos el posicionamiento en buscadores de negocios en Jersey y elegimos qué reforzar según el público y el presupuesto.',
      resumen:
        'Trabajamos el posicionamiento en buscadores, el SEO local y el Perfil de Empresa en Google.',
      partes: [
        {
          nombre: 'SEO',
          texto:
            'Trabajamos el posicionamiento en buscadores para que tu web tenga más opciones de aparecer cuando alguien busca lo que ofreces.',
        },
        {
          nombre: 'SEO local',
          texto:
            'El SEO local se ocupa de las búsquedas locales: las de quien necesita un servicio como el tuyo en tu zona. Puedes contratar solo una revisión de SEO local.',
        },
        {
          nombre: 'Perfil de Empresa en Google',
          texto:
            'Trabajamos tu Perfil de Empresa en Google, la ficha con la que tu negocio se presenta en las búsquedas.',
        },
      ],
      paraQuien:
        'Para negocios en Jersey que hacen un buen trabajo, pero a los que casi nadie descubre. Si hoy te encuentra poca gente, revisamos primero la visibilidad.',
      como:
        'Antes de empezar acordamos qué acción tiene valor para tu negocio y qué ocurre hoy. Revisamos esos resultados junto con el coste y los canales que los generaron, cuando se pueda identificar su origen.',
      preguntas: [
        {
          pregunta: 'Si mi presupuesto es limitado, ¿empiezo por la visibilidad?',
          respuesta:
            'Si casi nadie te descubre, sí: revisamos la visibilidad primero. Si ya recibes visitas pero pocas consultas, es mejor empezar por otra parte.',
        },
        {
          pregunta: '¿Cómo voy a saber si el SEO funciona?',
          respuesta:
            'Acordamos antes qué acción tiene valor para tu negocio y qué ocurre hoy. Después revisamos esos resultados con el coste y los canales que los generaron, cuando se pueda identificar su origen.',
        },
        {
          pregunta: '¿Puedo pedir solo una revisión de SEO local?',
          respuesta:
            'Sí. Una revisión de SEO local es uno de los trabajos que puedes contratar por separado. Si tiene el mismo objetivo que otras piezas, podemos prepararlas juntas.',
        },
      ],
      afines: ['web', 'redes'],
    },
    {
      id: 'redes',
      slug: 'redes-sociales-y-anuncios',
      pilar: 1,
      nombre: 'Redes sociales y anuncios',
      titulo: 'Redes sociales y anuncios de pago en Jersey | Optimyze',
      descripcion:
        'Gestión de redes sociales, calendarios de publicaciones y campañas de pago en Google, Instagram y Facebook para negocios en Jersey.',
      h1: 'Redes sociales y anuncios en Jersey',
      realce: ['Redes sociales'],
      entrada:
        'Planificamos y gestionamos las redes sociales de negocios en Jersey, y las campañas de pago en Google y en redes. Elegimos los canales según el público y el presupuesto.',
      resumen:
        'Planificamos y gestionamos redes sociales y campañas de pago en Google, Instagram y Facebook.',
      partes: [
        {
          nombre: 'Gestión y calendario',
          texto:
            'Planificamos y gestionamos tus redes sociales y preparamos los calendarios de publicaciones.',
        },
        {
          nombre: 'Campañas en Google',
          texto:
            'Planificamos campañas de pago en Google, para llegar a quien busca lo que ofreces.',
        },
        {
          nombre: 'Campañas en Instagram y Facebook',
          texto:
            'Planificamos campañas de pago en redes como Instagram o Facebook. No todos los canales sirven para todos los negocios: elegimos según tu público y tu presupuesto.',
        },
      ],
      paraQuien:
        'Para negocios en Jersey que quieren dar a conocer su servicio por redes o con anuncios, y necesitan que alguien lo planifique con criterio.',
      como:
        'Empezamos por entender qué quieres conseguir y qué materiales tienes. Después te proponemos dónde publicar, qué producir y cómo valorar el resultado.',
      preguntas: [
        {
          pregunta: '¿Puedo contratar solo la gestión de redes o solo una campaña?',
          respuesta:
            'Sí. Tanto la gestión de redes como una campaña se pueden contratar por separado. Si varias piezas tienen el mismo objetivo, las preparamos como un solo proyecto.',
        },
        {
          pregunta: 'Ya tengo fotos y vídeos, ¿podéis usarlos?',
          respuesta:
            'Sí. Revisamos el material contigo y vemos qué se puede editar, reutilizar o mejorar. También podemos producir lo que falte.',
        },
        {
          pregunta: '¿Cómo sé si una campaña está funcionando?',
          respuesta:
            'Antes de empezar acordamos qué acción tiene valor para tu negocio. Revisamos los resultados junto con el coste y el canal que los generó, cuando se pueda identificar su origen.',
        },
      ],
      afines: ['foto-video', 'seo'],
    },
    {
      id: 'foto-video',
      slug: 'fotografia-y-video',
      pilar: 2,
      nombre: 'Fotografía y vídeo',
      titulo: 'Fotografía, vídeo y reels para negocios en Jersey | Optimyze',
      descripcion:
        'Fotografía comercial, vídeos, reels y piezas para anuncios con guion para negocios en Jersey. Muestra la calidad de tu trabajo antes de que te compren.',
      h1: 'Fotografía y vídeo comercial en Jersey',
      realce: ['Fotografía'],
      entrada:
        'Este servicio responde a otra pregunta: ¿puede alguien ver la calidad de tu trabajo antes de comprarte? Creamos y editamos fotografía y vídeo para negocios en Jersey.',
      resumen:
        'Creamos y editamos fotografía comercial, vídeos, reels y piezas para anuncios, con guion.',
      partes: [
        {
          nombre: 'Fotografía comercial',
          texto:
            'Creamos y editamos fotografía comercial. Una foto puede mostrar el acabado de un trabajo antes de que el cliente lo contrate.',
        },
        {
          nombre: 'Vídeo y reels',
          texto:
            'Creamos y editamos vídeos y reels. Un vídeo puede explicar una decisión que el cliente suele preguntar.',
        },
        {
          nombre: 'Piezas para anuncios',
          texto:
            'Preparamos piezas para anuncios y adaptamos el material a la web, las redes o la campaña donde vaya a usarse.',
        },
        {
          nombre: 'Guion',
          texto:
            'Preparamos el guion y contamos la historia, para que cada pieza tenga un propósito claro.',
        },
      ],
      paraQuien:
        'Para negocios en Jersey cuyo trabajo se entiende mejor viéndolo que leyéndolo, y que quieren mostrar su calidad con imágenes propias. Podemos partir del material que ya tienes y producir lo que falte.',
      como:
        'Empezamos por entender qué quieres conseguir y qué materiales tienes. Después te proponemos qué producir, dónde utilizarlo y cómo valorar el resultado.',
      preguntas: [
        {
          pregunta: 'Tengo fotos y vídeos antiguos, ¿sirven?',
          respuesta:
            'Es posible. Revisamos el material contigo y vemos qué se puede editar, reutilizar o mejorar. También producimos lo que falte.',
        },
        {
          pregunta: '¿Puedo encargar solo una sesión de fotos o la edición de un vídeo?',
          respuesta:
            'Sí. Una sesión de fotos o la edición de un vídeo se pueden contratar por separado. Si varias piezas tienen el mismo objetivo, las preparamos como un solo proyecto.',
        },
      ],
      afines: ['redes', 'marca'],
    },
    {
      id: 'web',
      slug: 'paginas-web',
      pilar: 3,
      nombre: 'Diseño web',
      titulo: 'Diseño web y páginas de campaña en Jersey | Optimyze',
      descripcion:
        'Webs y páginas de campaña con una acción clara, seguimiento comercial, medición y apoyo técnico para negocios en Jersey. Escríbenos.',
      h1: 'Diseño web para negocios en Jersey',
      realce: ['Diseño web'],
      entrada:
        'Este servicio responde a la última pregunta: cuando alguien se interesa, ¿le resulta fácil consultar, comprar y volver? Diseñamos webs para negocios en Jersey con ese camino en mente.',
      resumen:
        'Diseñamos webs y páginas de campaña con una acción clara y revisamos el camino hasta la consulta.',
      partes: [
        {
          nombre: 'Webs y páginas de campaña',
          texto: 'Diseñamos webs y páginas de campaña con una acción clara.',
        },
        {
          nombre: 'Camino hasta la consulta',
          texto: 'Revisamos el camino hasta la llamada, la reserva o la compra.',
        },
        {
          nombre: 'Seguimiento y correo',
          texto:
            'Podemos preparar seguimiento comercial y campañas de email para clientes que quieran recibirlas.',
        },
        {
          nombre: 'Medición',
          texto:
            'Acordamos qué resultado medir y usamos esa información para ajustar la siguiente campaña.',
        },
        {
          nombre: 'Apoyo técnico',
          ancla: 'apoyo-tecnico',
          texto:
            'Si las consultas llegan, pero tu equipo pierde tiempo buscando mensajes o copiando datos, podemos conectar la web con la agenda o con un sistema de seguimiento de clientes (CRM), automatizar una tarea o desarrollar una aplicación a medida. Revisamos qué información hace falta, quién puede acceder a ella y dónde se guarda.',
        },
      ],
      paraQuien:
        'Para negocios en Jersey que quieren que quien se interesa por su servicio encuentre fácil cómo consultar, comprar y volver.',
      como:
        'Empezamos por entender qué quieres conseguir. Colaboramos con especialistas en software cuando el proyecto necesita una web, una integración o una herramienta propia.',
      preguntas: [
        {
          pregunta: 'Ya tengo una web, ¿podéis trabajar con ella?',
          respuesta:
            'Sí. Revisamos lo que ya tienes contigo y vemos qué se puede editar, reutilizar o mejorar. También podemos producir lo que falte.',
        },
        {
          pregunta: '¿También ayudáis con sistemas o privacidad?',
          respuesta:
            'Sí. Podemos revisar los pasos que sigue una consulta, conectar las herramientas de tu equipo y acordar cómo se gestionan los accesos y el almacenamiento de la información.',
        },
        {
          pregunta: '¿Cómo sabré si la web funciona?',
          respuesta:
            'Antes de empezar acordamos qué acción tiene valor para tu negocio y qué ocurre hoy. Revisamos esos resultados junto con el coste y los canales que los generaron, cuando se pueda identificar su origen.',
        },
      ],
      afines: ['seo', 'marca'],
    },
  ],
} satisfies ContenidoServicios;
