import type { TextoServicio } from '../tipos';

export default {
  menu: 'Diseño y textos',
  respuesta:
    'En Optimyze hacemos diseño gráfico en Jersey (Islas del Canal), con los textos incluidos si los necesitas. Escribimos y diseñamos folletos, anuncios, cartas, listas de precios, presentaciones y páginas web para que el cliente entienda qué ofreces y qué tiene que hacer después. Puedes encargar una sola pieza.',
  resumen: 'Folletos, anuncios, material de venta y textos para la web, escritos y diseñados a la vez para que se entiendan.',
  fichas: {
    'diseno-y-redaccion': {
      corto: 'Diseño y textos',
      nombre: 'Folletos, anuncios y textos que explican lo que vendes',
      problema:
        'El folleto lo empezó alguien que ya no está, cuenta todo lo que has ofrecido alguna vez y lleva el teléfono en la letra más pequeña. La gente lo coge, le da la vuelta y sigue sin saber cuánto cuesta ni cómo se reserva.',
      hacemos:
        'Preguntamos quién lo va a leer, dónde y con cuánto tiempo. Quien pasa por delante de un escaparate te da un par de segundos; quien compara tres presupuestos en casa tiene toda la tarde. Escribimos para ese momento, quitamos lo que estorba y diseñamos alrededor de lo que debe hacer el lector.',
      recibes: [
        'El texto corregido y aprobado por ti antes de diseñar',
        'Archivos de imprenta con el tamaño, los márgenes y los colores que te pidan',
        'Versiones para pantalla, correo y redes si el encargo las necesita',
        'Archivos editables, si se acuerdan en el presupuesto',
      ],
      medimos:
        'Damos a cada pieza su propia forma de contacto: un código, una dirección web corta o una pregunta en el mostrador. Así sabes si el cliente vino por el folleto o por el escaparate.',
      nota: 'Los datos los pones tú: precios, fechas, condiciones y cualquier afirmación. No escribimos reseñas ni resultados que no hayan ocurrido.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta el diseño gráfico en Jersey',
    parrafos: [
      'Nuestra hora cuesta £65. Para casi todo te conviene un precio cerrado, así que presupuestamos cada pieza por escrito antes de empezar. La cifra cambia según las páginas, si el texto existe o hay que escribirlo, si faltan fotos y cuántos formatos salen del mismo diseño.',
      'Si aún no tienes logotipo ni colores definidos, suele ir antes el branding esencial (£950), porque ahorra tiempo en las piezas siguientes. Precios antes de GST, si corresponde. La imprenta aparece siempre aparte.',
    ],
  },
  como: {
    titulo: 'De la hoja en blanco a la imprenta',
    pasos: [
      { nombre: 'Encargo', texto: 'Nos cuentas qué tiene que conseguir la pieza, dónde se leerá y para cuándo la quieres.' },
      { nombre: 'Texto', texto: 'Lo escribimos o corregimos el tuyo. Tú compruebas que cada precio y cada promesa son ciertos.' },
      { nombre: 'Diseño', texto: 'Trabajamos a tamaño real. Una carta se prueba con la luz del comedor; un cartel, desde la acera de enfrente.' },
      { nombre: 'Última revisión', texto: 'Firmas una prueba con nombres, números y fechas marcados. Son los errores que obligan a reimprimir.' },
    ],
  },
  ejemplo: {
    titulo: 'Una lista de precios que nadie entendía',
    parrafos: [
      'Una peluquería de St Helier tiene una lista con cuarenta líneas. Las clientas preguntan en recepción qué diferencia hay entre dos tipos de mechas y alguien lo explica varias veces al día.',
      'La lista se reescribe con las palabras que usan ellas, agrupada por lo que quieren conseguir, con la duración de cada cita y un aviso cuando hace falta una consulta previa. El mismo texto va a la pared, a la página de reservas y a la respuesta de los mensajes. En recepción cuentan cuánta gente sigue preguntando, antes y después.',
    ],
  },
  preguntas: [
    {
      p: '¿Cuánto cuesta diseñar un folleto en Jersey?',
      r: 'Depende sobre todo del número de páginas y de quién escribe el texto. Un díptico con el texto listo es un trabajo corto; un catálogo de veinte páginas con fotos nuevas es un proyecto. Dinos el tamaño aproximado y qué tienes ya, y te damos un precio cerrado por escrito, con la imprenta aparte para que puedas comparar.',
    },
    {
      p: '¿Escribís los textos además de diseñar?',
      r: 'Sí, y lo preferimos. Cuando el texto llega después del diseño, acaba apretado en huecos pensados para otra cosa. Te entrevistamos, preparamos un borrador en lenguaje corriente y tú lo corriges. También trabajamos con textos tuyos: los acortamos, los aclaramos y te enseñamos cualquier cambio que afecte al sentido.',
    },
    {
      p: '¿Os encargáis de la imprenta?',
      r: 'Preparamos los archivos y podemos hablar con la imprenta que elijas sobre papel, cantidad y pruebas. La imprenta te factura a ti, salvo que el presupuesto diga otra cosa, y así ves lo que cuesta. Antes del pedido te sugerimos una cantidad según cómo vayas a repartirlo, porque los precios y los horarios suelen cambiar antes de que se acabe la caja.',
    },
    {
      p: '¿Qué necesitáis para empezar un diseño?',
      r: 'Necesitamos tu logotipo en la mejor calidad que tengas, los precios y datos de contacto correctos, las fotos que puedas usar y una persona que apruebe el trabajo. Si existe una versión anterior, mándala y cuéntanos qué entendía mal la gente. Eso nos ayuda más que una carpeta de diseños que te gustan.',
    },
  ],
  accion: 'Tengo una pieza que diseñar',
  asunto: 'Diseño gráfico y textos',
} satisfies TextoServicio;
