import type { TextoInicio } from '../tipos';

export default {
  portada: {
    texto: 'We help small and mid-sized businesses in Jersey, Channel Islands, put their operations, systems and marketing in order. In that order.',
    accion: 'Show me the services',
    bajar: 'Scroll to begin',
  },
  horizonte: { titular: 'Need marketing?' },
  demanda: {
    crece: ['A world grows by what it pulls in.', 'So does a business.'],
    clientes: 'Every light is a customer.',
    ritmo: 'They arrive faster than it can cool.',
    llegan: ['Calls', 'Orders', 'Bookings'],
    pierden: ['Missed calls', 'Forgotten orders', 'Double bookings'],
    climax: ['The marketing worked.', 'The business wasn’t ready.'],
    puente: 'Three things were missing.',
    condiciones: [
      {
        titulo: 'Values and goals',
        astro: 'The star is the centre',
        texto: 'First you decide where the business is going, and which jobs you will turn down.',
        sin: 'No values or goals',
        sintoma: 'You say yes to every job, work harder than ever and can’t tell if you’re getting anywhere.',
      },
      {
        titulo: 'Strategy',
        astro: 'Jupiter clears the way',
        texto: 'Then you choose which customers you want, and how fast you can take them on.',
        sin: 'No strategy',
        sintoma: 'Everyone turns up at once, and your best customer queues behind people who only want a price.',
      },
      {
        titulo: 'Infrastructure',
        astro: 'The Moon keeps it steady',
        texto: 'And before you advertise, you settle who replies, where it gets written down and how much work you have room for.',
        sin: 'No infrastructure',
        sintoma: 'Every message lives on your phone. The day you miss a call, the customer rings somebody else.',
      },
    ],
    calma: ['The same customers.', 'Now at a pace you can keep up with.'],
    orden: 'The right order',
    titulo: 'Do I need marketing or better operations first?',
    texto:
      'If you answer everyone and still have room in the week, start with marketing. If calls are already slipping past you, operations come first: every advert will bring in more calls that nobody answers.',
    cierre: 'A business that holds together can grow.',
    falta: {
      titulo: 'Take one away',
      pista: 'Pick one and see what happens to the business.',
      accion: 'Tell me which one I’m missing',
      asunto: 'Which one am I missing?',
      nota: ['This opens an email to us. Tell us what’s slipping past you. If it needs a proper look, the ', 'initial review', ' is £390 and takes up to six hours.'],
      cuerpo: 'What’s slipping past us is: ',
      cuerpoCon: 'I think we’re missing: {x}.\n\nWhat’s slipping past us is: ',
    },
  },
  escenas: {
    gigante: {
      titular: 'Only you',
      linea: 'know how everything works, so everything waits for you.',
      texto: 'We follow a real job from the first call to the payment, find where it stalls and give every step an owner. Someone other than you, where possible.',
    },
    binaria: {
      titular: 'Typed twice',
      linea: 'The same details go in the email, the spreadsheet and the invoice.',
      texto: 'We connect the tools you already use, build the ones you are missing and hand the repetitive work to automation. Your team keeps the decisions.',
    },
    magnetar: {
      titular: 'Old passwords',
      linea: 'still work for people who left last year.',
      texto: 'We close the access nobody should have and protect the information you hold. Then we turn your figures into a dashboard you can decide with.',
    },
    galaxia: {
      titular: 'Good month',
      linea: 'or so it seemed, until the supplier invoices arrived.',
      texto: 'A professional authorised to do it in Jersey keeps and signs off your books. We coordinate the work, so you can see what each job really leaves you.',
    },
    nebulosa: {
      titular: 'Great service',
      linea: 'is what every one of your competitors promises too.',
      texto: 'We find the reason customers choose you, set prices that reflect it and show it in your brand, your photographs and your video.',
    },
    regreso: {
      titular: 'This time',
      linea: 'the rush of enquiries finds somebody ready to answer.',
      texto: 'Search, social media, email and campaigns bring people in. Your team knows who replies, and you can see which channel each sale came from.',
    },
    cometa: {
      titular: 'They’d return',
      linea: 'if somebody remembered to call them.',
      texto: 'Every enquiry, quote and booking is kept in one place, with a name beside it and a date for the next step. Past customers included.',
    },
  },
  forja: {
    titular: 'Not yet',
    linea: 'What your business cannot do today, and might do tomorrow.',
    texto: 'Five areas we are exploring. We study an idea, test it and decide whether to continue, change it or stop. None of them is for sale today.',
    posibilidades: [
      { nombre: 'People and organisation', texto: 'Taking on staff, developing teams and planning how many hands you will need, building on the work with roles and training.' },
      { nombre: 'Robotics and physical work', texto: 'Repetitive physical tasks, looked at with specialists. First we would check that the process works and that a robot makes sense.' },
      { nombre: 'Purchasing and logistics', texto: 'Demand forecasts, suppliers, stock and deliveries, planned together in businesses that move goods.' },
      { nombre: 'Strategy and expansion', texto: 'Testing whether the business could carry a new site, service or market without losing quality or margin.' },
      { nombre: 'Products of our own', texto: 'Reusable tools for bookings, forecasting or document management, built from whatever proves useful in real work.' },
    ],
  },
  paquetes: {
    titular: 'Three routes',
    linea: 'Fix what is urgent, win more customers or work on the whole business.',
    texto: 'Two have a published price. The third is agreed with you. And if you only need one service, you can buy just that.',
    comparar: 'Compare the three packages',
  },
  final: {
    titular: 'Tell us',
    linea: 'where you are and where you want to go.',
    texto:
      'You do not have to know what to change first. That is what the Optimyze plan is for: one team connecting every part of the business around your goal. If you cannot pay for it today, tell us that too, and we will look for a way to begin.',
    accion: 'I want to tell you about my business',
    asunto: 'Where I am and where I want to go',
  },
} satisfies TextoInicio;
