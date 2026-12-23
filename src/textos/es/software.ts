import type { TextoServicio } from '../tipos';

export default {
  menu: 'Software',
  respuesta:
    'Optimyze ofrece desarrollo de software a pequeñas y medianas empresas en Jersey (Islas del Canal): aplicaciones internas, portales para clientes y conexiones entre las herramientas que ya usas. Primero vemos si algo de lo que tienes se puede adaptar. Solo creamos software nuevo cuando tu forma de trabajar lo pide, con alcance y precio acordados antes de empezar.',
  resumen: 'Aplicaciones de gestión, portales para clientes y conexiones entre herramientas. Adaptamos lo que tienes antes de crear algo nuevo.',
  fichas: {
    'software-a-medida': {
      corto: 'Software a medida',
      nombre: 'Software a medida para el trabajo interno',
      problema: 'El negocio depende de una hoja de cálculo que solo entiende una persona. Lleva años creciendo y ya nadie se atreve a tocarla.',
      hacemos: 'Convertimos esa hoja, o lo que haga su función, en una aplicación hecha a la medida de vuestro trabajo. La construimos por partes, empezando por la que el equipo usará todos los días.',
      recibes: ['Una primera versión que funciona, probada con tus datos', 'Accesos según la función y copias de seguridad', 'Una guía de uso y notas técnicas para quien la mantenga'],
      medimos: 'Tiempo dedicado a la tarea y errores corregidos, antes y después.',
    },
    'portales-y-aplicaciones': {
      corto: 'Portales',
      nombre: 'Portales para clientes y personal',
      problema: 'Los clientes llaman para saber cómo va lo suyo. Alguien deja lo que está haciendo, lo busca y devuelve la llamada.',
      hacemos: 'Creamos un espacio privado donde clientes o empleados envían una solicitud, ven en qué estado está y encuentran sus documentos. Funciona en el móvil, que es donde lo abrirá la mayoría.',
      recibes: ['Un acceso seguro para cada persona', 'Formularios que solo piden lo necesario', 'Un estado que tu equipo actualiza en un único sitio'],
      medimos: 'Llamadas y correos para preguntar por un encargo, y solicitudes que llegan completas.',
    },
    integraciones: {
      corto: 'Integraciones',
      nombre: 'Integraciones entre web, correo, CRM y bases de datos',
      problema: 'La web, la agenda y la facturación no se hablan. Es tu equipo quien lleva los datos de una a otra.',
      hacemos: 'Conectamos las herramientas con sus propias interfaces o con flujos en n8n. Decidimos contigo cuál manda cuando dos dicen cosas distintas.',
      recibes: ['Un esquema de qué dato va adónde', 'Las conexiones en marcha', 'Un aviso cuando una falle, para que nada se pierda en silencio'],
      medimos: 'Datos escritos dos veces y diferencias entre sistemas.',
      nota: 'Hay herramientas que no permiten conexiones o las cobran aparte. Lo comprobamos antes de presupuestar.',
    },
    infraestructura: {
      corto: 'Infraestructura',
      nombre: 'Infraestructura: local, nube o híbrida',
      problema: 'Pagas un servidor, dos servicios en la nube y una copia de seguridad que nadie ha intentado recuperar nunca.',
      hacemos: 'Miramos qué usas, lo delicado que es y qué pasa si se para. Luego te proponemos dónde debe estar cada parte: en tu local, en la nube, en un servidor privado o repartida.',
      recibes: ['Una comparación de opciones con su coste de mantenimiento', 'La instalación acordada y documentada', 'Una copia de seguridad recuperada delante de ti'],
      medimos: 'Horas de parada, coste mensual y tiempo para recuperar un archivo.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta un software a medida en Jersey',
    parrafos: [
      'Depende de cuántos tipos de persona lo usarán, a cuántas herramientas se conecta, cuántos datos antiguos hay que trasladar y qué gravedad tendría un fallo. Eso cambia el precio mucho más que el número de pantallas.',
      'Presupuestamos cada proyecto por escrito y por etapas, para que puedas parar en cualquiera con algo que ya funcione. Los cambios pequeños en una herramienta existente se cobran a £65 la hora, antes de GST si corresponde. El alojamiento y las licencias de terceros van aparte y a la vista.',
    ],
  },
  como: {
    titulo: 'Cómo lo construimos con tu equipo',
    pasos: [
      { nombre: 'Probar lo que existe', texto: 'Si una herramienta del mercado, o una de las tuyas, resuelve la tarea con algún ajuste, te lo diremos.' },
      { nombre: 'Acordar la primera versión', texto: 'Dejamos escrito qué hará, qué no hará y cómo sabremos que está lista.' },
      { nombre: 'Enseñarlo pronto', texto: 'Quienes van a usarlo prueban cada parte cuando cambiarla todavía cuesta poco.' },
      { nombre: 'Cambiar con cuidado', texto: 'La forma antigua sigue disponible hasta que la nueva haya resuelto trabajo real, casos raros incluidos.' },
    ],
  },
  ejemplo: {
    titulo: 'Una escuela con clases, lista de espera y un teléfono saturado',
    parrafos: [
      'Imagina una escuela de danza que organiza las clases con una lista en papel y un grupo de mensajes. Las familias preguntan si queda sitio y la respuesta depende de quién coja el teléfono.',
      'Una primera versión podría enseñar las plazas libres de cada clase, tomar la reserva y ofrecer un hueco cancelado a la siguiente familia de la lista. Los pagos y los informes podrían esperar. La escuela la usaría un trimestre antes de decidir si merece la pena construir lo siguiente.',
    ],
  },
  preguntas: [
    {
      p: '¿Adapto una herramienta o desarrollo la mía?',
      r: 'Adapta una si cubre lo esencial y tu equipo puede convivir con su forma de hacer las cosas. Cuesta menos y la mantiene otro. Desarrolla la tuya cuando esa tarea es lo que te distingue, cuando pagas varias herramientas para un solo trabajo o cuando ninguna encaja sin apaños constantes. Nosotros comprobamos la primera opción antes de proponerte la segunda.',
    },
    {
      p: '¿De quién son el software y los datos?',
      r: 'Los datos son siempre tuyos y puedes pedir una copia en un formato que se abra en otro sitio. Si creamos software para ti, la propuesta dice por escrito de quién es el código, qué piezas de terceros usa y qué recibes si cambias de proveedor. Lee ese apartado antes de firmar, con nosotros o con cualquiera.',
    },
    {
      p: '¿Podéis conectar los sistemas que ya tenemos?',
      r: 'En muchos casos, sí. Depende de que cada sistema permita intercambiar datos y de que tu plan lo incluya. Dinos el nombre de cada herramienta y qué quieres pasar de una a otra, y revisamos su documentación. Si no se puede conectar directamente, quizá baste con una exportación programada.',
    },
  ],
  accion: 'Quiero hablar de una herramienta para mi negocio',
  asunto: 'Software para mi negocio',
} satisfies TextoServicio;
