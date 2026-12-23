import type { TextoServicio } from '../tipos';

export default {
  menu: 'SEO para IA',
  respuesta:
    'El SEO para IA en Jersey (Islas del Canal) consiste en que ChatGPT, Gemini o las respuestas de Google encuentren datos correctos sobre tu negocio y lo describan bien. En Optimyze ordenamos lo que dice tu web y revisamos lo que cuentan otros sitios. Nadie puede garantizar que un asistente te recomiende.',
  resumen: 'Datos claros y menciones reales para que los asistentes de IA describan bien tu negocio cuando alguien pregunta.',
  fichas: {
    'seo-para-ia': {
      corto: 'SEO para IA',
      nombre: 'Qué es el SEO para IA y qué corregimos',
      problema:
        'Alguien pregunta a un asistente quién hace tu trabajo en la isla. Nombra a tres competidores, o te nombra a ti con un horario viejo y un servicio que ya no das. Tú no te enteras, porque esa persona no entra en tu web.',
      hacemos:
        'Escribimos las preguntas que haría un cliente y miramos qué contestan los asistentes y qué fuentes citan. En tu web dejamos claro quién eres, qué haces, dónde, para quién y a qué precio, y quitamos contradicciones. Fuera, corregimos fichas antiguas y buscamos sitios donde deberías aparecer: directorios locales, asociaciones, proveedores. También se llama optimización para buscadores con IA, o GEO.',
      recibes: [
        'Un registro de lo que se dice hoy de ti, con sus fuentes',
        'Las páginas principales de tu web corregidas',
        'Una lista de fichas externas que arreglar o solicitar',
        'Una segunda lectura con las mismas preguntas, para comparar',
      ],
      medimos:
        'Hacemos cada pregunta varias veces en días distintos, porque la respuesta cambia de una a otra. Anotamos cuántas veces apareces, si lo que dicen es cierto y qué páginas citan. Una captura de pantalla suelta no demuestra nada.',
      nota: 'No inventamos menciones, reseñas ni comentarios en foros. Además de engañar, Google avisa de que las menciones artificiales ayudan menos de lo que parece.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta',
    parrafos: [
      'Se presupuesta por escrito antes de empezar. Depende de cuántas preguntas se siguen, cuántas páginas hay que corregir y cuántas fichas antiguas existen. Buena parte coincide con un SEO bien hecho: si ya lo pagas, a nosotros o a otros, separamos primero lo que está cubierto para que no lo pagues dos veces.',
      'Si tu web apenas explica lo que haces, empieza por ahí. Les servirá a tus visitas y a los asistentes.',
    ],
  },
  como: {
    titulo: 'Cómo eligen los asistentes a quién mencionar y qué hacemos',
    pasos: [
      { nombre: 'Buscan fuentes', texto: 'Muchas respuestas se apoyan en búsquedas web. Si tu página no se puede leer, te quedas fuera, así que es lo primero que miramos.' },
      { nombre: 'Comparan', texto: 'Encuentran tu web, directorios y reseñas. Si los datos no coinciden, pueden repetir el equivocado. Hacemos que coincidan.' },
      { nombre: 'Resumen', texto: 'Una frase clara se cita mejor que un eslogan. Escribimos primero la respuesta y después el detalle.' },
      { nombre: 'Cambian', texto: 'Los modelos y las fuentes se renuevan. Repetimos las preguntas y corregimos lo que se haya movido.' },
    ],
  },
  ejemplo: {
    titulo: 'La clínica que el asistente mandaba a la dirección antigua',
    parrafos: [
      'Una clínica de fisioterapia se mudó hace un año. Su web tiene la dirección nueva, pero dos directorios guardan la anterior. Cuando alguien pide un fisioterapeuta en Jersey para una lesión de corredor, el asistente da la dirección vieja o no la nombra.',
      'Se corrigen las fichas, la web estrena una página sobre lesiones de corredor firmada por quien las trata y se explica la mudanza con su fecha. Durante varias semanas se repiten las mismas preguntas para ver si la dirección ya es la buena.',
    ],
  },
  preguntas: [
    {
      p: '¿Cómo consigo que ChatGPT recomiende mi negocio?',
      r: 'Haz que sea fácil comprobar que eres una buena respuesta. Explica en tu web qué haces, dónde y para quién, con datos verificables. Mantén los mismos datos en Google y en los directorios. Consigue reseñas y menciones de clientes y organizaciones reales. Para aparecer en ChatGPT, pregúntale varias veces lo que preguntarían tus clientes y mira qué fuentes cita: ahí verás dónde faltas.',
    },
    {
      p: '¿En qué se diferencia el SEO para IA del SEO?',
      r: 'Comparten la base y cambia el resultado que se mira. El SEO busca que una página aparezca y reciba clics. Aquí importa también cómo te describen cuando nadie hace clic y lo que dicen terceros. Google explica que sus funciones de IA se apoyan en sus sistemas de búsqueda de siempre, así que no tiene sentido descuidar el SEO por perseguir a los asistentes.',
    },
    {
      p: '¿Necesito un archivo llms.txt?',
      r: 'No para aparecer en Google: su documentación dice que la Búsqueda no usa ese archivo. En un estudio publicado en junio de 2026, Ahrefs vio que el 97 % de los llms.txt que analizó no recibió ninguna petición durante mayo. Tenerlo no perjudica, pero ese rato se aprovecha mejor corrigiendo una dirección equivocada o explicando un servicio.',
    },
    {
      p: '¿Alguien puede garantizar que una IA me recomiende?',
      r: 'No. Cada empresa decide cómo funciona su asistente y la respuesta cambia según cómo se pregunte. Se puede prometer el trabajo y una medición honesta. Search Console ya enseña cuántas veces aparecen tus páginas en las funciones de IA de Google, por página, país y dispositivo. Cuenta apariciones en Google; no dice nada de ChatGPT ni de tus ventas.',
    },
  ],
  accion: 'Quiero saber qué dice la IA de nosotros',
  asunto: 'SEO para IA',
} satisfies TextoServicio;
