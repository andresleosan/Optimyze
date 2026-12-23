import type { TextoInicio } from '../tipos';

export default {
  portada: {
    texto: 'Ayudamos a pequeñas y medianas empresas de Jersey (Islas del Canal) a ordenar sus operaciones, sus sistemas y su marketing. Por ese orden.',
    accion: 'Quiero ver los servicios',
    bajar: 'Baja para empezar',
  },
  horizonte: { titular: '¿Necesitas marketing?' },
  demanda: {
    llegan: ['Consultas', 'Pedidos', 'Reservas'],
    saturan: ['Respuestas tardías', 'Pedidos olvidados', 'Llamadas perdidas'],
    orden: 'El orden correcto',
    titulo: '¿Qué va primero, el marketing o las operaciones?',
    texto:
      'Si ya te cuesta responder a las consultas que tienes, primero van las operaciones. Imagina una campaña que funciona. Entran consultas, pedidos y reservas, y durante unos días da gusto verlo. Luego se contesta tarde, dos personas prometen la misma fecha y un pedido se queda por el camino. El marketing cumplió. La empresa no estaba preparada. Por eso empezamos por quién atiende cada consulta, dónde queda apuntada y cuánto trabajo puedes asumir. Después volvemos a llamar a los clientes.',
  },
  escenas: {
    gigante: {
      titular: 'Solo tú',
      linea: 'sabes cómo funciona todo, así que todo te espera a ti.',
      texto: 'Seguimos un encargo real desde la primera llamada hasta el cobro, vemos dónde se atasca y ponemos un responsable en cada paso. Si puede ser, que no seas tú.',
    },
    binaria: {
      titular: 'Dos veces',
      linea: 'El mismo dato, en el correo, en la hoja de cálculo y otra vez en la factura.',
      texto: 'Conectamos las herramientas que ya usas, construimos las que faltan y automatizamos lo repetitivo. Las decisiones siguen siendo de tu equipo.',
    },
    magnetar: {
      titular: 'Claves viejas',
      linea: 'que todavía le funcionan a quien se fue el año pasado.',
      texto: 'Cerramos los accesos que sobran y protegemos la información que guardas. Después convertimos tus cifras en un panel que te sirva para decidir.',
    },
    galaxia: {
      titular: 'Buen mes',
      linea: 'hasta que llegaron las facturas de los proveedores.',
      texto: 'Un profesional habilitado en Jersey lleva tus libros y los firma. Nosotros coordinamos el trabajo para que veas cuánto te deja de verdad cada encargo.',
    },
    nebulosa: {
      titular: 'Buen servicio',
      linea: 'es lo que promete también toda tu competencia.',
      texto: 'Buscamos por qué te eligen a ti, ponemos precios acordes y lo enseñamos en tu marca, tus fotografías y tus vídeos.',
    },
    regreso: {
      titular: 'Ahora sí',
      linea: 'Llega la misma avalancha de consultas y esta vez hay quien responde.',
      texto: 'Buscadores, redes, correo y campañas traen gente. Tu equipo sabe quién contesta y tú ves de qué canal salió cada venta.',
    },
    cometa: {
      titular: 'Volverían',
      linea: 'si alguien se acordara de llamarlos.',
      texto: 'Cada consulta, presupuesto y reserva queda en un solo sitio, con un nombre al lado y una fecha para el siguiente paso. También los clientes de siempre.',
    },
  },
  forja: {
    titular: 'Todavía no',
    linea: 'Lo que tu empresa hoy no puede hacer y quizá haga mañana.',
    texto: 'Cinco campos que estamos explorando. Estudiamos una idea, la probamos y decidimos si seguir, cambiarla o parar. Hoy ninguno está a la venta.',
    posibilidades: [
      { nombre: 'Personas y organización', texto: 'Incorporar personal, desarrollar equipos y prever cuántas manos harán falta, a partir del trabajo con funciones y formación.' },
      { nombre: 'Robótica y trabajo físico', texto: 'Tareas físicas que se repiten, estudiadas con especialistas. Antes habría que comprobar que el proceso funciona y que un robot compensa.' },
      { nombre: 'Compras y logística', texto: 'Previsión de demanda, proveedores, inventario y entregas, planificados juntos en negocios que mueven mercancía.' },
      { nombre: 'Estrategia y expansión', texto: 'Probar si la empresa aguantaría un local, un servicio o un mercado nuevo sin perder calidad ni margen.' },
      { nombre: 'Productos propios', texto: 'Herramientas reutilizables para reservas, previsión o gestión documental, hechas a partir de lo que funcione en trabajos reales.' },
    ],
  },
  paquetes: {
    titular: 'Tres rutas',
    linea: 'Arreglar lo urgente, atraer clientes o trabajar en toda la empresa.',
    texto: 'Dos tienen el precio publicado. El tercero se acuerda contigo. Y si solo necesitas un servicio, puedes contratar ese y nada más.',
    comparar: 'Comparar los tres paquetes',
  },
  final: {
    titular: 'Cuéntanos',
    linea: 'dónde estás y adónde quieres llegar.',
    texto:
      'No hace falta que sepas qué cambiar primero. Para eso está el plan Optimyze: un solo equipo que conecta todas las partes de la empresa alrededor de tu meta. Si hoy no puedes pagarlo, dínoslo también y buscamos juntos cómo empezar.',
    accion: 'Quiero contaros cómo está mi negocio',
    asunto: 'Dónde estoy y adónde quiero llegar',
  },
} satisfies TextoInicio;
