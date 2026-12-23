import type { TextoServicio } from '../tipos';

export default {
  menu: 'Finance director',
  respuesta:
    'A virtual finance director is a finance professional who works with your business for the hours you need, without joining the payroll. Optimyze assigns one to growing firms in Jersey, Channel Islands, under their own agreement with you. They work out what each service costs you, what margin it leaves and when cash could run short, and help you prepare decisions such as hiring.',
  resumen: 'A finance professional, for the hours you need, to explain your margins, your cash and what each decision would cost.',
  fichas: {
    'direccion-financiera-externa': {
      corto: 'Finance director',
      nombre: 'What a virtual finance director does',
      problema:
        'You get the accounts months after the year has ended. They’re correct, and they don’t tell you whether you can afford another van.',
      hacemos:
        'The professional reviews your results with you at an agreed interval and prepares the decisions ahead. They compare scenarios: what happens if you hire, if you raise prices or if your biggest customer leaves.',
      recibes: ['A regular meeting about your figures, in plain words', 'Scenarios with their assumptions in view', 'A short note after each meeting with what was decided'],
      medimos: 'Decisions taken with figures in front of you, and how close each forecast came.',
      nota: 'They advise and you decide. Regulated investment advice isn’t part of this service.',
    },
    'costes-y-margenes': {
      corto: 'Costs and margins',
      nombre: 'Costs and margins by service',
      problema:
        'Your best-selling service may be the one that leaves you least. You suspect it, because it’s also the one that causes the most phone calls.',
      hacemos:
        'We add up the hours, materials, travel and repeated work of a few real jobs for each service. The professional shares out the fixed costs and shows you what’s left.',
      recibes: ['A cost sheet for each service', 'The services in order of what they leave', 'A minimum price below which you lose money'],
      medimos: 'Margin by service, before and after you change a price or a way of working.',
    },
    'flujo-de-caja': {
      corto: 'Cash flow',
      nombre: 'Cash flow forecasting',
      problema:
        'There’s money in the account and you feel fine. In three weeks wages, a tax bill and a supplier all fall due, and your customer pays at sixty days.',
      hacemos:
        'We put expected money in and out on one calendar, week by week. The professional marks the tight weeks and goes through the options with you while there’s still time to act.',
      recibes: ['A week-by-week cash forecast', 'A warning level agreed with you', 'A list of what can be brought forward, delayed or cut'],
      medimos: 'The gap between forecast and actual balance, and payments made late.',
    },
  },
  precio: {
    titulo: 'What it costs, and when it doesn’t make sense',
    parrafos: [
      'It’s charged for the time you need, and the professional gives you a written quote. The price depends on how often you meet, the state of your books and how many services or companies there are to look at. It can also be a one-off job, such as working out your margins once.',
      'If your books are months behind, sort them out first: any forecast would rest on old figures. If your business is simple and your accountant already explains the results to you, you may not need this yet.',
    ],
  },
  como: {
    titulo: 'The first weeks',
    pasos: [
      { nombre: 'The decision', texto: 'You tell us what’s keeping you awake: a hire, a price, a loan or a month that doesn’t add up.' },
      { nombre: 'The figures', texto: 'We collect the books, bank movements and some finished jobs. The professional checks whether they can be trusted.' },
      { nombre: 'The picture', texto: 'You see your margin by service and the coming weeks of cash on two pages.' },
      { nombre: 'The rhythm', texto: 'You agree with the professional how often to meet, or stop there if you have what you needed.' },
    ],
  },
  ejemplo: {
    titulo: 'An events firm deciding whether to hire',
    parrafos: [
      'Imagine a company that organises events. It has more work than it can handle and wants to hire someone permanent. Summer looks excellent and nobody has looked at February.',
      'The professional would set the full cost of that person against the margin of each type of event and the quiet months. The result might be a yes, a seasonal contract or a price rise first. The owner would choose, knowing how many events it takes to pay for the job.',
    ],
  },
  preguntas: [
    {
      p: 'What does a virtual finance director do?',
      r: 'They help you use your figures to run the business. They interpret results, calculate margins, forecast cash and prepare decisions such as hiring, investing or changing prices. They don’t replace the person who keeps your books, whose work they depend on. Virtual means they’re not on your staff; you can still meet in person.',
    },
    {
      p: 'How much does a fractional finance director cost?',
      r: 'It depends on the hours you agree and on the experience the job calls for. Ask for a quote that separates the starting work from the regular meetings and says what you receive each time. Then compare it with the size of the decision. A few hours before signing a lease or hiring someone can be enough.',
    },
    {
      p: 'How do I work out the margin of each service?',
      r: 'Take the price without GST and subtract everything that job used: hours at their full cost, materials, travel, subcontractors and any repeat visit. What’s left has to pay for rent, insurance and the office before it becomes profit. Do it with several finished jobs, because a single one may be unusual. Include your own hours, even if you don’t pay yourself for them.',
    },
  ],
  accion: 'I want to understand my margins',
  asunto: 'Virtual finance director',
} satisfies TextoServicio;
