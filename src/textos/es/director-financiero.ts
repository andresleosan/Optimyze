import type { TextoServicio } from '../tipos';

export default {
  menu: 'Dirección financiera',
  respuesta:
    'La dirección financiera externa pone a un profesional de las finanzas a trabajar con tu empresa las horas que necesites, sin entrar en plantilla. Optimyze la ofrece en Jersey (Islas del Canal) a empresas que crecen. El profesional, con su propio acuerdo contigo, calcula cuánto te cuesta cada servicio, qué margen deja y cuándo puede faltar caja, y te ayuda a preparar decisiones como contratar o subir precios.',
  resumen: 'Un profesional de las finanzas, las horas que necesites, para explicarte tus márgenes, tu caja y lo que costaría cada decisión.',
  fichas: {
    'direccion-financiera-externa': {
      corto: 'Dirección financiera',
      nombre: 'Qué hace una dirección financiera externa',
      problema:
        'Las cuentas te llegan meses después de acabar el año. Están bien hechas y no te dicen si puedes permitirte otra furgoneta.',
      hacemos:
        'El profesional repasa contigo los resultados cada cierto tiempo y prepara las decisiones que vienen. Compara escenarios: qué pasa si contratas, si subes precios o si se va tu mayor cliente.',
      recibes: ['Una reunión periódica sobre tus números, en palabras corrientes', 'Escenarios con sus supuestos a la vista', 'Una nota breve de cada reunión con lo que se decidió'],
      medimos: 'Decisiones tomadas con los números delante y cuánto se acercó cada previsión.',
      nota: 'El profesional aconseja y tú decides. El asesoramiento regulado sobre inversiones no forma parte del servicio.',
    },
    'costes-y-margenes': {
      corto: 'Costes y márgenes',
      nombre: 'Costes y márgenes por servicio',
      problema:
        'Puede que el servicio que más vendes sea el que menos te deja. Lo sospechas, porque también es el que más llamadas da.',
      hacemos:
        'Sumamos las horas, los materiales, los desplazamientos y el trabajo repetido de unos cuantos encargos reales de cada servicio. El profesional reparte los gastos fijos y te enseña lo que queda.',
      recibes: ['Una hoja de costes por servicio', 'Tus servicios ordenados por lo que dejan', 'Un precio mínimo por debajo del cual pierdes dinero'],
      medimos: 'Margen por servicio antes y después de cambiar un precio o una forma de trabajar.',
    },
    'flujo-de-caja': {
      corto: 'Flujo de caja',
      nombre: 'Previsión de flujo de caja',
      problema:
        'Hay dinero en la cuenta y estás tranquilo. Dentro de tres semanas coinciden los sueldos, un impuesto y un proveedor, y tu cliente paga a sesenta días.',
      hacemos:
        'Ponemos en un solo calendario lo que esperas cobrar y pagar, semana a semana. El profesional señala las semanas justas y repasa contigo las opciones cuando todavía hay tiempo.',
      recibes: ['Una previsión de caja semana a semana', 'Un nivel de aviso acordado contigo', 'Una lista de lo que se puede adelantar, retrasar o recortar'],
      medimos: 'La diferencia entre el saldo previsto y el real, y los pagos hechos tarde.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta y cuándo no compensa',
    parrafos: [
      'Se paga por el tiempo que necesites y el profesional te da un presupuesto por escrito. Depende de cada cuánto os reunáis, de cómo estén tus libros y de cuántos servicios o sociedades haya que mirar. También puede ser un trabajo puntual, como calcular tus márgenes una vez.',
      'Si tus libros llevan meses de retraso, ponlos al día primero: cualquier previsión se apoyaría en datos viejos. Si tu negocio es sencillo y tu contable ya te explica los resultados, quizá todavía no lo necesites.',
    ],
  },
  como: {
    titulo: 'Las primeras semanas',
    pasos: [
      { nombre: 'La decisión', texto: 'Nos cuentas qué te quita el sueño: una contratación, un precio, un préstamo o un mes que no sale.' },
      { nombre: 'Los números', texto: 'Reunimos los libros, los movimientos del banco y algunos encargos terminados. El profesional comprueba si son de fiar.' },
      { nombre: 'La foto', texto: 'Ves en dos páginas tu margen por servicio y la caja de las próximas semanas.' },
      { nombre: 'El ritmo', texto: 'Acuerdas con el profesional cada cuánto veros, o lo dejas ahí si ya tienes lo que buscabas.' },
    ],
  },
  ejemplo: {
    titulo: 'Una empresa de eventos que duda si contratar',
    parrafos: [
      'Imagina una empresa que organiza eventos. Tiene más trabajo del que puede atender y quiere contratar a alguien fijo. El verano pinta muy bien y nadie ha mirado febrero.',
      'El profesional compararía el coste completo de esa persona con el margen de cada tipo de evento y con los meses flojos. El resultado podría ser un sí, un contrato de temporada o subir antes los precios. La decisión sería del dueño, sabiendo cuántos eventos hacen falta para pagar ese puesto.',
    ],
  },
  preguntas: [
    {
      p: '¿Qué hace un director financiero externo?',
      r: 'Te ayuda a dirigir el negocio con tus números. Interpreta los resultados, calcula márgenes, prevé la caja y prepara decisiones como contratar, invertir o cambiar precios. No sustituye a quien lleva tus libros, porque depende de ese trabajo. Externo quiere decir que no está en tu plantilla. Podéis veros en persona igualmente.',
    },
    {
      p: '¿Cuánto cuesta un director financiero por horas?',
      r: 'Depende de las horas que acordéis y de la experiencia que pida el trabajo. Pide un presupuesto que separe el arranque de las reuniones habituales y que diga qué recibes en cada una. Después compáralo con el tamaño de la decisión. Unas pocas horas antes de firmar un alquiler o de contratar a alguien pueden ser suficientes.',
    },
    {
      p: '¿Cómo calculo el margen de cada servicio?',
      r: 'Coge el precio sin GST y resta todo lo que consumió ese encargo: horas a su coste completo, materiales, desplazamientos, subcontratas y visitas repetidas. Con lo que queda tienes que pagar el alquiler, los seguros y la oficina antes de llamarlo beneficio. Hazlo con varios encargos terminados, porque uno aislado puede ser raro. Cuenta también tus horas, aunque no te las pagues.',
    },
  ],
  accion: 'Quiero entender mis márgenes',
  asunto: 'Dirección financiera externa',
} satisfies TextoServicio;
