import type { TextoServicio } from '../tipos';

export default {
  menu: 'Web design',
  respuesta:
    'Optimyze web design in Jersey, Channel Islands, is for small and mid-sized businesses that want more useful enquiries from their site. We plan the pages around what your customers ask before buying, write the text, build the site and measure how many people get in touch. A website of up to eight pages costs £2,600, with copywriting and measurement included.',
  resumen: 'Websites and landing pages that explain what you sell, answer the usual doubts and make it easy to get in touch.',
  fichas: {
    'web-orientada-a-ventas': {
      corto: 'Sales website',
      nombre: 'Sales websites',
      problema:
        'Someone hears about you, looks you up and finds a page that says you’re passionate about quality. They still don’t know what you do, whether you cover their parish or roughly what it costs. They ring somebody else.',
      hacemos:
        'We ask what customers want to know before they say yes, and give each answer a place. Every service gets its own page, with real photos, the area you cover and a clear next step.',
      recibes: [
        'Up to eight pages, planned, written and built',
        'Text you have read, corrected and approved',
        'A site that works on a phone and can be read by search engines',
        'Measurement of the enquiries that come from each page',
      ],
      medimos: 'Enquiries received, which page they came from and how many were the kind of work you want.',
      nota: 'You confirm prices, services and any claim about your work. We don’t publish reviews or figures you can’t back up.',
    },
    'landing-page': {
      corto: 'Landing page',
      nombre: 'Landing pages for one offer',
      problema:
        'You pay for an advert about one service and send people to your homepage. They have to go looking for what the advert promised, and many won’t.',
      hacemos:
        'We build a single page for that offer. It repeats what the advert said, explains what’s included, answers the main objections and asks for one thing: a call, an email or a booking.',
      recibes: ['One page with its own text and address', 'One action, visible without scrolling back up', 'A count of visits and enquiries'],
      medimos: 'How many of the people who arrive get in touch.',
    },
  },
  precio: {
    titulo: 'What a website costs in Jersey',
    parrafos: [
      'With us, a website of up to eight pages in one language costs £2,600, including the text and enquiry measurement. A second language adds £590. A one-page landing page can be done as a single improvement, for £650.',
      'Online shops, booking systems and photography are quoted separately. So are the domain, hosting and any third-party licence. If you also want content and search work every month, the Guiding Light package (marketing and sales) includes the website: £2,940 to set up and £895 a month, for a minimum of six months. Prices are before GST, where it applies.',
    ],
  },
  como: {
    titulo: 'How we plan, write and build it',
    pasos: [
      { nombre: 'Listen', texto: 'We read the questions your customers already send you. They usually give us half the text.' },
      { nombre: 'Write first', texto: 'You approve the words before the design, so nobody fills boxes with whatever fits.' },
      { nombre: 'Build and check', texto: 'We test on phones and with slow connections, and we try the contact route ourselves.' },
      { nombre: 'Measure after launch', texto: 'With real visits, we look at which pages bring enquiries and which people leave.' },
    ],
  },
  ejemplo: {
    titulo: 'A gardener who only wants maintenance work',
    parrafos: [
      'Imagine a gardener in St Brelade whose website says “all types of gardening”. The enquiries are for one-off clearances, and what the business needs is regular maintenance.',
      'We would put maintenance first: how often, what each visit includes, which parishes are covered and what affects the price. Clearances would move to a second page. After launch, we would count how many enquiries ask for regular visits, since that is the number that matters to this business.',
    ],
  },
  preguntas: [
    {
      p: 'How much does a website cost in Jersey?',
      r: 'Optimyze charges £2,600 for up to eight pages, with text and measurement. Elsewhere it depends on what’s included, so ask each supplier the same things: who writes the text, how many rounds of changes there are, who owns the domain, what you pay each year and what happens if you leave. Two quotes can look alike and cover very different work.',
    },
    {
      p: 'Do I need a full website or a landing page?',
      r: 'Choose a landing page if you have one offer and a way of bringing people to it, such as an advert or a mailing. Choose a full website if you sell several services, if people look you up by name or if you want to be found on Google for different searches. You can start with one and add the rest.',
    },
    {
      p: 'Can you improve my current website?',
      r: 'Yes, if the base is sound. We check how it’s built, whether you can edit it and which pages already bring visits, because those need care. Sometimes better text, clearer contact details and a few technical fixes are enough. If repairing it would cost more than starting again, we’ll show you why and you can decide.',
    },
    {
      p: 'How long does a website take?',
      r: 'It depends mostly on the content: how soon we can talk to you, who approves the text and whether there are photos. The building part is easier to predict. We agree a calendar in writing with your review dates in it, so you know what we need from you and when. If you have a fixed opening day, tell us at the start.',
    },
  ],
  accion: 'I want a website that brings enquiries',
  asunto: 'New website',
} satisfies TextoServicio;
