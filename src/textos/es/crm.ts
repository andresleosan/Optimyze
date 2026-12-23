import type { TextoServicio } from '../tipos';

export default {
  menu: 'CRM y reservas',
  respuesta:
    'Optimyze implanta CRM en Jersey (Islas del Canal) para que cada consulta se apunte una vez, tenga un responsable y se siga hasta ganarla o perderla. Elegimos u ordenamos la herramienta, la conectamos con tu correo, tu web o tus reservas cuando se puede y enseñamos a tu equipo a usarla.',
  resumen: 'Cada consulta apuntada, con un responsable y un siguiente paso, del primer mensaje a la reserva.',
  fichas: {
    'implantacion-de-crm': {
      corto: 'CRM',
      nombre: 'Implantación de CRM y formación',
      problema:
        'Un cliente escribió por WhatsApp, otro por correo y el tercero está en un papel junto a la caja. Si libra quien habló con ellos, nadie sabe qué se prometió.',
      hacemos:
        'Dibujamos los pasos de tu venta tal como ocurren y preparamos el CRM para seguirlos: etapas, responsables, historial y próximo contacto. Pasamos los contactos que merece la pena guardar.',
      recibes: ['Un CRM con tus etapas y tus contactos', 'Una sesión práctica con tu equipo y una guía corta'],
      medimos: 'Contamos las consultas abiertas sin responsable o sin fecha. Cada semana debería haber menos.',
      nota: 'La licencia se contrata a tu nombre. Tú decides quién ve cada dato.',
    },
    'conversion-y-ventas': {
      corto: 'Ventas',
      nombre: 'De la visita al presupuesto y a la venta',
      problema: 'Mandas presupuestos y esperas. Había clientes con una sola duda sobre la fecha, y compraron a quien los llamó.',
      hacemos:
        'Marcamos dónde se pararon las consultas recientes y trabajamos en la fuga más grande: un formulario confuso, un presupuesto que tarda, un seguimiento que no hace nadie.',
      recibes: ['Un mapa de lo que se pierde entre etapas', 'Un modelo de presupuesto más claro y avisos de seguimiento'],
      medimos: 'Comparamos tiempo hasta el primer contacto, presupuestos contestados y ventas con el periodo anterior.',
    },
    'atencion-al-cliente': {
      corto: 'Atención',
      nombre: 'Atención al cliente: quién responde y cuándo',
      problema: 'Las mismas preguntas interrumpen todo el día a tu mejor persona, y entre ellas espera turno una queja seria.',
      hacemos: 'Preparamos respuestas para lo habitual y decidimos qué tiene que llegar enseguida a una persona.',
      recibes: ['Turnos de respuesta, vacaciones incluidas', 'Respuestas aprobadas por ti y una regla para los casos difíciles'],
      medimos: 'Miramos los mensajes sin contestar y el tiempo de espera.',
      nota: 'Si contesta un asistente, lo dice y ofrece hablar con una persona.',
    },
    reservas: {
      corto: 'Reservas',
      nombre: 'Reservas, capacidad y recordatorios',
      problema: 'La agenda enseña un hueco, pero la sala está ocupada o ese día no viene quien hace ese servicio.',
      hacemos:
        'Ordenamos servicios, duraciones, personal y descansos. Si ya tienes un sistema de reservas, intentamos sacarle partido antes de cambiarlo.',
      recibes: [
        'Una agenda que refleja lo que puedes atender de verdad',
        'Confirmaciones, recordatorios y normas de cancelación claras',
      ],
      medimos: 'Comparamos ausencias, huecos vacíos y reservas duplicadas.',
      nota: 'La conexión con tu sistema actual se confirma después de comprobar qué permite.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta implantar un CRM',
    parrafos: [
      'Se presupuesta por escrito antes de empezar. Depende de cuántas personas lo usarán, cuántas vías de entrada hay que conectar y cómo están tus contactos. La licencia mensual va aparte y se la pagas al proveedor.',
      'Si ya tienes un CRM y solo falla una cosa, puede bastar una mejora suelta, por £650. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Cómo lo montamos sin parar el negocio',
    pasos: [
      { nombre: 'Seguir', texto: 'Tomamos varias consultas recientes y vemos dónde está cada una.' },
      { nombre: 'Recortar', texto: 'Quitamos campos y etapas. Si apuntar una llamada da pereza, no lo hará nadie.' },
      { nombre: 'Probar', texto: 'Lo usan una o dos personas antes de que entre el resto.' },
      { nombre: 'Ajustar', texto: 'Miramos qué se ha quedado en blanco y corregimos la herramienta.' },
    ],
  },
  ejemplo: {
    titulo: 'Una empresa de mudanzas con tres buzones',
    parrafos: [
      'Las consultas entran por formulario, teléfono y Facebook. Dos personas presupuestan la misma mudanza y otra se queda sin respuesta.',
      'Ahora cada petición va a una sola lista, con la fecha de la mudanza y un responsable. Si un presupuesto no recibe respuesta, salta un aviso para llamar.',
    ],
  },
  preguntas: [
    {
      p: '¿Qué CRM conviene a una pyme?',
      r: 'El que tu equipo vaya a abrir todos los días. Antes de comparar marcas, apunta cuántas personas lo usarán, por dónde entran las consultas y qué necesitas saber un lunes por la mañana. Prueba dos con casos reales. Mira el precio al añadir usuarios y si podrás llevarte tus datos el día que te vayas.',
    },
    {
      p: '¿Cómo dejo de perder clientes potenciales?',
      r: 'Ponlos a todos en un solo sitio, con un nombre al lado y la fecha del siguiente paso. Puedes empezar hoy con una hoja de cálculo compartida. Revísala cada día a la misma hora y llama a quien no tenga fecha. Cuando la hoja se te quede corta, sabrás qué pedirle a un CRM.',
    },
    {
      p: '¿Cuánto se tarda en implantar un CRM?',
      r: 'Depende más de tus contactos y del tiempo de tu equipo que de la herramienta. Un equipo pequeño con la lista limpia va rápido. Si hay duplicados o varios sistemas, eso se resuelve primero. Te damos fechas en el presupuesto, cuando ya hemos visto tus datos.',
    },
    {
      p: '¿Podéis conectar mi sistema de reservas?',
      r: 'Muchas veces sí, pero lo comprobamos antes de prometerlo. Algunos sistemas tienen conexión oficial, otros solo dejan exportar un archivo y otros ninguna de las dos cosas. Si la conexión no es fiable o cuesta más de lo que ahorra, te propondremos una rutina más sencilla.',
    },
  ],
  accion: 'Quiero dejar de perder consultas',
  asunto: 'CRM y seguimiento para mi negocio',
} satisfies TextoServicio;
