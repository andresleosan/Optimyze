import type { TextoServicio } from '../tipos';

export default {
  menu: 'Nóminas',
  respuesta:
    'Organizamos las nóminas en Jersey (Islas del Canal) de equipos pequeños. Un profesional habilitado calcula los sueldos, prepara las nóminas y la declaración mensual de ITIS y seguridad social, y responde de ese trabajo con su propio acuerdo contigo. Optimyze reúne los cambios del mes para que horas, altas y bajas lleguen completas y antes de la fecha límite.',
  resumen: 'Nóminas y declaraciones mensuales a cargo de un profesional habilitado, con los cambios reunidos antes de la fecha límite.',
  fichas: {
    nominas: {
      corto: 'Nóminas',
      nombre: 'Qué cubre el servicio de nóminas',
      problema:
        'Última semana del mes. Buscas las horas extra en un grupo de mensajes, alguien te recuerda que empezó el día 12 y aún tienes que calcular qué se descuenta. Si te equivocas, el primero en notarlo es quien está esperando cobrar.',
      hacemos:
        'Te damos un único sitio y una fecha de cierre para los cambios del mes. El profesional los revisa, pregunta por lo que le extraña y calcula sueldos y descuentos. Tú ves el total y lo apruebas antes de que se pague a nadie.',
      recibes: [
        'La nómina de cada empleado',
        'Un resumen mensual con el coste total para la empresa',
        'La declaración mensual, preparada para presentar',
        'Un registro de cambios: quién pidió cada uno y quién lo aprobó',
      ],
      medimos: 'Nóminas corregidas después del día de pago, cambios que llegan tarde y declaraciones presentadas dentro de plazo.',
      nota: 'El pago a tu personal lo autorizas tú. Las dudas sobre contratos, despidos o conflictos van a un asesor laboral.',
    },
  },
  precio: {
    titulo: 'Cuánto cuestan las nóminas en Jersey',
    parrafos: [
      'El profesional te da un precio por escrito. Depende de cuántas personas tengas, de si pagas por semanas o por meses, de cuánto varían las horas y de las altas y bajas que haya. Un equipo de cinco con sueldo fijo da mucho menos trabajo que cinco personas a turnos.',
      'Pregunta si el presupuesto incluye la puesta en marcha, las declaraciones mensuales, las correcciones y los documentos de fin de año. Nosotros pedimos al profesional que detalle cada cosa, para que puedas compararlo con cualquier otro.',
    ],
  },
  como: {
    titulo: 'Qué necesitamos cada mes y quién lo revisa',
    pasos: [
      { nombre: 'Puesta en marcha', texto: 'Nos das la lista de empleados, sus condiciones de pago y las últimas nóminas. El profesional confirma qué más necesita, como el tipo de retención de cada persona.' },
      { nombre: 'Cambios del mes', texto: 'Antes del cierre envías horas, ausencias, vacaciones, pagas extra, altas y bajas. Si no hay ninguno, nos lo dices también.' },
      { nombre: 'Revisión', texto: 'El profesional compara el mes con el anterior y pregunta por cualquier salto que no sepa explicar.' },
      { nombre: 'Aprobación', texto: 'Repasas el resumen y das el visto bueno. Después vienen las nóminas, el pago que tú autorizas y la declaración.' },
    ],
  },
  ejemplo: {
    titulo: 'Un restaurante con turnos, propinas y un cocinero nuevo',
    parrafos: [
      'Imagina un restaurante con nueve personas. Las horas están en un cuadrante de papel que cambia durante la semana, y el encargado lo reconstruye de memoria a fin de mes.',
      'Empezaríamos por el cuadrante: una sola versión, corregida el mismo día en que algo cambia. Los datos del cocinero nuevo se pedirían al contratarlo, mucho antes del día de cobro. El profesional recibiría las horas cerradas y preguntaría por lo que no encaje. Después, el restaurante contaría cuántas nóminas hubo que corregir en los tres primeros meses.',
    ],
  },
  preguntas: [
    {
      p: '¿Cuánto cuesta externalizar las nóminas en Jersey?',
      r: 'No hay una cifra única, porque el precio sigue al número de empleados, a cada cuánto pagas y a lo que cambia cada mes. Para comparar presupuestos, pregunta qué incluye el precio por nómina, cuánto cuesta la puesta en marcha, si entran las declaraciones y qué ocurre cuando hay que corregir algo.',
    },
    {
      p: '¿Qué declaraciones presenta una empresa con empleados en Jersey?',
      r: 'La principal es la declaración conjunta del empleador (combined employer return). Según gov.je, consultado en diciembre de 2026, se presenta cada mes y reúne el impuesto descontado de los sueldos (ITIS), las cotizaciones a la seguridad social y los datos de plantilla. La declaración y el pago vencen a los 15 días de acabar el mes, y presentarla tarde tiene sanción. Las retribuciones en especie se declaran aparte. El profesional te confirmará qué te corresponde.',
    },
    {
      p: '¿Podéis asumir las nóminas a mitad de año?',
      r: 'Sí, siempre que estén disponibles los datos hasta esa fecha. El profesional necesita las nóminas del año, lo descontado y lo pagado, las declaraciones presentadas y los datos actuales de cada empleado. Conviene comparar un mes calculado de las dos formas antes de cambiar. Si algo no cuadra, se aclara antes del siguiente día de pago.',
    },
  ],
  accion: 'Quiero quitarme las nóminas de encima',
  asunto: 'Nóminas',
} satisfies TextoServicio;
