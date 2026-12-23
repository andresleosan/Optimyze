import type { TextoServicio } from '../tipos';

export default {
  menu: 'Marketing',
  respuesta:
    'Optimyze runs digital marketing in Jersey, Channel Islands, for small and mid-sized businesses that want more of the right customers and need to look after them when they arrive. We define the goal, audience, message and channel, and first check who will answer, quote and deliver, so the campaign brings work you can do well.',
  resumen: 'Campaigns, email and customer loyalty, with someone ready to answer when the enquiries come in.',
  fichas: {
    'marketing-y-campanas': {
      corto: 'Campaigns',
      nombre: 'Campaigns: goal, audience, message and channel',
      problema:
        'Marketing works. That is exactly why it can hurt: a good campaign fills the phone, the inbox and the diary on the same day. If nobody replies or there are no hours left, you have paid to disappoint people who wanted to buy.',
      hacemos:
        'First we follow a real enquiry from message to payment and work out how many more you can take each week. If something breaks, we fix it or make the campaign smaller. Then we choose one goal, one audience and one offer, and publish where those people already look.',
      recibes: [
        'A one-page campaign plan with budget and dates',
        'The adverts, copy and landing page it needs',
        'A named person and a prepared reply for each channel enquiries come through',
        'A review with what to repeat, change or stop',
      ],
      medimos:
        'We count suitable enquiries, quotes, sales and margin against what was spent. Views help us correct an advert, but do not pay wages.',
      nota: 'You approve the message and the spending limit. If you cannot take on more work today, we will advise you to wait.',
    },
    'correo-y-comunicacion': {
      corto: 'Email',
      nombre: 'Email marketing and follow-up',
      problema:
        'Someone asks for a price, gets it and hears nothing more. Or they get the same offer every week until they unsubscribe.',
      hacemos:
        'We write messages tied to a moment: a welcome, an appointment reminder, a question a few days after the quote. Each has a reason to arrive and stops when the person replies.',
      recibes: [
        'The sequences written and set up in your email tool',
        'A clean list, with permission and origin recorded',
      ],
      medimos: 'We look at replies, bookings and quotes recovered, and at unsubscribes, which show when you are overdoing it.',
      nota: 'We do not buy lists.',
    },
    'fidelizacion-y-reputacion': {
      corto: 'Loyalty and reviews',
      nombre: 'Loyalty, reviews and repeat customers',
      problema:
        'You chase new customers while the happy ones forget to come back, and their good opinion never reaches Google.',
      hacemos:
        'We choose when to ask how it went and invite every customer to leave a review. If a loyalty scheme makes sense, we work out what each reward costs before announcing it.',
      recibes: [
        'A way to ask for reviews, and a guide to answering them',
        'A loyalty scheme your margin can afford',
      ],
      medimos: 'We compare how many customers return and what is left after paying for the reward.',
      nota: 'Rewards are for buying again, never for leaving a review. We do not write, buy or filter opinions.',
    },
  },
  precio: {
    titulo: 'What marketing costs in Jersey',
    parrafos: [
      'You can buy a single service. SEO costs £295 a month; social media content and publishing, £495; advert management, £295, with the advertising spend paid separately. One-off campaigns, email and loyalty schemes are quoted in writing, according to the pieces needed.',
      'The Guiding Light package joins website, content, SEO and measurement: £2,940 to set up and £895 a month, for a minimum of six months. Prices are before GST, if it applies.',
    ],
  },
  como: {
    titulo: 'What we check before we spend a pound of yours',
    pasos: [
      { nombre: 'Capacity', texto: 'How many more customers fit in the week, and in which service.' },
      { nombre: 'Response', texto: 'Who answers, and what happens when that person is off.' },
      { nombre: 'Margin', texto: 'What each sale earns, so we do not advertise a loss.' },
      { nombre: 'Campaign', texto: 'We start at a size you can handle and increase it if the results allow.' },
    ],
  },
  ejemplo: {
    titulo: 'The salon that was full on Saturday and empty on Tuesday',
    parrafos: [
      'A hair salon in St Helier wants to advertise because it has quiet days. But people ask for Saturday, which is full, and the phone rings while everybody has their hands in dye. A general advert would mean more missed calls.',
      'First, online booking opens with the free slots in view and one person returns missed calls at set times. Then the campaign goes out, only for colour appointments from Tuesday to Thursday. The owner counts filled slots.',
    ],
  },
  preguntas: [
    {
      p: 'Do I need marketing or something else?',
      r: 'You need marketing if you can take on more work and few people know about you. If enquiries go unanswered, you need follow-up. If you sell plenty and see no profit, look at prices and operations. Write down what happened to your last ten enquiries. Where most of them stopped is where to begin.',
    },
    {
      p: 'Is a photo, a design or a CRM marketing?',
      r: 'They are parts of the same sale, and each does a different job. A photograph shows what you offer. Design makes it easy to understand. A campaign takes it to a group of people. Someone on your team answers. The CRM keeps what was said and what comes next. Operations delivers what was promised. If you buy one and expect the work of all six, you will be disappointed.',
    },
    {
      p: 'How much should a small business in Jersey spend on marketing?',
      r: 'Work it out from the margin a new customer brings, not from a percentage you read somewhere. Decide how much of that margin you would give up to win one, multiply by the customers you can serve, and you have a ceiling. If you do not know your margin per sale, find that out first.',
    },
    {
      p: 'How can I get more Google reviews?',
      r: 'Ask every customer soon after the job is done, with a direct link and one short sentence. Do not offer discounts in exchange or ask only the happy ones: it misleads readers and breaks Google’s rules. Reply to all of them, the bad ones too, calmly and with a way to put things right.',
    },
    {
      p: 'How do you know if a campaign worked?',
      r: 'We compare it with a goal set in advance and with the period before. We note where each enquiry came from, whether it was suitable and whether it became a sale. With few enquiries a month, one good week proves very little, so we also ask customers how they found you.',
    },
  ],
  accion: 'I want customers I can look after properly',
  asunto: 'Marketing for my business',
} satisfies TextoServicio;
