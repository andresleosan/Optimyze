import type { TextoServicio } from '../tipos';

export default {
  menu: 'SEO',
  respuesta:
    'El SEO en Jersey (Islas del Canal) sirve para que quien ya busca lo que vendes encuentre tu negocio en Google. En Optimyze corregimos los fallos técnicos de tu web, escribimos páginas que responden a búsquedas reales y completamos tu perfil de empresa en Google. Cuesta £295 al mes y se mide en consultas.',
  resumen: 'Arreglos técnicos, páginas útiles y un perfil de Google completo para que te encuentren en la isla.',
  fichas: {
    'seo-y-presencia-local': {
      corto: 'SEO',
      nombre: 'SEO técnico, contenido útil y presencia local',
      problema:
        'Buscas tu servicio y salen directorios, empresas del Reino Unido y hasta alguna de Nueva Jersey. Tu web existe, pero tiene una sola página llamada «Servicios» que nombra ocho cosas y no explica ninguna.',
      hacemos:
        'Primero comprobamos que Google puede leer y guardar tu web: páginas rotas, duplicados, títulos, velocidad en el móvil. Luego cada servicio tiene su página, con las palabras de tus clientes, la zona que atiendes, el precio si lo publicas y las dudas de siempre. A la vez cuidamos el SEO local: categoría, servicios, horario, fotos y respuestas en tu perfil de empresa en Google, y el mismo nombre y dirección en todas partes.',
      recibes: [
        'Los fallos por orden de importancia, corregidos o explicados a quien lleve tu web',
        'Páginas nuevas o mejoradas, aprobadas por ti',
        'El perfil de empresa en Google completo y a tu nombre',
        'Un informe al mes: qué se hizo, qué cambió y qué viene ahora',
      ],
      medimos:
        'En Google Search Console vemos qué búsquedas muestran tus páginas y cuáles traen visitas, separando a quien escribió tu nombre de quien no te conocía. Comparamos periodos completos de 28 días y dejamos fuera los últimos días, que aún llegan incompletos. Por tu lado, contamos llamadas, formularios y reservas.',
      nota: 'La web, el perfil y Search Console quedan a tu nombre. No compramos enlaces ni publicamos páginas en serie.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta el SEO en Jersey',
    parrafos: [
      'El SEO mensual cuesta £295, antes de GST si corresponde. El presupuesto dice qué tareas entran y en qué orden. Si antes hay que rehacer la web, se presupuesta aparte: preferimos decírtelo a cobrarte cada mes por poner parches.',
      'Si solo quieres saber cómo estás, una revisión inicial de hasta seis horas cuesta £390. La lista de hallazgos es tuya y se la puedes dar a quien quieras.',
    ],
  },
  como: {
    titulo: 'En qué orden trabajamos',
    pasos: [
      { nombre: 'Punto de partida', texto: 'Guardamos las búsquedas, visitas y consultas de hoy. Sin eso, cualquier gráfico posterior puede parecer bueno.' },
      { nombre: 'Obstáculos', texto: 'Corregimos lo que impide a Google leer una página o a un cliente llamarte.' },
      { nombre: 'Páginas', texto: 'Trabajamos los servicios que más te interesan, empezando por los que ya aparecen y reciben pocos clics.' },
      { nombre: 'Revisión', texto: 'Mantenemos lo que trae consultas, unimos páginas que compiten entre sí y quitamos lo que no ayuda.' },
    ],
  },
  ejemplo: {
    titulo: 'Un electricista escondido en una sola página',
    parrafos: [
      'Un electricista instala cargadores de coche, renueva el cableado de casas viejas y hace certificados para propietarios. Su web lo resume en «todo tipo de trabajos eléctricos», y eso no lo busca nadie.',
      'Cada trabajo pasa a tener su página: qué incluye, cuánto dura, qué debe preparar el cliente y en qué parroquias se hace. En Search Console ve qué búsquedas muestran cada una. Si la de propietarios aparece y nadie hace clic, lo primero que se revisa es el título.',
    ],
  },
  preguntas: [
    {
      p: '¿Cuánto cuesta el SEO en Jersey?',
      r: 'El SEO mensual de Optimyze cuesta £295, antes de GST si corresponde. Al compararlo con otros, pregunta qué se hace cada mes, quién escribe las páginas, si las cuentas son tuyas y cómo se cuentan las consultas. Una cuota barata que solo paga un informe automático sale cara. Si también compites en el Reino Unido, hace falta más trabajo y se presupuesta aparte.',
    },
    {
      p: '¿Cuánto tarda en notarse el SEO?',
      r: 'Cuenta en meses. Un arreglo técnico o un perfil de Google completo pueden notarse antes; una página nueva necesita tiempo para entrar en Google y compararse con otras. Influyen la edad de tu web, tus competidores y cuánta gente busca. En Jersey algunos servicios tienen pocas búsquedas al mes, y cuesta más distinguir una mejora de la casualidad.',
    },
    {
      p: '¿Por qué Google muestra Nueva Jersey en vez de mi negocio?',
      r: 'Porque en inglés «Jersey» también es Nueva Jersey, e incluso una camiseta, y la palabra sola resulta ambigua. Se arregla dando contexto: «Jersey, Channel Islands» en el texto, la dirección completa con su código JE, las parroquias que atiendes, precios en libras y un perfil de Google que coincida. Ayudan las menciones en webs de la isla. La confusión se reduce, aunque no desaparece del todo.',
    },
    {
      p: '¿Podéis garantizar la primera posición?',
      r: 'No, y fuera de Google no puede nadie. El resultado cambia con el lugar, el dispositivo y las palabras, y el orden lo decide Google. Sí nos comprometemos con el trabajo: fallos corregidos, páginas publicadas, perfil completo e informe con datos reales. Si alguien te garantiza el primer puesto, pregunta para qué búsqueda. Muchas veces es el nombre de tu negocio.',
    },
  ],
  accion: 'Quiero que nos encuentren en Google',
  asunto: 'SEO para mi negocio en Jersey',
} satisfies TextoServicio;
