import type { TextoServicio } from '../tipos';

export default {
  menu: 'Graphic design and copy',
  respuesta:
    'Optimyze provides graphic design and copywriting for businesses in Jersey, Channel Islands. We write and design brochures, adverts, menus, price lists, presentations and website copy so a customer understands what you offer and what to do next. The words and the layout are prepared together, and you can order a single piece.',
  resumen: 'Brochures, adverts, sales materials and website copy, written and designed together so the message is understood.',
  fichas: {
    'diseno-y-redaccion': {
      corto: 'Design and copy',
      nombre: 'Brochures, adverts and copy that explain what you sell',
      problema:
        'The brochure was started by someone who left, the text covers every service you have ever offered, and the phone number is in the smallest type on the page. People pick it up, turn it over and still do not know what it costs or how to book.',
      hacemos:
        'We ask who will read it, where and with how much time. Someone walking past a window has a couple of seconds; someone comparing three quotes at home has all evening. We write the text for that moment, cut what gets in the way and design around the one thing the reader must do.',
      recibes: [
        'The text, proofread and approved by you before design starts',
        'Print files with the bleed, size and colours your printer asks for',
        'Versions for screen, email and social media when the job needs them',
        'Editable files, if we agree them in the quote',
      ],
      medimos:
        'We give each piece its own way of getting in touch, such as a code, a short web address or a question at the counter. That way you can tell whether the leaflet or the window brought the customer.',
      nota: 'You supply the facts: prices, dates, conditions and any claim the piece makes. We do not write reviews or results that have not happened.',
    },
  },
  precio: {
    titulo: 'What graphic design costs in Jersey',
    parrafos: [
      'Our hourly rate is £65. For most jobs you will want a fixed price, so we quote each piece in writing before we start. What moves the figure is the number of pages, whether the text exists or has to be written, whether photographs are needed and how many formats come out of the same design.',
      'If you do not yet have a logo or defined colours, essential branding (£950) usually comes first, because every later piece takes less time. Prices are before GST, if it applies. Printing is always shown separately.',
    ],
  },
  como: {
    titulo: 'From a blank page to the printer',
    pasos: [
      { nombre: 'Brief', texto: 'You tell us what the piece has to achieve, where it will be read and by when you need it.' },
      { nombre: 'Text', texto: 'We write it, or edit what you have. You check that every price and promise is true.' },
      { nombre: 'Design', texto: 'We lay it out at real size. A menu gets tested in the light of the dining room, a poster from the other side of the street.' },
      { nombre: 'Final check', texto: 'You sign off a proof with names, numbers and dates highlighted. Those are the mistakes that cost a reprint.' },
    ],
  },
  ejemplo: {
    titulo: 'A price list nobody could follow',
    parrafos: [
      'A hair salon in St Helier has a price list with forty lines. Clients ask at the desk what “half head T-section” means, and the person at the till explains it several times a day.',
      'The list is rewritten in the words clients use, grouped by what they want to achieve, with the time each appointment takes and a note on when a consultation is needed. The same text goes on the wall, on the booking page and in the reply to messages. Reception keeps a tally of how many people still ask, before and after.',
    ],
  },
  preguntas: [
    {
      p: 'How much does brochure design cost in Jersey?',
      r: 'It depends mainly on the number of pages and on who writes the text. A folded leaflet with the copy ready is a short job; a twenty-page brochure with new photographs is a project. Send us the approximate size and what you already have, and we will give you a fixed written price, with printing listed separately so you can compare printers.',
    },
    {
      p: 'Can you write the text as well as design it?',
      r: 'Yes, and we prefer it. When text arrives after the design, it gets squeezed into boxes that were drawn for something else. We interview you, write a draft in plain English and you correct it. We can also work with text you have already written, in which case we edit it for length and clarity and show you every change that affects the meaning.',
    },
    {
      p: 'Do you arrange the printing?',
      r: 'We prepare the files and can talk to the printer of your choice about paper, quantities and proofs. The printer invoices you directly unless the quote says otherwise, so you see what printing really costs. Before you order, we suggest a quantity based on how you will hand the pieces out, because prices and opening hours tend to change before the box is empty.',
    },
    {
      p: 'What do you need from us to start a design job?',
      r: 'We need your logo in the best quality you have, the correct prices and contact details, any photographs you are allowed to use and one person who can approve the work. If you have an old version, send that too and tell us what people misunderstood about it.',
    },
  ],
  accion: 'I have a piece I need designed',
  asunto: 'Graphic design and copywriting',
} satisfies TextoServicio;
