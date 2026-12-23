import type { TextoServicio } from '../tipos';

export default {
  menu: 'Fotografía',
  respuesta:
    'Si buscas fotógrafo comercial en Jersey (Islas del Canal), en Optimyze preparamos, hacemos y editamos las fotos de tus productos, tu equipo, tu local o tus inmuebles. Partimos del sitio donde las vas a usar: web, folleto, anuncio o redes. Una sesión de hasta tres horas y media cuesta £450.',
  resumen: 'Fotos de producto, personas, locales e inmuebles, pensadas desde el principio para el sitio donde irán.',
  fichas: {
    fotografia: {
      corto: 'Fotografía',
      nombre: 'Fotos de producto, equipo, locales e inmuebles',
      problema:
        'La web enseña una oficina que no es la tuya, o el local antes de la reforma. El cliente llega con una idea equivocada, o no llega.',
      hacemos:
        'Hacemos contigo la lista de tomas: dónde irá cada una, si es horizontal o vertical y qué necesita ver el cliente. En la fotografía de producto mostramos tamaño, textura y uso. En la fotografía inmobiliaria respetamos las proporciones, para que la visita se parezca al anuncio.',
      recibes: [
        'Una lista de tomas acordada antes del día',
        'Las fotos editadas, en el número que diga el presupuesto',
        'Versiones para web, imprenta y redes',
      ],
      medimos: 'Comparamos las consultas de las páginas o anuncios donde se han cambiado las fotos.',
      nota: 'Corregimos luz y color. No borramos de un inmueble una grieta, un poste ni el edificio de al lado.',
    },
    'recorridos-360': {
      corto: 'Recorridos 360°',
      nombre: 'Recorridos virtuales en 360°',
      problema: 'Te preguntan por dónde se entra o si cabe un carrito. Las fotos sueltas no explican cómo se pasa de una sala a otra.',
      hacemos:
        'Tomamos panorámicas desde puntos elegidos y las conectamos, para que el visitante se mueva por el local desde el móvil o el ordenador. Señalamos escalones y accesos.',
      recibes: [
        'Un tour virtual con puntos conectados que puedes poner en tu web',
        'Etiquetas con lo que más te preguntan',
      ],
      medimos: 'Comparamos las preguntas sobre accesos y distribución con las de antes.',
      nota: 'Si el local cambia, hay que repetir la captura. El presupuesto dice dónde se aloja y cuánto cuesta mantenerlo.',
    },
    'reconstruccion-3d': {
      corto: '3D (en desarrollo)',
      nombre: 'Reconstrucción 3D (en desarrollo)',
      problema: 'Un recorrido 360° salta entre puntos fijos. En algunos lugares ayudaría moverse con libertad y notar la profundidad.',
      hacemos:
        'Estamos estudiando el Gaussian Splatting, una técnica que usa muchas fotografías para crear una escena por la que te puedes mover.',
      recibes: [
        'Por ahora, esta explicación: no está a la venta',
        'Si tienes que enseñar un local hoy, un recorrido 360° o un vídeo',
      ],
      medimos: 'Solo la ofreceremos si carga bien en un móvil corriente y muestra el lugar con fidelidad.',
      nota: 'En desarrollo. No tiene fecha ni precio.',
      enDesarrollo: true,
    },
  },
  precio: {
    titulo: 'Cuánto cuesta una sesión en Jersey',
    parrafos: [
      'Una sesión de fotos de hasta tres horas y media cuesta £450. El presupuesto indica cuántas fotos editadas recibes y para qué usos.',
      'Varias localizaciones, productos que se preparan uno a uno, modelos, alquiler de un espacio o un recorrido 360° se presupuestan aparte y por escrito antes del día. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Cómo preparamos la sesión',
    pasos: [
      { nombre: 'Usos', texto: 'Nos dices dónde van a ir las imágenes.' },
      { nombre: 'Lista', texto: 'Ordenamos las tomas según la luz y los horarios de tu equipo.' },
      { nombre: 'Sesión', texto: 'Revisamos fotos contigo cuando todavía se puede repetir una.' },
      { nombre: 'Selección', texto: 'Tú eliges, nosotros editamos y recibes los archivos con nombres claros.' },
    ],
  },
  ejemplo: {
    titulo: 'Una casa de huéspedes con las habitaciones a oscuras',
    parrafos: [
      'Una casa de huéspedes tiene buenas habitaciones y unas fotos hechas una tarde de febrero. Quien llega se lleva una sorpresa agradable. Otros quizá vieron las mismas fotos y reservaron en otro sitio.',
      'Primero se fotografían las habitaciones que dan al este y después el jardín. De cada una sale una vista general, el baño y lo que más preguntan, como la cuna. El dueño cambia antes las fotos de la mitad de las habitaciones y compara las consultas con la otra mitad.',
    ],
  },
  preguntas: [
    {
      p: '¿Cuánto cuesta un fotógrafo comercial en Jersey?',
      r: 'El precio de Optimyze es de £450 por una sesión de hasta tres horas y media, antes de GST si corresponde. Suele bastar para un local con la lista de tomas clara. Sube si hay varios sitios, productos que montar uno a uno o más fotos editadas. Ves el total por escrito antes de reservar el día.',
    },
    {
      p: '¿De quién son las fotografías?',
      r: 'Se acuerda por escrito antes de la sesión, para que nadie tenga que adivinarlo después. El presupuesto dice dónde puedes usar las imágenes, durante cuánto tiempo y si puedes cederlas a terceros, como una revista o un proveedor. Las personas que aparecen también tienen que dar su permiso.',
    },
    {
      p: '¿Cómo preparo el local para la sesión?',
      r: 'Despeja las superficies, cambia las bombillas fundidas, limpia los cristales y guarda cualquier papel con datos de clientes. Avisa al equipo del día y de la ropa, y pregunta antes quién prefiere no salir. Deja a una persona libre para mover cosas y abrir puertas.',
    },
    {
      p: '¿Hacéis fotos de inmuebles para agencias?',
      r: 'Sí. Fotografiamos viviendas y locales para agencias, propietarios y promotores, con imágenes para anuncios, folletos y escaparates. Si la distribución cuesta de entender, se puede añadir un recorrido 360°. Una habitación que parece más grande de lo que es solo trae una visita perdida, así que cuidamos las proporciones. La agencia facilita el acceso y el permiso de quien vive allí.',
    },
  ],
  accion: 'Necesito fotos de mi negocio',
  asunto: 'Fotografía para mi negocio',
} satisfies TextoServicio;
