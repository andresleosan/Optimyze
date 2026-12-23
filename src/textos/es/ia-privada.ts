import type { TextoServicio } from '../tipos';

export default {
  menu: 'IA privada',
  respuesta:
    'La IA privada es un modelo de inteligencia artificial que funciona en tus equipos, o en un entorno que has aceptado, para que los documentos confidenciales no pasen por un servicio público. Optimyze la instala en empresas de Jersey (Islas del Canal) que manejan expedientes, contratos o historiales, y te enseñamos qué se guarda y quién puede leerlo.',
  resumen: 'IA en tus propios equipos o en el entorno que acordemos, con un registro claro de qué se guarda y quién puede verlo.',
  fichas: {
    'ia-privada-y-local': {
      corto: 'IA privada',
      nombre: 'Qué significa IA privada en la práctica',
      problema:
        'Tu equipo ahorraría horas si la IA leyera contratos, resumiera expedientes o encontrara una cláusula. Pero esos papeles son de tus clientes. Quizá has prohibido las herramientas públicas y sospechas que alguien las usa igual.',
      hacemos:
        'Instalamos un modelo de lenguaje donde tú decidas y le damos acceso solo a las carpetas que necesita. Después seguimos un documento desde que alguien lo abre hasta que aparece la respuesta y anotamos cada sitio por el que pasa: el modelo, las copias, los registros y cualquier conexión con el exterior.',
      recibes: [
        'Un modelo en el lugar acordado, con una pantalla sencilla para usarlo',
        'Accesos por persona o por función',
        'Un mapa de datos: qué se guarda, dónde, cuánto tiempo y quién lo ve',
        'Normas de uso por escrito para tu equipo',
      ],
      medimos: 'Lo probamos con tareas tuyas y anotamos cuántas respuestas son correctas, cuántas hay que corregir y cuánto tarda cada una.',
      nota: 'Solo decimos que una instalación es totalmente privada cuando hemos comprobado el recorrido entero. Si alguna parte sale fuera, consta en el mapa de datos.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta montar una IA privada',
    parrafos: [
      'Lo deciden tres cosas: el equipo, cuántas personas la usan a la vez y cuántos documentos tiene que consultar. Un resumidor para dos personas se parece poco a un asistente para toda una oficina.',
      'Solemos proponer una prueba pequeña con una sola tarea y documentos que no sean delicados. Así sabes si las respuestas te sirven antes de comprar una máquina. La prueba, la instalación y el mantenimiento posterior se presupuestan por separado y por escrito. El equipo se compra a tu nombre.',
    ],
  },
  como: {
    titulo: 'Local, híbrida o en la nube: cómo elegir',
    pasos: [
      { nombre: 'Separar la información', texto: 'Distinguimos lo que nunca puede salir, lo que puede salir con permiso y lo que ya es público. Muchas empresas descubren que solo el primer grupo necesita un modelo local.' },
      { nombre: 'Mirar la tarea', texto: 'Resumir, clasificar, extraer datos y buscar en tus archivos encajan bien con un modelo local. Un razonamiento largo y complejo puede salir mejor con uno más grande en la nube.' },
      { nombre: 'Elegir el lugar', texto: 'En local todo se queda en tu oficina, y también la máquina que hay que cuidar. La opción híbrida saca fuera solo lo autorizado. La nube da menos trabajo y depende de las condiciones del proveedor.' },
      { nombre: 'Comprobar el recorrido', texto: 'La desconectamos de internet, o vigilamos su tráfico, y confirmamos que hace lo que dice el mapa de datos.' },
    ],
  },
  ejemplo: {
    titulo: 'Un despacho pequeño con una sala llena de expedientes',
    parrafos: [
      'Imagina un despacho de abogados que necesita saber cómo se redactó cierta cláusula en contratos anteriores. Hoy alguien abre las carpetas una a una.',
      'Un modelo local podría buscar en esos contratos y mostrar el párrafo, con un enlace al documento original. No redactaría consejos ni enviaría nada. El abogado leería la fuente y decidiría. Para valorarlo, el despacho podría preparar veinte preguntas con respuesta conocida y ver cuántas acierta antes de usarlo en trabajo real.',
    ],
  },
  preguntas: [
    {
      p: '¿Puede funcionar la IA sin enviar datos a la nube?',
      r: 'Sí. Hay modelos de lenguaje que se instalan en un ordenador de tu oficina y trabajan sin conexión a internet. Lo que hay que revisar es todo lo que rodea al modelo: la aplicación que lo usa, las actualizaciones automáticas, las copias y los informes de uso pueden seguir conectándose al exterior. Por eso probamos el recorrido completo.',
    },
    {
      p: '¿Un modelo local basta para una pyme?',
      r: 'Para tareas bien delimitadas puede bastar: resumir, clasificar, sacar datos de documentos y buscar en tus archivos. En preguntas complejas suele quedarse por debajo de los grandes modelos en la nube, y puede inventarse cosas como cualquier otro. Para saberlo hay que probarlo con tus documentos y con preguntas cuya respuesta ya conoces.',
    },
    {
      p: '¿Qué equipo hace falta para una IA privada?',
      r: 'Depende del tamaño del modelo y de cuántas personas lo usen a la vez. Uno pequeño, para una sola persona, puede funcionar en un ordenador reciente con memoria suficiente. Varios usuarios o documentos largos piden una máquina con tarjeta gráfica dedicada. Lo decidimos después de la prueba, para que no compres más de lo que pide la tarea.',
    },
  ],
  accion: 'Quiero una IA que no saque mis archivos',
  asunto: 'IA privada',
} satisfies TextoServicio;
