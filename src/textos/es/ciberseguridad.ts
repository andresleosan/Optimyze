import type { TextoServicio } from '../tipos';

export default {
  menu: 'Ciberseguridad',
  respuesta:
    'El servicio de ciberseguridad de Optimyze en Jersey (Islas del Canal), para pequeñas y medianas empresas, empieza con una revisión de tus herramientas, datos y accesos. Un especialista comprueba qué está expuesto y te lo explica sin jerga. Recibes una lista de lo que hay que corregir, por orden de riesgo, y decides quién se ocupa de cada parte.',
  resumen: 'Una revisión sin jerga de tus herramientas, datos y accesos, con una lista de lo que hay que corregir primero.',
  fichas: {
    'revision-de-seguridad': {
      corto: 'Revisión',
      nombre: 'Revisión de seguridad: qué está expuesto',
      problema:
        'Tienes un antivirus y cierta tranquilidad. Lo que no tienes es una lista de las cuentas, los equipos y los servicios que pararían el negocio si alguien entrara.',
      hacemos:
        'El especialista hace inventario de equipos, cuentas, web, correo y copias de seguridad. Comprueba ajustes y actualizaciones, y pregunta qué pasaría si cada cosa fallara un lunes por la mañana.',
      recibes: ['Un inventario de lo que usas y quién se ocupa de ello', 'Los riesgos encontrados, explicados sin tecnicismos', 'Las acciones en orden, con el esfuerzo que pide cada una'],
      medimos: 'Riesgos graves abiertos al empezar y los que siguen abiertos en la comprobación acordada.',
      nota: 'La revisión mira ajustes y costumbres. Intentar entrar en tus sistemas es otro trabajo: requiere permiso por escrito y un alcance propio. Ninguna revisión puede prometer que nunca te atacarán.',
    },
    'identidad-y-accesos': {
      corto: 'Accesos',
      nombre: 'Identidad y accesos: quién puede abrir qué',
      problema:
        'Alguien dejó la empresa en primavera y su correo sigue funcionando. La clave del banco está en una nota pegada a la pantalla y cuatro personas conocen la del administrador.',
      hacemos:
        'Listamos todas las cuentas y las comparamos con quienes trabajan hoy contigo. Cerramos las que sobran, damos a cada persona solo lo que pide su puesto y activamos la verificación en dos pasos donde se pueda.',
      recibes: ['Una tabla de personas, funciones y permisos', 'Una rutina breve para altas, cambios y bajas', 'Cuentas individuales en lugar de claves compartidas'],
      medimos: 'Cuentas sin dueño, claves compartidas y cuentas sin verificación en dos pasos.',
      nota: 'Tú apruebas cada cuenta que se cierra o se cambia.',
    },
    'proteccion-de-datos': {
      corto: 'Protección de datos',
      nombre: 'Protección de datos: por dónde pasa tu información',
      problema:
        'Un cliente te pregunta qué guardas sobre él. La respuesta está en el CRM, en dos correos, en un móvil y en una hoja de cálculo que alguien se llevó a casa.',
      hacemos:
        'Dibujamos por dónde entran los datos personales y confidenciales, dónde se tratan, dónde se guardan y quién los recibe. Después separamos lo que debe quedarse dentro de lo que puede ir a un servicio externo.',
      recibes: ['Un mapa de datos que puedes enseñar y mantener al día', 'Una lista de copias que se pueden borrar', 'Normas para enviar y guardar archivos'],
      medimos: 'Sitios donde se guarda el mismo dato y tiempo para reunir todo lo de una persona.',
      nota: 'Hacemos la parte técnica y organizativa. El asesoramiento legal corresponde a un abogado o a un asesor de protección de datos.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta una revisión de seguridad',
    parrafos: [
      'Depende de cuántas personas, equipos y servicios haya que mirar, y de si quieres solo el informe o también ayuda con los arreglos. Te damos un presupuesto por escrito con el alcance: qué se comprueba, qué no y quién lo hace.',
      'La revisión y los arreglos se presupuestan por separado. Puedes llevarle la lista a tu informático de siempre.',
    ],
  },
  como: {
    titulo: 'Qué hace el especialista y qué decides tú',
    pasos: [
      { nombre: 'Acordar el alcance', texto: 'Asignamos al especialista adecuado y dejamos por escrito qué sistemas puede ver. Nadie toca nada fuera de esa lista.' },
      { nombre: 'Revisar', texto: 'Trabaja con el mínimo acceso posible y tu negocio sigue abierto.' },
      { nombre: 'Explicar', texto: 'Repasamos contigo los resultados. De cada riesgo: qué podría pasar, qué cuesta corregirlo y por dónde empezaríamos.' },
      { nombre: 'Corregir y comprobar', texto: 'Lo arregle quien lo arregle, el especialista puede volver a mirar y confirmar que está cerrado.' },
    ],
  },
  ejemplo: {
    titulo: 'Una inmobiliaria y un correo con un número de cuenta',
    parrafos: [
      'Imagina una inmobiliaria que recibe un correo de un proveedor con una cuenta bancaria nueva. Todo parece correcto, hasta la firma. El proveedor nunca lo envió.',
      'Aquí las primeras medidas serían sencillas: verificación en dos pasos en todos los buzones, un repaso a los reenvíos que nadie recuerda haber creado y una norma de la casa. Todo cambio de cuenta se confirma por teléfono, llamando al número que ya estaba guardado. Unas semanas después, la inmobiliaria podría ponerse a prueba con un correo de práctica.',
    ],
  },
  preguntas: [
    {
      p: '¿La ley de ciberseguridad de Jersey afecta a mi negocio?',
      r: 'A un pequeño negocio corriente, lo más probable es que no le obligue directamente. La Cyber Security (Jersey) Law 2026, plenamente en vigor desde el 1 de diciembre de 2026, se dirige a los operadores de servicios esenciales. Deben registrarse, tomar medidas proporcionadas y comunicar los incidentes importantes al centro de ciberseguridad de Jersey en 24 horas. Si crees que puedes ser uno, comprueba los umbrales o consulta a un abogado. Las normas de protección de datos y de tu sector van aparte. (Consultado en diciembre de 2026.)',
    },
    {
      p: '¿Cuánto cuesta una auditoría de ciberseguridad?',
      r: 'Cambia con el tamaño del negocio y la profundidad del trabajo. Revisar las cuentas y los portátiles de una oficina de cinco personas no es lo mismo que probar un sistema que recibe pagos. Al comparar presupuestos, pregunta qué se comprueba, quién lo hace, si te dan una lista ordenada y si incluye una segunda comprobación.',
    },
    {
      p: '¿Qué es Cyber Essentials y me hace falta?',
      r: 'Es una certificación británica respaldada por el centro nacional de ciberseguridad del Reino Unido. Abarca cinco controles: cortafuegos, configuración segura, actualizaciones, accesos de usuarios y protección contra programas maliciosos. En general es voluntaria, aunque algunos clientes se la piden a sus proveedores. Si nadie te la ha pedido, los cinco controles siguen siendo una buena lista de trabajo. Podemos ayudarte a prepararla. El certificado lo emite una entidad autorizada.',
    },
    {
      p: '¿Qué debería corregir primero una pyme?',
      r: 'El correo, porque desde él se puede cambiar casi cualquier otra contraseña. Activa la verificación en dos pasos, cierra las cuentas de quienes ya no están e instala las actualizaciones pendientes. Después recupera un archivo de tu copia de seguridad para comprobar que funciona. Todo eso puedes hacerlo antes de contratar a nadie.',
    },
  ],
  accion: 'Quiero saber qué tengo expuesto',
  asunto: 'Revisión de ciberseguridad',
} satisfies TextoServicio;
