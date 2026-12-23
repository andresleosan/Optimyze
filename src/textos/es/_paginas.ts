import type { TextoPaginas } from '../tipos';

export default {
  catalogo: {
    respuesta:
      'Optimyze presta servicios para empresas en Jersey (Islas del Canal), sobre todo pequeñas y medianas: operaciones, software, ciberseguridad, datos, contabilidad, marca y marketing. Puedes contratar uno solo o conectar varios alrededor de la misma meta. En cada ficha verás qué problema resuelve, qué recibes y cómo comprobamos que ha funcionado.',
    areas: {
      operaciones: 'Para el negocio en el que cada semana sale distinta. Seguimos el trabajo desde la primera llamada hasta el cobro y acordamos quién hace qué.',
      software: 'Webs, herramientas y conexiones entre sistemas, para que nadie copie el mismo dato tres veces. La IA se queda con lo repetitivo, en tus propios equipos si los datos no deben salir.',
      ciberseguridad: 'Quién puede entrar en tu correo, tus archivos y tus cuentas, y qué pasa si entra quien no debe. Lo revisamos y lo corregimos.',
      datos: 'Tus ventas, tus horas y tus costes, reunidos desde los sitios donde están hoy y comprobados antes de que nadie saque conclusiones.',
      contabilidad: 'Libros, nóminas, cierres e impuestos. Los hace y los firma un profesional habilitado en Jersey, con su propio acuerdo. Nosotros coordinamos.',
      marca: 'Qué te distingue, cuánto cobras y cómo se ve. De aquí salen el logotipo, los folletos, las fotografías y los vídeos.',
      marketing: 'Que te encuentren, que te elijan y que alguien les devuelva la llamada. Buscadores, redes, campañas, correo y el seguimiento que convierte una consulta en venta.',
    },
    preguntas: [
      {
        p: '¿Puedo contratar un solo servicio?',
        r: 'Sí. Todos se contratan por separado y sin elegir antes un paquete, salvo la reconstrucción 3D, que está en desarrollo. Si quieres fotografías, hacemos fotografías. Si mientras trabajamos vemos algo cercano que te está costando dinero, te lo decimos y tú decides si quieres tocarlo. El alcance y el precio se acuerdan por escrito antes de empezar.',
      },
      {
        p: '¿Por qué servicio conviene empezar?',
        r: 'Por el que evite que pierdas trabajo que ya tenías ganado. Si hay consultas sin responder o encargos que salen tarde, suele tocar operaciones o seguimiento de clientes. Si cumples bien y te cabe más trabajo, mira la web, los buscadores y el marketing. Si no sabes cuál es tu caso, una revisión inicial de hasta 6 horas cuesta £390 y termina en una lista de prioridades.',
      },
    ],
  },
  paquetes: {
    respuesta:
      'Optimyze tiene tres paquetes de marketing y mejora en Jersey (Islas del Canal). Primera órbita arregla tres urgencias por £1.950. Luz guía reúne web, buscadores, fotografía, vídeo y redes por £2.940 más £895 al mes. El plan Optimyze abarca toda la empresa y su precio se acuerda contigo. También puedes contratar cualquier servicio suelto.',
    lista: {
      primero: {
        nombre: 'Primera órbita',
        descriptivo: 'Tres mejoras prioritarias',
        paraQuien:
          'Para dueños que ya saben dónde duele: consultas que nadie contesta, presupuestos que tardan una semana, trabajo que se hace dos veces. No es el tuyo si lo que te falta es que lleguen clientes nuevos con regularidad.',
        incluye: [
          'Una revisión inicial de hasta 6 horas: una visita o llamada y un caso real seguido desde la consulta hasta el cobro',
          'Tres mejoras acordadas por escrito, de hasta 8 horas cada una y con una ronda de cambios por mejora',
          'Una landing de una página, si quieres que sea una de las tres',
          'Una sesión de hasta 90 minutos con tu equipo y una guía breve por escrito',
          'Un indicador por mejora, medido antes de empezar y a los 30 días',
        ],
        noIncluye: [
          'Software a medida, tiendas en línea o migración de datos',
          'Licencias de terceros, dominios y alojamiento',
          'Contabilidad, nóminas o asesoramiento fiscal',
          'Soporte después de la comprobación a los 30 días',
        ],
        condiciones: ['Un solo pago, sin cuota mensual ni permanencia', 'Las tres mejoras se eligen contigo después de la revisión'],
        accion: 'Quiero arreglar tres cosas',
        asunto: 'Primera órbita: tres cosas que quiero arreglar',
      },
      segundo: {
        nombre: 'Luz guía',
        descriptivo: 'Captación y ventas',
        paraQuien:
          'Para negocios que cumplen bien, pueden atender más trabajo y quieren que los encuentren los clientes adecuados. Si ya vas tarde con las respuestas o las entregas, empieza por Primera órbita: más consultas solo alargarían la cola.',
        incluye: [
          'Una web de ventas de hasta 8 páginas en un idioma, con los textos escritos y dos rondas de cambios',
          'Puesta en marcha en buscadores, ficha de empresa y medición de consultas',
          'Una sesión de foto y vídeo de lanzamiento de hasta 3,5 horas: 15 fotografías editadas y 2 vídeos cortos',
          'Hasta 3 canales, elegidos según tus clientes entre LinkedIn, YouTube, Facebook e Instagram',
          'Cada mes, 8 piezas adaptadas a esos canales, hasta 2 de ellas en vídeo corto',
          'Cada mes, una página o un artículo para buscadores, nuevo o mejorado',
          'Otra sesión de foto y vídeo de hasta 3,5 horas en los meses 2, 4 y 6',
          'Cada mes, una reunión de 45 minutos y un informe: consultas, ventas y de dónde vinieron',
        ],
        noIncluye: [
          'La inversión en anuncios, que pagas tú directamente',
          'La gestión de anuncios de pago (£295 al mes si quieres añadirla)',
          'Responder comentarios y mensajes',
          'Tienda en línea, sistema de reservas o implantación de CRM',
          'Tomas con dron, actores, alquiler de espacios o viajes fuera de Jersey',
          'Garantía de posiciones, consultas o ventas',
        ],
        condiciones: [
          'Mínimo de 6 meses; después, mes a mes con 30 días de aviso',
          'Los 6 primeros meses suman £8.310: £2.940 de puesta en marcha y seis cuotas de £895',
          'Opcional: branding esencial £950, segundo idioma de la web £590, canal adicional £95 al mes',
        ],
        accion: 'Quiero que me encuentren mis clientes',
        asunto: 'Luz guía: puedo atender a más clientes',
      },
      integral: {
        nombre: 'Optimyze',
        descriptivo: 'Toda la empresa',
        paraQuien:
          'Para dueños que saben que la empresa puede llegar más lejos y quieren un solo equipo que la conecte entera alrededor de su meta. Si solo falla una cosa, esto es más de lo que necesitas: contrata ese servicio o empieza por Primera órbita.',
        incluye: [
          'Una revisión de toda la empresa y un plan por fases, en el orden que tu negocio necesita',
          'Una persona que coordina todos los servicios del plan',
          'El profesional adecuado para cada área, asignado cuando le llega el turno',
          'Indicadores acordados contigo antes de empezar y comparados con el punto de partida',
        ],
        noIncluye: [
          'Garantía de beneficio: trabajamos para mejorar tu margen y lo medimos contigo',
          'Contabilidad, nóminas e impuestos dentro de nuestro contrato: los hace un profesional habilitado, con su propio acuerdo',
        ],
        condiciones: [
          'El precio se acuerda hablando, cuando los dos sabemos qué tiene que abarcar el plan',
          'Fases, responsables y pagos quedan por escrito antes de empezar',
          'Si hoy no puedes pagarlo, cuéntanoslo y buscamos juntos cómo empezar',
        ],
        accion: 'Quiero hablar de toda la empresa',
        asunto: 'Optimyze: toda la empresa',
      },
    },
    suelto: {
      titulo: 'Cuánto cuesta lo mismo pieza a pieza',
      texto:
        'Estas son nuestras tarifas para trabajos sueltos, calculadas a £65 la hora. Así, lo que lleva Primera órbita suma £2.600: la revisión, tres mejoras, y la formación con la comprobación a 30 días. El paquete cuesta £1.950, es decir, £650 menos. Una mejora suelta la calculamos a 10 horas y no a 8, porque cada vez hay que conocer el trabajo desde el principio. Lo que lleva Luz guía en sus 6 primeros meses suma £10.505: web, puesta en marcha en buscadores y en canales, cuatro sesiones de foto y vídeo, y seis meses de contenido, SEO y reuniones. El paquete cuesta £8.310, es decir, £2.195 menos. Solo nos comparamos con nuestra propia tarifa, así que pide otros presupuestos y mira bien qué incluye cada uno.',
      filas: [
        { concepto: 'Una hora de trabajo', precio: '£65' },
        { concepto: 'Revisión inicial, hasta 6 horas', precio: '£390' },
        { concepto: 'Una mejora, hasta 10 horas', precio: '£650' },
        { concepto: 'Formación del equipo y comprobación a 30 días, 4 horas', precio: '£260' },
        { concepto: 'Web de hasta 8 páginas, con textos y medición', precio: '£2.600' },
        { concepto: 'Puesta en marcha en buscadores, 6 horas', precio: '£390' },
        { concepto: 'Preparación de canales, 3 horas', precio: '£195' },
        { concepto: 'Sesión de foto y vídeo, hasta 3,5 horas', precio: '£450' },
        { concepto: 'Contenido y publicación: 8 piezas, hasta 3 canales', precio: '£495 al mes' },
        { concepto: 'SEO mensual', precio: '£295 al mes' },
        { concepto: 'Reunión, informe y coordinación, 2 horas', precio: '£130 al mes' },
      ],
    },
    empezar: {
      titulo: 'Si hoy no puedes pagarlo',
      texto:
        'Hay negocios que más necesitan el plan Optimyze justo cuando menos pueden gastar. Si estás en ese punto, escríbenos igualmente y dínoslo sin rodeos. Miramos la empresa contigo, vemos qué podría ir primero y si hay una forma de empezar que nos convenga a los dos. Se acuerda caso por caso y queda por escrito antes de trabajar. Solo se aplica al plan Optimyze.',
    },
    impuestos: 'Precios en libras esterlinas, para empresas y sin GST. Si a tu encargo le corresponde GST, lo verás en el presupuesto escrito antes de aceptarlo.',
    preguntas: [
      {
        p: '¿Qué paquete le conviene a mi negocio?',
        r: 'Depende de qué pasaría si mañana llegara el doble de clientes. Si no podrías atenderlos, Primera órbita arregla las tres cosas que más estorban. Si podrías, pero no saben que existes, el tuyo es Luz guía. Si varias partes de la empresa se frenan unas a otras, hablemos del plan Optimyze. Y si solo necesitas un servicio, contrata ese.',
      },
      {
        p: '¿Puedo pagar mes a mes?',
        r: 'El paquete con cuota mensual es Luz guía: £2.940 de puesta en marcha y £895 al mes, con un mínimo de 6 meses. Primera órbita es un solo pago de £1.950 y después no pagas nada más. En el plan Optimyze los pagos se acuerdan contigo, igual que las fases del trabajo. Las fechas de cada pago figuran en el acuerdo escrito.',
      },
      {
        p: '¿El precio incluye GST?',
        r: 'No. Los precios de esta página se muestran sin GST, el impuesto sobre bienes y servicios de Jersey. Si a tu encargo le corresponde, aparece desglosado en el presupuesto escrito junto con el total, para que conozcas la cifra completa antes de decidir. Lo mismo vale para la hora de £65 y los servicios sueltos.',
      },
      {
        p: '¿Puedo cambiar de paquete más adelante?',
        r: 'Sí. Un camino natural es empezar por Primera órbita, poner al día consultas y entregas, y pasar a Luz guía cuando te quepan más clientes. Antes de cualquier cambio acordamos por escrito el nuevo alcance y el precio, teniendo en cuenta lo que ya está hecho. Si estás en los 6 primeros meses de Luz guía, ese mínimo se mantiene.',
      },
      {
        p: '¿Por qué el tercer paquete no tiene precio fijo?',
        r: 'Porque su tamaño depende de tu empresa. Revisar las operaciones de un equipo de cuatro personas es un trabajo distinto de conectar el inventario, las reservas y las cuentas de dos locales. Preferimos escuchar dónde estás y adónde quieres llegar, y poner cifra a un plan en el que te reconozcas. Recibes el alcance, las fases y el precio por escrito, y entonces decides.',
      },
      {
        p: '¿Una landing cuenta como una de las tres mejoras?',
        r: 'Sí. En Primera órbita, una landing de una página puede ocupar uno de los tres puestos, con el mismo límite de 8 horas y una ronda de cambios. Tiene sentido cuando vendes algo concreto y no tienes adónde enviar a quien pregunta. Si necesitas varias páginas, trabajo en buscadores y fotografías, eso lo cubre Luz guía.',
      },
    ],
  },
  preguntas: {
    respuesta:
      'Contratar un consultor en Jersey (Islas del Canal) debería empezar por una conversación sobre tu negocio, y deberías conocer el alcance y el precio antes de comprometerte. Aquí explicamos cómo trabaja Optimyze con pequeñas y medianas empresas: cómo empezamos, quién hace el trabajo, qué pasa con tu información y cuánto cuesta.',
    grupos: [
      {
        titulo: 'Contratar una sola cosa',
        lista: [
          {
            p: '¿Y si solo necesito un trabajo pequeño?',
            r: 'Pues hacemos un trabajo pequeño. Una mejora suelta de hasta 10 horas cuesta £650, y la hora de trabajo, £65. Ahí puede caber un formulario que mande cada consulta a la persona correcta o una plantilla para tus presupuestos. Si al verlo resulta ser más grande, te lo decimos antes de empezar, con una cifra nueva que puedes aceptar o rechazar.',
          },
          {
            p: '¿Vais a intentar venderme un paquete?',
            r: 'Te diremos si un paquete te sale mejor que las piezas que pides, y te enseñaremos la cuenta. Hasta ahí. Los paquetes existen porque hay trabajos que juntos cuestan menos y salen mejor, como una web y las fotografías que lleva dentro. Si quieres un solo servicio, recibes el precio de un solo servicio.',
          },
          {
            p: '¿Trabajáis con negocios de Guernsey?',
            r: 'Estamos en Jersey y organizamos el trabajo alrededor de la isla. Si tu negocio está en Guernsey, escríbenos y cuéntanos qué necesitas. Hay encargos que se hacen a distancia y otros que piden estar allí, así que te diremos cuál es el tuyo, y si podemos asumirlo, antes de hablar de precio. Luz guía no incluye viajes fuera de Jersey.',
          },
        ],
      },
      {
        titulo: 'Saber qué está fallando',
        lista: [
          {
            p: '¿Qué pasa en la primera conversación?',
            r: 'Nos cuentas qué está pasando y dónde te gustaría ver la empresa. Te preguntamos por un encargo reciente: cómo entró, quién lo atendió, cuánto llevó y qué quedó al final. Con eso podemos proponerte un siguiente paso, que puede ser una revisión, un servicio suelto o un paquete. No tienes que preparar nada ni saber cómo se llama el servicio.',
          },
          {
            p: '¿Cómo averiguáis qué necesita mi negocio?',
            r: 'Siguiendo un caso real desde el primer contacto hasta el cobro. Preguntamos quién interviene, qué herramienta usa, dónde se queda esperando el trabajo y qué ocurre cuando algo sale mal. La revisión inicial dura hasta 6 horas, cuesta £390 por separado y va incluida en Primera órbita. Termina en una lista de prioridades según la urgencia, el efecto en tus clientes y el margen.',
          },
          {
            p: '¿Podéis decirme qué falla con unas pocas preguntas?',
            r: 'No, y desconfiaríamos de quien diga que puede. Unas preguntas sirven para saber dónde mirar. Dos negocios pueden decir que venden mucho y ganan poco, y uno tiene un problema de precios mientras el otro repite trabajo que nunca cobra. Para distinguirlos hay que mirar encargos reales, con sus horas y sus costes.',
          },
        ],
      },
      {
        titulo: 'Quién hace el trabajo',
        lista: [
          {
            p: '¿Quién hace el trabajo, vosotros o un socio?',
            r: 'El profesional adecuado para cada encargo, que asignamos cuando contratas el servicio. Unas veces es alguien de Optimyze y otras un especialista que trabaja con nosotros. En los dos casos coordinamos el trabajo y tienes un único sitio donde preguntar. Nuestra cartera de socios es privada, pero sabrás quién trabaja en tu negocio en cuanto nos contrates.',
          },
          {
            p: '¿Quién firma las cuentas, las nóminas y los impuestos?',
            r: 'Un profesional habilitado para hacerlo en Jersey, con su propio acuerdo contigo. Hace el trabajo, lo firma y responde de él. Optimyze no lleva tus cuentas. Lo nuestro es coordinar: que los documentos le lleguen en orden y que tus sistemas estén conectados, para que las cifras te sirvan de algo cuando tengas que decidir.',
          },
          {
            p: '¿Qué necesitáis de mi equipo?',
            r: 'Un poco de su tiempo y la verdad sobre cómo se hacen las cosas. Quien coge el teléfono o prepara los pedidos sabe dónde se atasca el trabajo, así que hablamos con esas personas y vemos un caso real. Luego prueban la nueva forma de trabajar, en un día normal y con algo que se salga de lo habitual. Tú apruebas los cambios antes de que sean la norma.',
          },
        ],
      },
      {
        titulo: 'Privacidad e IA',
        lista: [
          {
            p: '¿Mi información es confidencial?',
            r: 'Sí. Usamos lo que nos cuentas para trabajar en tu negocio, y no publicamos tu nombre ni tu caso si no nos das permiso. En el primer correo, explícanos qué ocurre sin adjuntar datos de clientes ni contraseñas. Si el trabajo exige entrar en algún sistema, acordamos contigo quién entra y qué puede ver.',
          },
          {
            p: '¿Vais a usar IA con mi información?',
            r: 'Solo cuando forme parte del trabajo acordado contigo. La IA viene bien para tareas repetitivas, como leer una factura y preparar el registro. Antes de usarla acordamos qué datos va a tratar y dónde. Si esa información no debe salir de tu empresa, diseñamos el proceso con modelos que funcionan en equipos locales.',
          },
          {
            p: '¿La IA toma decisiones sobre mi negocio?',
            r: 'No. Tú decides hacia dónde va la empresa, y un profesional resuelve lo que exige criterio experto. La IA prepara, ordena y avisa. Si lee una factura y hay un importe borroso, por ejemplo, ese dato se queda pendiente hasta que una persona mire el original.',
          },
        ],
      },
      {
        titulo: 'Precios, cambios y permanencia',
        lista: [
          {
            p: '¿Cómo sabré el precio antes de empezar?',
            r: 'Lo recibes por escrito, con lo que incluye y lo que no. En la página de paquetes están los precios de dos de ellos y las tarifas de los trabajos sueltos más habituales. Para lo demás, depende del tamaño del encargo, de los sistemas que haya que tocar y de los especialistas que pida. Lo calculamos contigo y no empezamos hasta que lo aceptes.',
          },
          {
            p: '¿Y si el trabajo resulta ser más grande de lo acordado?',
            r: 'Paramos y te avisamos antes de gastar más horas. Lo acordado mantiene su precio. Si aparece algo nuevo, puedes dejarlo para más adelante, cambiarlo por otra parte del trabajo o aceptar un presupuesto aparte. Por eso cada paquete dice sus límites en horas, páginas y rondas de cambios.',
          },
          {
            p: '¿Hay permanencia?',
            r: 'Solo en Luz guía, con un mínimo de 6 meses, porque el contenido y los buscadores necesitan tiempo antes de poder juzgarlos. Después sigue mes a mes y puedes parar avisando con 30 días. Primera órbita es un solo pago y termina con la comprobación a los 30 días. En el plan Optimyze, la duración se acuerda contigo.',
          },
          {
            p: '¿Garantizáis resultados?',
            r: 'No. Nos comprometemos con el trabajo que figura en el acuerdo. Nadie puede garantizar con honestidad un beneficio, un número de clientes o un puesto en Google, porque eso también depende de tus precios, de tu mercado y de cómo cumples. Lo que hacemos es acordar contigo un indicador, como el tiempo que tarda en salir un presupuesto, apuntar cómo está hoy y compararlo después.',
          },
        ],
      },
    ],
  },
  nosotros: {
    respuesta:
      'Optimyze es una consultora de empresas de Jersey (Islas del Canal) para dueños de pequeños y medianos negocios. Estudiamos cómo funciona la empresa, acordamos contigo adónde debe ir y ponemos al profesional adecuado en cada trabajo. Hablas con un solo equipo, las decisiones son tuyas y puedes contratar un servicio o varios.',
    apartados: [
      {
        titulo: '¿Qué es Optimyze?',
        parrafos: [
          'Somos el puente entre un dueño y las personas, herramientas y recursos que su empresa necesita para avanzar. Muchos dueños piden marketing. A veces tienen razón. Otras veces los clientes ya están en la puerta y se pierden porque nadie contestó o porque el presupuesto salió tarde.',
          'Por eso miramos la empresa antes de recomendar nada. Una revisión completa puede acabar en un solo encargo, pequeño y bien delimitado, y eso es un buen resultado.',
        ],
      },
      {
        titulo: '¿Dónde está Optimyze?',
        parrafos: [
          'Estamos en St Helier, Jersey, y trabajamos con negocios de la isla. Eso cuenta para la parte del trabajo que hay que ver en persona: cómo sale un pedido de la cocina, dónde se acumulan los papeles, qué se encuentra un cliente cuando entra.',
        ],
      },
      {
        titulo: 'Cómo trabajamos',
        parrafos: [
          'Primero escuchamos qué quieres y seguimos un caso real desde el primer contacto hasta el cobro. Después elegimos contigo dónde intervenir, según lo que urge, lo que afecta a tus clientes y lo que le hace a tu margen.',
          'Quitamos los pasos que sobran y ponemos un responsable en los demás. Si una herramienta que ya pagas sirve, la adaptamos antes de plantear construir otra. Tu equipo prueba el cambio con un caso corriente y con uno difícil, y comparamos el resultado con el punto de partida.',
        ],
      },
      {
        titulo: 'Cómo trabajamos con especialistas',
        parrafos: [
          'Nadie sabe a la vez de nóminas, de cámaras y de servidores. Cuando contratas un servicio, asignamos al profesional que hace falta y coordinamos su trabajo con todo lo demás. No tienes que explicar tu negocio otra vez a cada persona nueva.',
          'La contabilidad, las nóminas y los impuestos los hace y los firma un profesional habilitado en Jersey, con su propio acuerdo. Nuestra cartera de socios es privada; la persona asignada a tu negocio no es un secreto para ti.',
        ],
      },
      {
        titulo: 'Cómo usamos la IA y dónde decide una persona',
        parrafos: [
          'La IA se ocupa de tareas repetitivas: leer documentos, clasificar mensajes, preparar borradores. Si tus datos no deben salir de la empresa, diseñamos el proceso con modelos que funcionan en local.',
          'Cuando un documento no se lee bien o un caso no encaja en las reglas, pasa a una persona. El profesional decide en lo que es de su especialidad. Tú decides hacia dónde va la empresa y a qué ritmo.',
        ],
      },
    ],
    investigacion: {
      titulo: 'Investigación y desarrollo: qué exploramos',
      texto:
        'La primera pregunta que le hacemos a un negocio es qué lo limita hoy. La investigación se hace otra: qué podría hacer mañana que todavía no puede. Estudiamos una tecnología o una forma nueva de trabajar, la probamos en pequeño y decidimos si seguir, cambiarla o parar. Los campos de abajo están en exploración. No son servicios que puedas contratar y no damos fechas.',
    },
  },
  contacto: {
    respuesta:
      'Para hablar con Optimyze en Jersey (Islas del Canal), escríbenos un correo. Cuéntanos dónde está tu negocio y adónde quieres llevarlo, aunque todavía no sepas qué hay que cambiar primero. Puedes preguntar por un servicio, por un paquete o por toda la empresa. No hay ningún formulario que rellenar.',
    que: {
      titulo: '¿Qué pongo en el primer mensaje?',
      lista: [
        'A qué se dedica tu negocio y cuántas personas trabajan en él, más o menos',
        'Qué ha pasado para que escribas hoy, con tus palabras',
        'Adónde te gustaría llegar: vender más, ganar más con cada encargo o tener más tiempo libre',
        'Qué has probado ya, si has probado algo',
        'Si vas justo de dinero y te interesa el plan Optimyze, dilo desde el principio',
        'No incluyas contraseñas ni datos personales de tus clientes, por favor',
      ],
    },
    despues: {
      titulo: 'Qué pasa después',
      pasos: [
        'Leemos tu mensaje y te contestamos por correo, con preguntas si necesitamos entender algo mejor.',
        'Hablamos de tu negocio y de un encargo reciente, para ver dónde tiene sentido mirar primero.',
        'Te proponemos un siguiente paso, que puede ser un servicio, un paquete o una revisión, y te explicamos por qué.',
        'Recibes el alcance y el precio por escrito. No empieza nada hasta que digas que sí.',
      ],
    },
    asunto: 'Dónde está mi negocio y adónde quiero llevarlo',
  },
} satisfies TextoPaginas;
