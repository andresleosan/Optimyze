import type { TextoServicio } from '../tipos';

export default {
  menu: 'Data and dashboards',
  respuesta:
    'Data analytics means bringing together the records you already have, such as sales, bookings, hours and invoices, so you can see what is happening and decide. Optimyze does it for small and mid-sized businesses in Jersey, Channel Islands. You get figures with clear definitions, a dashboard you can read without help and someone to go through the results with you.',
  resumen: 'We bring scattered records together so you can see sales, workload and margin in one place and decide with evidence.',
  fichas: {
    'preparacion-de-datos': {
      corto: 'Data preparation',
      nombre: 'Data preparation and clean-up',
      problema: 'The same customer appears three times: with their full name, with their initials and as “Dave (van)”. Every total depends on who added it up.',
      hacemos: 'We gather the files and systems you use, remove duplicates and agree which source counts for each figure. The originals stay as they were.',
      recibes: ['A clean set of data with its sources noted', 'A list of gaps and doubts for you to settle', 'Simple rules to stop the mess coming back'],
      medimos: 'Duplicates, empty fields and totals that don’t match between sources.',
    },
    'paneles-de-control': {
      corto: 'Dashboards',
      nombre: 'Dashboards and KPIs',
      problema: 'Your software gives you forty charts. You still ring the office to ask how the week is going.',
      hacemos: 'We start with the decisions you make each week and choose the few figures that affect them: sales, bookings, time per job, enquiries won or margin.',
      recibes: ['One screen with the agreed indicators', 'A sentence explaining how each one is worked out', 'Updates from your systems where they allow it'],
      medimos: 'Decisions taken with the dashboard, and time spent putting reports together.',
    },
    'analisis-de-negocio': {
      corto: 'Business analysis',
      nombre: 'Business analysis: where to act',
      problema: 'Sales are up and you can’t say why. It could be a new type of customer, one channel or a good month.',
      hacemos: 'We split the figures by service, customer type, channel and season, and look for differences large enough to act on. We also tell you when the data can’t answer the question.',
      recibes: ['A short report that answers your question', 'The two or three differences that matter most', 'A suggestion you can test on a small scale'],
      medimos: 'Whether the change you made moved the figure we were watching.',
    },
    'prediccion-de-demanda': {
      corto: 'Forecasting',
      nombre: 'Demand forecasting, with its uncertainty',
      problema: 'You order stock and arrange shifts by instinct. Some weeks it works out. Others end in the bin or in overtime.',
      hacemos: 'If there’s enough history, we estimate the bookings or workload of the coming weeks and give you a range. Then we compare it with what really happened.',
      recibes: ['A forecast with a low, likely and high figure', 'A record of how far off earlier forecasts were'],
      medimos: 'The gap between forecast and reality, compared with your usual way of guessing.',
      nota: 'With little history, or after a big change, we’ll tell you it’s too soon to forecast.',
    },
    'seguimiento-de-gestion': {
      corto: 'Reviews',
      nombre: 'Regular management reviews',
      problema: 'The report arrives, everybody says “interesting” and it’s never opened again.',
      hacemos: 'We go through the figures with you at an agreed interval, look at what has drifted and settle on one next step.',
      recibes: ['A meeting with a fixed agenda', 'A note of each decision, with a person and a date'],
      medimos: 'Decisions carried out by the following meeting.',
    },
  },
  precio: {
    titulo: 'What data work costs',
    parrafos: [
      'Preparing the data usually decides the price: how many sources there are, how untidy they are and whether they can be connected. A small, well-defined piece, such as one dashboard from a clean source, can be a single improvement, at £650. Everything else is quoted in writing. Prices are before GST, where it applies.',
    ],
  },
  como: {
    titulo: 'From a question to a decision',
    pasos: [
      { nombre: 'Your question', texto: 'We begin with something you need to decide, such as which service to promote.' },
      { nombre: 'A sample', texto: 'We look at a small part of your data to see whether it can answer.' },
      { nombre: 'The analysis', texto: 'We work with the least personal data possible and explain each step.' },
      { nombre: 'The decision', texto: 'You make it. We agree how you’ll know if it was right.' },
    ],
  },
  ejemplo: {
    titulo: 'A café that is full and still unsure',
    parrafos: [
      'Picture a café that opens every day because it always has. The till knows what is sold each hour, and the rota knows who was working. Nobody has put them side by side.',
      'With both on one screen, the owner could see which hours cover their own cost. They might shorten one afternoon for a month and check whether those customers come at another time or don’t come back.',
    ],
  },
  preguntas: [
    {
      p: 'What KPIs should a small business track?',
      r: 'Few, and each one linked to a decision. For many service businesses these are enough: enquiries received, how many become jobs, hours per job against the hours quoted, margin by service and money still to collect. If a figure goes up or down and you wouldn’t do anything different, stop tracking it.',
    },
    {
      p: 'Is my data good enough to forecast demand?',
      r: 'It might be if you have dated records of sales or bookings that cover your busy and quiet seasons, ideally more than once. They must also be recorded in the same way throughout. If you changed your prices, opening hours or services halfway through, the forecast will be weaker. We check that with a sample before we propose any work.',
    },
    {
      p: 'Can you work with our spreadsheets?',
      r: 'Yes. For many small businesses a well-organised spreadsheet is enough. We check it for broken formulas, mixed dates and duplicated customers, and leave it so that one person can’t break it by accident. We’d only suggest another tool if several people need to edit it at once or it has become too slow to use.',
    },
  ],
  accion: 'I want to see my figures clearly',
  asunto: 'Data and dashboards',
} satisfies TextoServicio;
