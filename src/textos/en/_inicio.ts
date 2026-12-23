import type { TextoInicio } from '../tipos';

export default {
  portada: {
    texto: 'We help small and mid-sized businesses in Jersey, Channel Islands, put their operations, systems and marketing in order. In that order.',
    accion: 'Show me the services',
    bajar: 'Scroll to begin',
  },
  horizonte: { titular: 'Need marketing?' },
  demanda: {
    llegan: ['Enquiries', 'Orders', 'Bookings'],
    saturan: ['Late replies', 'Lost orders', 'Missed calls'],
    orden: 'The right order',
    titulo: 'Do I need marketing or better operations first?',
    texto:
      'If you struggle to answer the enquiries you already get, operations come first. Picture a campaign that works. Enquiries, orders and bookings pour in, and for a few days it feels wonderful. Then replies go out late, two people promise the same date and an order gets lost. The marketing did its job. The business was not ready for it. So we start with who picks up each enquiry, where it is recorded and how much work you can take on. Then we bring the customers back.',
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
      titular: 'Ready now',
      linea: 'The same rush of enquiries, and this time somebody answers.',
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
