import type { TextoServicio } from '../tipos';

export default {
  menu: 'SEO',
  respuesta:
    'SEO in Jersey, Channel Islands, helps people who already need what you sell to find your business on Google. Optimyze fixes the technical faults on your website, writes pages that answer real searches and completes your Google Business Profile. It costs £295 a month and is measured by the enquiries it brings.',
  resumen: 'Technical fixes, useful pages and a complete Google profile, so people on the island find you when they search.',
  fichas: {
    'seo-y-presencia-local': {
      corto: 'SEO',
      nombre: 'Technical SEO, useful content and local presence',
      problema:
        'You search for your service and see directories, businesses from the UK and even companies in New Jersey. Your website exists, but it has a single page called “Services” that names eight things and explains none.',
      hacemos:
        'First we make sure Google can read and index the site: broken pages, duplicates, titles, speed on a phone. Then we give each service its own page, with the words your customers use, the area you cover, the price if you publish it and the questions they ask. In parallel we look after your local SEO: category, services, hours, photographs and replies on your Google Business Profile, and the same name and address everywhere.',
      recibes: [
        'A list of faults in order of importance, fixed or with instructions for whoever runs your website',
        'New or improved pages, approved by you',
        'A complete Google Business Profile, in your name',
        'A monthly report in plain words: what was done, what changed and what comes next',
      ],
      medimos:
        'In Google Search Console we look at which searches show your pages and which bring visits, separating people who typed your name from those who did not know you. We compare full 28-day periods and leave out the last few days, which are still incomplete. On your side, we count calls, forms and bookings.',
      nota: 'The website, the Google profile and Search Console stay in your name. We do not buy links or publish pages in bulk.',
    },
  },
  precio: {
    titulo: 'What SEO costs in Jersey',
    parrafos: [
      'Monthly SEO costs £295, before GST if it applies. The quote says which tasks are included and in what order. If your website needs to be rebuilt first, that is priced separately; we would rather tell you than charge you every month to patch it.',
      'If you only want to know where you stand, an initial review of up to six hours costs £390. You keep the list of findings and can give it to anyone.',
    ],
  },
  como: {
    titulo: 'The order we work in',
    pasos: [
      { nombre: 'Baseline', texto: 'We save the searches, visits and enquiries you have today. Without that, any later graph can be made to look good.' },
      { nombre: 'Obstacles', texto: 'We correct whatever stops Google from reading your pages or a customer from calling you.' },
      { nombre: 'Pages', texto: 'We work on the services with most value for you, starting with those that already appear and get few clicks.' },
      { nombre: 'Review', texto: 'We keep what brings enquiries, merge pages that compete with each other and drop what does not help.' },
    ],
  },
  ejemplo: {
    titulo: 'An electrician hidden behind one page',
    parrafos: [
      'An electrician installs car chargers, rewires old houses and issues certificates for landlords. The website sums it up as “all electrical work”, and nobody searches for that.',
      'Each job gets its own page with what it includes, how long it takes, what the customer has to prepare and which parishes are covered. In Search Console the electrician can see which searches show each page. If the landlords’ page appears and nobody clicks, the title is the first thing to look at.',
    ],
  },
  preguntas: [
    {
      p: 'How much does SEO cost in Jersey?',
      r: 'Monthly SEO from Optimyze costs £295, before GST if it applies. When you compare it with other quotes, ask what gets done each month, who writes the pages, whether you keep the accounts and how enquiries are counted. A cheap fee that only pays for an automatic report is expensive. If you compete across the UK as well as on the island, more work is needed and we quote it separately.',
    },
    {
      p: 'How long does SEO take to work?',
      r: 'Think in months. A technical fix or a completed Google profile can be noticed sooner, while a new page needs time to be indexed and compared with others. It depends on how old your site is, who you compete with and how many people search. In Jersey some services have few searches a month, so it takes longer to tell a real improvement from chance.',
    },
    {
      p: 'Why does Google show New Jersey results instead of my business?',
      r: 'Because “Jersey” is also what people call New Jersey, and even a type of shirt, so the word alone is ambiguous. The remedy is to give context: “Jersey, Channel Islands” in the text, a full address with its JE postcode, the parishes you serve, prices in pounds and a consistent Google Business Profile. Mentions on island websites help too. It reduces the confusion, although it cannot be removed completely.',
    },
    {
      p: 'Can you guarantee first position?',
      r: 'No, and nobody outside Google can. Results change with the place, the device and the words used, and Google decides the order. We can commit to the work: faults corrected, pages published, a complete profile and a report with real data. If a company guarantees first place, ask for which search. It is often the name of your own business, or a phrase nobody types.',
    },
  ],
  accion: 'I want people to find us on Google',
  asunto: 'SEO for my business in Jersey',
} satisfies TextoServicio;
