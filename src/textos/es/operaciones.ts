import type { TextoServicio } from '../tipos';

export default {
  menu: 'Operaciones',
  respuesta:
    'Un consultor de operaciones estudia cómo trabaja tu empresa y encuentra dónde se pierden el tiempo y el dinero. En Optimyze lo hacemos en Jersey (Islas del Canal), con pequeñas y medianas empresas. Seguimos un encargo real desde la primera consulta hasta el cobro y acordamos contigo qué arreglar primero y cómo comprobar que ha funcionado.',
  resumen: 'Vendes, el equipo no para y el beneficio sigue sin aparecer. Seguimos un encargo real desde la consulta hasta el cobro y averiguamos por qué.',
  fichas: {
    'diagnostico-empresarial': {
      corto: 'Diagnóstico',
      nombre: 'Diagnóstico: adónde se va el beneficio',
      problema:
        'Cierras el mes con buenas ventas y en el banco apenas se nota. Cada uno tiene su teoría. Nadie ha seguido el dinero de un solo encargo de principio a fin.',
      hacemos:
        'Cogemos un encargo reciente y lo recorremos desde el presupuesto hasta el cobro. Apuntamos quién intervino, cuánto esperó, qué se hizo dos veces y qué no llegaste a cobrar.',
      recibes: ['Un mapa de cómo circula el trabajo', 'Las pérdidas principales y su causa probable', 'Una lista de prioridades en orden, con el motivo'],
      medimos: 'Comparamos las horas y los costes reales de un encargo con lo que se presupuestó.',
      nota: 'Nosotros recomendamos. Tú decides qué se arregla y cuándo.',
    },
    'auditoria-de-operaciones': {
      corto: 'Auditoría',
      nombre: 'Auditoría de operaciones: ¿puedes crecer ya?',
      problema:
        'La campaña funciona. Suena el teléfono, se acumulan los presupuestos y al poco tiempo los clientes te persiguen para que contestes. Esa demanda la pagaste tú y se la queda quien respondió antes.',
      hacemos:
        'Antes de que inviertas en marketing, calculamos cuántas consultas, presupuestos y encargos puedes atender en una semana normal. Buscamos el paso donde todo espera, que muchas veces es una persona.',
      recibes: ['Tu capacidad semanal real, paso a paso', 'El cuello de botella y lo que está frenando', 'Lo que conviene resolver antes de pedir más demanda'],
      medimos: 'Consultas contestadas, presupuestos enviados y encargos entregados en la fecha prometida.',
    },
    'organizacion-del-equipo': {
      corto: 'Equipo',
      nombre: 'Funciones y entregas entre personas',
      problema:
        'Dos encargos parecidos y dos resultados distintos. Uno salió a tiempo. El otro se paró porque el recado del lunes nunca llegó a quien hacía el trabajo el jueves. Y todo lo que se sale de lo normal acaba en tu mesa.',
      hacemos:
        'Acordamos con el equipo quién responde de cada paso, qué información acompaña al encargo y qué puede decidir cada uno sin llamarte.',
      recibes: ['Un responsable para cada paso', 'Una lista breve para cada cambio de manos', 'Reglas sobre qué te llega a ti y qué no'],
      medimos: 'Encargos devueltos porque falta información y dudas que te llegan cada semana.',
      nota: 'Organizamos el trabajo. Los contratos y el derecho laboral necesitan un asesor especializado.',
    },
    'gestion-de-recursos': {
      corto: 'Capacidad',
      nombre: 'Capacidad, tiempo y herramientas',
      problema: 'Hay semanas en las que rechazas trabajo y semanas en las que pagas a gente por esperar. Cuál toca lo descubres el lunes por la mañana.',
      hacemos:
        'Comparamos las horas que tienes con las que ya has comprometido y repartimos personas, vehículos y equipo antes de que empiece la semana. También miramos qué herramientas de las que pagas se usan de verdad.',
      recibes: ['Una vista semanal del trabajo reservado y las horas libres', 'Una regla para aceptar, mover o rechazar encargos', 'Una lista de herramientas que mantener, conectar o cancelar'],
      medimos: 'Horas extra, horas paradas y encargos movidos a última hora.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta una revisión de operaciones',
    parrafos: [
      'La revisión inicial cuesta £390 y ocupa hasta seis horas de nuestro trabajo. Sigue un caso real desde la consulta hasta el cobro y termina con una lista de prioridades.',
      'Una mejora suelta cuesta £650. Primera órbita, nuestro paquete de tres mejoras prioritarias, cuesta £1.950 e incluye la revisión inicial. Una auditoría más amplia depende de cuántos equipos, locales y servicios haya, y la presupuestamos por escrito antes de empezar. Precios antes de GST, si corresponde.',
    ],
  },
  como: {
    titulo: 'Del problema al arreglo, paso a paso',
    pasos: [
      { nombre: 'Entender', texto: 'Nos cuentas adónde quieres llegar. Seguimos un caso real y preguntamos al equipo dónde se atasca.' },
      { nombre: 'Priorizar', texto: 'Ordenamos los problemas por urgencia, efecto en el cliente y margen.' },
      { nombre: 'Diseñar', texto: 'Decidimos qué pasos sobran, quién se ocupa de los que quedan y qué herramientas conviene aprovechar.' },
      { nombre: 'Probar y medir', texto: 'Tu equipo prueba el cambio con un encargo corriente y con uno complicado. Después comparamos el resultado con el punto de partida.' },
    ],
  },
  ejemplo: {
    titulo: 'Un taller con muchos pedidos y poco margen',
    parrafos: [
      'Imagina una carpintería de St Helier. Vende bien, pero su dueño no sabe decir qué trabajos dejan dinero. Cogeríamos dos cocinas parecidas y las compararíamos día por día.',
      'Supón que una necesitó otra visita porque las medidas llegaron sin foto, y que nadie la cobró. El primer arreglo sería pequeño: una hoja de medición con fotos y una persona que la revise antes de cortar la madera. Unas cuantas cocinas después, volveríamos a contar las visitas repetidas.',
    ],
  },
  preguntas: [
    {
      p: '¿Por qué trabajo tanto y no gano más?',
      r: 'Muchas veces, porque el precio no cubre todo el trabajo que lleva cada encargo. Las visitas de más, los cambios que nadie cobra y tus propias horas casi nunca salen en el presupuesto. Coge un encargo terminado y apunta todo lo que consumió. Si el margen desaparece ahí, revisa el precio y lo que se repite. Si el encargo sí deja dinero, mira los gastos fijos y los cobros atrasados.',
    },
    {
      p: '¿Qué riesgos tiene crecer demasiado rápido?',
      r: 'El mayor es prometer más de lo que puedes entregar. Se tarda en contestar, aumentan los errores y los clientes de siempre lo notan. También aprieta la caja, porque pagas materiales y sueldos antes de cobrar a los clientes nuevos. Antes de buscar más demanda, comprueba quién contesta, cuánto trabajo cabe en una semana y cuánto aguantaría tu caja.',
    },
    {
      p: '¿Cuánto dura una auditoría de operaciones?',
      r: 'La revisión inicial ocupa hasta seis horas de nuestro trabajo, con una visita o una llamada. Una auditoría completa lleva más, según los servicios, las personas y los locales que abarque. También depende de cuándo pueda enseñarnos tu equipo encargos reales. Las fechas figuran en la propuesta que apruebas antes de empezar.',
    },
    {
      p: '¿Qué necesitáis de mí para empezar?',
      r: 'Un encargo terminado y alguien que nos cuente qué pasó. Bastan el presupuesto, los mensajes y la factura, aunque estén desordenados. También necesitamos saber qué buscas: vender más, ganar más por encargo o tener más tiempo para ti. Cada meta puede llevar a un arreglo distinto.',
    },
  ],
  accion: 'Quiero saber adónde se va mi beneficio',
  asunto: 'Revisión de operaciones',
} satisfies TextoServicio;
