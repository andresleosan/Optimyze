import type { TextoServicio } from '../tipos';

export default {
  menu: 'Contabilidad',
  respuesta:
    'Organizamos la contabilidad en Jersey (Islas del Canal) de pequeñas empresas. Un profesional habilitado para hacer este trabajo en la isla lleva los libros, prepara las cuentas y firma lo que hace, con un acuerdo directo contigo. Optimyze ordena los documentos, las fechas y las dudas para que todo le llegue completo y a tiempo.',
  resumen: 'Libros, conciliaciones, cobros y cierres a cargo de un profesional habilitado, con los papeles organizados por nosotros.',
  fichas: {
    'llevanza-de-libros': {
      corto: 'Libros',
      nombre: 'Llevanza de libros',
      problema: 'Los recibos están en la furgoneta, en la guantera y en un cajón. Cada trimestre alguien pierde un fin de semana con ellos.',
      hacemos: 'Fijamos una sola forma de enviar recibos y facturas. El profesional asignado clasifica y registra cada movimiento con su documento.',
      recibes: ['Libros al día con la frecuencia acordada', 'Cada apunte unido a su recibo', 'Una lista corta de lo que falta'],
      medimos: 'Movimientos sin documento al cerrar cada periodo.',
    },
    conciliaciones: {
      corto: 'Conciliaciones',
      nombre: 'Conciliaciones bancarias',
      problema: 'Los libros dicen una cosa y el banco otra. Como la diferencia es pequeña, se deja para el mes que viene.',
      hacemos: 'El profesional compara los registros con los extractos del banco y de las tarjetas. Nosotros buscamos la explicación de lo que no cuadra.',
      recibes: ['El saldo conciliado de cada cuenta', 'Las diferencias abiertas y quién debe aclararlas'],
      medimos: 'Número y antigüedad de las diferencias sin explicar.',
    },
    'cobros-y-pagos': {
      corto: 'Cobros y pagos',
      nombre: 'Cobros y pagos al día',
      problema: 'Terminaste el trabajo hace seis semanas. No te han pagado y te da apuro pedirlo.',
      hacemos: 'Ponemos todos los vencimientos en una lista, preparamos los avisos con tu tono y acordamos cuándo conviene que llames tú. Los pagos a proveedores esperan aprobación.',
      recibes: ['Una lista semanal de lo que te deben y lo que debes', 'Avisos listos para enviar', 'Una regla clara sobre quién aprueba los pagos'],
      medimos: 'Dinero vencido y días que tardas de media en cobrar.',
      nota: 'Nada se paga solo. Cada pago lo autorizas tú o la persona que nombres.',
    },
    'cierres-y-estados-financieros': {
      corto: 'Cierres',
      nombre: 'Cierres y estados financieros',
      problema: 'Llega el cierre del año y tu contable te pide treinta documentos que no ves desde febrero.',
      hacemos: 'Reunimos los documentos a lo largo del año. El profesional cierra cada periodo y prepara los estados que recoja su acuerdo contigo.',
      recibes: ['Un calendario con lo que hace falta y cuándo', 'Los estados acordados con el profesional', 'Una conversación sobre lo que dicen'],
      medimos: 'Documentos pendientes en la fecha de cierre y correcciones tardías.',
    },
    'apoyo-fiscal': {
      corto: 'Apoyo fiscal',
      nombre: 'Apoyo fiscal con un especialista',
      problema: 'Tienes una duda de impuestos y tres respuestas de tres amigos.',
      hacemos: 'Reunimos los datos y los documentos y planteamos la consulta a un especialista fiscal, que te asesora directamente.',
      recibes: ['La consulta y sus documentos, en orden', 'La respuesta del especialista por escrito, si es lo que le has encargado'],
      medimos: 'Dudas resueltas antes de la fecha a la que afectan.',
      nota: 'Optimyze no da asesoramiento fiscal.',
    },
  },
  precio: {
    titulo: 'Cuánto cuesta la contabilidad en Jersey',
    parrafos: [
      'El precio lo pone el profesional por escrito, después de ver tu caso. Depende de los movimientos de cada mes, las cuentas bancarias, si estás registrado en GST, lo atrasados que estén los libros y los estados que necesites. Si hay meses por poner al día, eso se presupuesta aparte del servicio habitual.',
    ],
  },
  como: {
    titulo: 'Quién hace cada cosa',
    pasos: [
      { nombre: 'Tú', texto: 'Envías los documentos, contestas las dudas, apruebas los pagos y tomas las decisiones.' },
      { nombre: 'Optimyze', texto: 'Ordena documentos y fechas, y cuida de que ninguna pregunta se pierda entre el profesional y tú.' },
      { nombre: 'El profesional', texto: 'Lleva los libros, prepara las cuentas y firma ese trabajo. Sabes quién es y tienes un acuerdo con él antes de que empiece.' },
    ],
  },
  ejemplo: {
    titulo: 'Una pintora con un cajón lleno de recibos',
    parrafos: [
      'Imagina una pintora con dos empleados. Hace una foto a cada recibo cuando compra la pintura. El sistema lee el importe, y quien lleva los libros lo revisa y lo apunta en la obra que corresponde.',
      'Si la foto sale borrosa, se lo preguntan esa misma semana, cuando todavía se acuerda. A fin de mes quedan pocas dudas, y los documentos del cierre anual ya están en su sitio.',
    ],
  },
  preguntas: [
    {
      p: '¿Cuánto cobra un contable en Jersey?',
      r: 'Depende sobre todo de cuántos movimientos tengas y de lo ordenados que estén. Pide un precio por escrito que diga qué incluye cada mes, qué se cobra aparte y quién prepara las cuentas del año. Para que el presupuesto sea preciso, ten a mano el número de facturas, cuentas bancarias y empleados, y la última fecha en que los libros estuvieron al día.',
    },
    {
      p: '¿En qué se diferencian un contable y un asesor?',
      r: 'En Jersey conviene distinguir tres trabajos. Llevar los libros es registrar ventas, compras, cobros y pagos. Preparar las cuentas es cerrar el periodo y explicar el resultado. Asesorar en impuestos es decirte cómo se aplican las normas a tu caso. A veces los hace una misma firma y a veces no, así que pregunta cuáles entran en el presupuesto.',
    },
    {
      p: '¿Quién responde de mis cuentas?',
      r: 'El profesional responde de su trabajo, según el acuerdo que firmas con él. Tú sigues respondiendo de tu negocio y de darle la información completa. Antes de empezar sabrás quién es, qué parte lleva y qué necesita de ti cada mes. Si una duda pide una decisión profesional, la contesta él.',
    },
    {
      p: '¿Puedo seguir con mi contable actual?',
      r: 'Sí. Si estás a gusto, nosotros ordenamos lo que va antes: recibos, facturas, vencimientos y dudas pendientes. Acordamos con tu contable cómo quiere recibirlo todo, para que no tenga que cambiar su forma de trabajar. Solo necesitas a otro profesional si hay una parte que hoy no cubre nadie.',
    },
  ],
  accion: 'Quiero mis cuentas en orden',
  asunto: 'Contabilidad',
} satisfies TextoServicio;
