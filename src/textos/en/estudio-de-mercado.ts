import type { TextoServicio } from '../tipos';

export default {
  menu: 'Market research',
  respuesta:
    'Optimyze carries out market research in Jersey, Channel Islands, for owners about to open, launch, expand or change their prices. We find out who buys, what they compare you with and what they are prepared to pay, using sources suited to a small island. You finish with a recommendation you can act on, doubts included.',
  resumen: 'Who buys, what they compare you with and what they would pay, before you sign a lease or order stock.',
  fichas: {
    'estudio-de-mercado': {
      corto: 'Market study',
      nombre: 'Customer and market study',
      problema:
        'You are about to sign a lease, buy a machine or hire someone because you feel the demand is there. The feeling comes from the customers you already have, and they are the ones who said yes.',
      hacemos:
        'We write down what would have to be true for the decision to work. Then we check it with official statistics, your own sales, conversations with buyers and with people who chose somebody else, and small tests such as pre-orders.',
      recibes: [
        'Customer types, with what they need and how they buy',
        'An estimate of demand as a range, showing how it was worked out',
        'A recommendation: go ahead, change something or stop',
      ],
      medimos:
        'Each assumption is marked as confirmed, doubtful or false. After you open, you compare the first months with our range.',
      nota: 'No study removes the risk. It tells you where the risk is and what it would cost to find out more.',
    },
    'analisis-de-competencia': {
      corto: 'Competitors',
      nombre: 'Competitor analysis',
      problema:
        'You know your competitors by name, but not what a customer finds when they ask all of you for the same thing.',
      hacemos:
        'We follow the path of someone who is choosing: what they see on Google, which prices are public, what the reviews repeat. We include competitors off the island, such as online shops that deliver here.',
      recibes: [
        'A side-by-side comparison of offer, message, public prices and buying experience',
        'The needs nobody is serving well, and what you can ignore',
      ],
      medimos: 'Each gap becomes a specific change to your offer, and we check whether buyers mention it.',
    },
    'estrategia-de-precios': {
      corto: 'Pricing',
      nombre: 'Pricing strategy',
      problema:
        'Your prices came from adding a bit to cost or from looking next door. Some jobs leave a good margin, others keep you busy for nothing, and you cannot tell which are which.',
      hacemos:
        'We calculate what each service really costs, including travel, rework and the hours nobody writes down. We compare that with the customer’s alternatives and propose options, minimums, extras and discounts with a limit.',
      recibes: [
        'Cost and margin for your main products or services',
        'A proposed price list and the reasoning behind it',
        'A plan for telling existing customers',
      ],
      medimos: 'We compare margin per job, acceptance rate of quotes and lost customers with the period before the change.',
      nota: 'You set the final price. We need reliable cost figures; if there are none, that is the first task.',
    },
  },
  precio: {
    titulo: 'What market research costs',
    parrafos: [
      'An initial review of up to six hours costs £390 and leaves the question defined. The study itself is quoted in writing before we start.',
      'The price depends on how many people are interviewed, how many competitors are compared and whether your sales data is in order. If the decision is small, a cheap test may be enough and we will say so. Prices are before GST, if it applies.',
    ],
  },
  como: {
    titulo: 'How we research a decision',
    pasos: [
      { nombre: 'The question', texto: 'We write the decision in one sentence, with its date and cost.' },
      { nombre: 'What is known', texto: 'We go through your sales and the public data before asking anyone anything.' },
      { nombre: 'What is missing', texto: 'We research only what could change the answer.' },
      { nombre: 'The answer', texto: 'We present it to you in person or by call, separating facts from opinions.' },
    ],
  },
  ejemplo: {
    titulo: 'A café thinking about a second site',
    parrafos: [
      'The owner of a café wants to open near an office building because “there are lots of people there”. The study counts who walks past at each hour, asks what they do for lunch and tests a week of pre-orders.',
      'Suppose the count shows plenty of people from Tuesday to Thursday and few on Monday and Friday. Now the owner has to work out whether three good days pay the rent for five, and whether delivering from the current kitchen would be better.',
    ],
  },
  preguntas: [
    {
      p: 'How do I research a market as small as Jersey?',
      r: 'By talking to fewer people and asking better questions. On an island this size a large survey is difficult to fill and soon reaches people who know you. Detailed conversations with recent buyers, your own sales records, official statistics and a small real test usually say more.',
    },
    {
      p: 'How do I set prices without losing customers?',
      r: 'Start by finding out which customers and jobs leave you a margin, because you may not need to raise everything. Then change the structure before the figure: a minimum charge, two options, a supplement for urgent work. Tell regulars in advance, and work out beforehand how many you could afford to lose.',
    },
    {
      p: 'How is this different from a survey company?',
      r: 'A survey company measures what a large group of people think, often with its own panel. We help an owner make one decision, and combine buyers, competitors, costs and capacity to do it. If your case needs a representative sample, for example to publish a result, we will tell you that a specialist firm is the better choice.',
    },
  ],
  accion: 'I want to check an idea before I invest',
  asunto: 'Market research before a decision',
} satisfies TextoServicio;
