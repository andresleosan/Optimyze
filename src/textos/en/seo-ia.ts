import type { TextoServicio } from '../tipos';

export default {
  menu: 'AI search',
  respuesta:
    'AI search optimisation in Jersey, Channel Islands, is the work of making sure assistants such as ChatGPT, Gemini and Google’s AI answers can find correct facts about your business and describe it well. Optimyze puts your own website in order and checks what other sites say about you. Nobody can guarantee a recommendation.',
  resumen: 'Clear facts and real mentions, so AI assistants describe your business correctly when someone asks.',
  fichas: {
    'seo-para-ia': {
      corto: 'AI search',
      nombre: 'What AI search optimisation is and what we fix',
      problema:
        'Someone asks an assistant who does your kind of work on the island. It names three competitors, or it names you with old opening hours and a service you dropped. You never find out, because that person does not visit your website.',
      hacemos:
        'We write down the questions a customer would ask and see what the assistants answer and which sources they cite. On your site, we state plainly who you are, what you do, where, for whom and at what price, and we remove contradictions. Beyond it, we correct old listings and look for places where you should appear: local directories, associations, suppliers. This is also called generative engine optimisation, or GEO.',
      recibes: [
        'A record of what is said about you today, with its sources',
        'The key pages of your website corrected',
        'A list of outside listings to fix or request',
        'A second reading with the same questions, to compare',
      ],
      medimos:
        'We ask each question several times on different days, because the answer changes from one to the next. We note how often you appear, whether it is true and which pages are cited. A single screenshot proves nothing.',
      nota: 'We do not invent mentions, reviews or comments in forums. Besides being misleading, Google warns that artificial mentions help less than they seem to.',
    },
  },
  precio: {
    titulo: 'What it costs',
    parrafos: [
      'It is quoted in writing before we start. The price depends on how many questions are tracked, how many pages need correcting and how many old listings there are. Much of the work is the same as good SEO, so if you already pay for SEO, with us or anyone else, we first separate what is covered so you do not pay for it twice.',
      'If your website barely explains your services, start there. It will help your visitors as well as the assistants.',
    ],
  },
  como: {
    titulo: 'How assistants choose who to mention, and what we do about it',
    pasos: [
      { nombre: 'They look for sources', texto: 'Many answers rely on web searches. If your page cannot be read or indexed, you are left out, so we check that first.' },
      { nombre: 'They compare', texto: 'They come across your website, directories and reviews. When the details differ, they may repeat the wrong one. We make them match.' },
      { nombre: 'They summarise', texto: 'A clear sentence is easier to quote than a slogan. We write the answer first and the detail afterwards.' },
      { nombre: 'They move on', texto: 'Models and sources keep changing. We repeat the questions and correct what has moved.' },
    ],
  },
  ejemplo: {
    titulo: 'A physiotherapist the assistant believed was closed',
    parrafos: [
      'A physiotherapy clinic moved a year ago. Its website has the new address, but two directories keep the previous one. When somebody asks for a physiotherapist who treats running injuries in Jersey, the assistant gives the old address, or leaves the clinic out.',
      'The listings are corrected, the website gets a page about running injuries signed by the person who treats them, and the move is explained with its date. The same questions are asked again over several weeks to see whether the address is right.',
    ],
  },
  preguntas: [
    {
      p: 'How do I get my business recommended by ChatGPT?',
      r: 'Make it easy to check that you are a good answer. Explain on your website what you do, where and for whom, with facts that can be verified. Keep the same details in Google and in directories. Earn reviews and mentions from real customers and organisations. Then ask it your customers’ questions, several times, and look at the sources it cites. Those pages show you where you are missing.',
    },
    {
      p: 'Is AI search optimisation different from SEO?',
      r: 'It shares the foundations and changes the result you look at. SEO works to get a page shown and clicked. Here we also care about how your business is described when nobody clicks, and about what third parties say. Google states that its AI features rest on its usual search systems, so there is no point in neglecting SEO to chase the assistants.',
    },
    {
      p: 'Do I need an llms.txt file?',
      r: 'No, not to appear in Google: its documentation says Search does not use that file. In a study published in June 2026, Ahrefs found that 97% of the llms.txt files it analysed received no requests at all during May. Having one does no harm, but that time is better spent correcting a wrong address or explaining a service.',
    },
    {
      p: 'Can anyone guarantee that an AI will recommend me?',
      r: 'No. Each company decides how its assistant works, answers vary with the wording and there is no position to buy inside them. What can be promised is the work and an honest measurement. Search Console now shows how often your pages appear in Google’s AI features, by page, country and device. It counts appearances in Google; it says nothing about ChatGPT or about sales.',
    },
  ],
  accion: 'I want to know what AI says about us',
  asunto: 'AI search optimisation',
} satisfies TextoServicio;
