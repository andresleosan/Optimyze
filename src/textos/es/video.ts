import type { TextoServicio } from '../tipos';

export default {
  menu: 'Vídeo',
  respuesta:
    'Optimyze ofrece producción de vídeo en Jersey (Islas del Canal) para negocios que tienen algo que explicar, enseñar o anunciar. Escribimos el guion, grabamos y editamos vídeos de campaña, piezas para la web y clips cortos para redes. Una sesión de hasta tres horas y media cuesta £450; lo demás se presupuesta por escrito.',
  resumen: 'Guion, grabación y edición para campañas, webs y redes, con las versiones que pide cada canal.',
  fichas: {
    videografia: {
      corto: 'Vídeo',
      nombre: 'Vídeos de campaña, para la web y para redes',
      problema:
        'Tienes grabaciones en tres móviles y nada publicado. O pagaste un vídeo precioso de dos minutos que cuenta quién eres, no dice qué vendes, y nadie sabe dónde ponerlo.',
      hacemos:
        'Primero decidimos qué tiene que entender y hacer quien lo vea. Escribimos un guion que tu equipo pueda decir con sus palabras, preparamos los sitios y grabamos varias piezas en la misma sesión. Al editar, lo importante va al principio, porque mucha gente se marcha en segundos, y ponemos subtítulos para quien mira sin sonido.',
      recibes: [
        'Guion y lista de planos aprobados antes de grabar',
        'La pieza principal editada y con subtítulos',
        'Versiones cortas, verticales o cuadradas, para los canales acordados',
        'Una lista de los planos sobrantes que se pueden aprovechar',
      ],
      medimos:
        'Depende del encargo. En un vídeo para la web miramos si se reproduce y si quien lo ve te escribe. En una campaña contamos consultas. En los clips, cuánto tiempo se queda la gente y qué hace después.',
      nota: 'Las tomas aéreas solo se ofrecen con permiso y seguro para ese vuelo concreto. Si el tiempo o el lugar las impiden, el vídeo tiene que funcionar sin ellas.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta un vídeo en Jersey',
    parrafos: [
      'Una sesión de grabación de hasta tres horas y media cuesta £450. El presupuesto indica cuántas piezas editadas salen de ella y cuánto duran.',
      'El precio sube con los lugares, los días de rodaje, los actores, la música con licencia, la animación, los subtítulos en otro idioma o las tomas aéreas. Todo se presupuesta por escrito antes de encender la cámara. Si publicas cada mes, el contenido con publicación cuesta £495 al mes y lo explicamos en la página de redes. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Del guion a la edición final',
    pasos: [
      { nombre: 'Una idea', texto: 'Ponemos en una frase lo que se tiene que recordar. Si salen dos frases, son dos vídeos.' },
      { nombre: 'Guion', texto: 'Lo lees en voz alta. Lo que te suene raro al decirlo se reescribe.' },
      { nombre: 'Rodaje', texto: 'El videógrafo empieza por los planos imprescindibles, por si un reparto o la lluvia acortan el día.' },
      { nombre: 'Edición', texto: 'Ves un primer montaje y mandas todos los comentarios juntos. Corregimos y exportamos cada formato.' },
    ],
  },
  ejemplo: {
    titulo: 'La avería que un técnico explica todas las semanas',
    parrafos: [
      'Una empresa de calefacción recibe llamadas cada otoño de gente cuya caldera ha perdido presión. Muchos podrían arreglarlo solos, y esa visita no le interesa a nadie.',
      'En una sesión graba un minuto sobre cómo comprobar la presión, otro sobre cuándo parar y llamar, y un tercero que enseña una revisión anual. Los dos primeros van a la web y se mandan por mensaje a quien llama. El tercero se usa como anuncio antes del frío. La empresa cuenta las llamadas resueltas sin visita y las revisiones reservadas.',
    ],
  },
  preguntas: [
    {
      p: '¿Cuánto cuesta un vídeo de empresa en Jersey?',
      r: 'Desde £450 por una sesión de hasta tres horas y media en un solo lugar, antes de GST si corresponde. A partir de ahí depende de los días de rodaje, de quién aparece y de cuánta edición lleva. Cuéntanos para qué es y dónde se verá, y recibirás un precio cerrado con el número de piezas incluidas.',
    },
    {
      p: '¿Se puede grabar con dron en Jersey?',
      r: 'Solo cuando el vuelo tiene el permiso y el seguro que necesita, y eso se comprueba caso por caso. Influyen el lugar, la cercanía de personas y edificios y las restricciones del espacio aéreo. Lo confirmamos antes de incluir tomas aéreas en un presupuesto. También preguntamos si aportan algo: en un taller o una tienda, un buen plano a la altura de los ojos suele explicar más.',
    },
    {
      p: '¿Cuántas versiones necesito para cada canal?',
      r: 'Normalmente, una pieza principal y una o dos cortas. La horizontal sirve para tu web y YouTube; la vertical va mejor en Instagram y Facebook desde el móvil. LinkedIn admite las dos, pero la primera frase debe hablarle a un profesional. Se decide antes de grabar, porque un plano pensado para pantalla ancha puede cortar a alguien por la mitad al ponerlo en vertical.',
    },
    {
      p: '¿Tiene que salir mi equipo en cámara?',
      r: 'No, y no hay que obligar a nadie. Un vídeo se puede montar con manos trabajando, productos, clientes que hayan aceptado participar y una voz grabada. Si a alguien le apetece hablar, le hacemos preguntas en vez de darle un texto para memorizar. Quien aparece da su permiso por escrito, y acordamos qué pasa si deja la empresa.',
    },
  ],
  accion: 'Tengo algo que enseñar en vídeo',
  asunto: 'Vídeo para mi negocio',
} satisfies TextoServicio;
