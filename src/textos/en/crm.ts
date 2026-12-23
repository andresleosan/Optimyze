import type { TextoServicio } from '../tipos';

export default {
  menu: 'CRM and bookings',
  respuesta:
    'Optimyze sets up CRM systems in Jersey, Channel Islands, so your business records every enquiry once, gives it an owner and follows it until it is won or lost. We choose or tidy up the tool, connect your email, website or bookings where possible, and train your team. It suits you if messages arrive everywhere and some go unanswered.',
  resumen: 'Every enquiry recorded, with an owner and a next step, from the first message to the booking.',
  fichas: {
    'implantacion-de-crm': {
      corto: 'CRM',
      nombre: 'CRM setup and training',
      problema:
        'One customer wrote on WhatsApp, another by email and the third is on a note beside the till. When the person who spoke to them is off, nobody knows what was promised.',
      hacemos:
        'We draw the steps of your sale as they happen and set up the CRM to follow them: stages, owners, history and next contact. We bring in the contacts worth keeping.',
      recibes: [
        'A CRM with your stages and your contacts',
        'A practical session with your team and a short guide',
      ],
      medimos: 'We count the open enquiries with no owner or next date. There should be fewer each week.',
      nota: 'The licence is taken out in your name. You decide who sees each piece of information.',
    },
    'conversion-y-ventas': {
      corto: 'Sales',
      nombre: 'From visit to quote to sale',
      problema: 'You send quotes and wait. Some customers only had a question about the date, and they bought from whoever rang them.',
      hacemos:
        'We mark where recent enquiries stopped and work on the biggest leak: a confusing form, a slow quote, a follow-up that nobody does.',
      recibes: [
        'A map of losses between stages',
        'A clearer quote template and follow-up reminders',
      ],
      medimos: 'We compare time to first contact, quotes answered and sales with the period before.',
    },
    'atencion-al-cliente': {
      corto: 'Customer care',
      nombre: 'Customer service: who replies and when',
      problema: 'The same questions interrupt your best person all day, while a serious complaint waits its turn among them.',
      hacemos:
        'We prepare answers to the usual questions and decide what has to reach a person straight away.',
      recibes: [
        'A rota for replying, holidays included',
        'Answers approved by you, and a rule for difficult cases',
      ],
      medimos: 'We look at messages without a reply and waiting time.',
      nota: 'If an assistant answers, it says so and offers a way to reach a person.',
    },
    reservas: {
      corto: 'Bookings',
      nombre: 'Bookings, capacity and reminders',
      problema: 'The diary shows a gap, but the room is taken or the right person is not in.',
      hacemos:
        'We organise services, durations, staff and breaks. If you already have an online booking system, we try to make better use of it before changing it.',
      recibes: ['A diary that reflects what you can really do', 'Confirmations, reminders and a clear cancellation policy'],
      medimos: 'We compare no-shows, empty slots and double bookings.',
      nota: 'Connecting to your current system is confirmed after checking what it allows.',
    },
  },
  precio: {
    titulo: 'What CRM setup costs',
    parrafos: [
      'It is quoted in writing before we start. It depends on how many people will use it, how many enquiry channels need connecting and the state of your contacts. The monthly licence is separate and you pay the provider.',
      'If you already have a CRM and only one thing is wrong, it may fit in a single improvement, at £650. Prices are before GST, if it applies.',
    ],
  },
  como: {
    titulo: 'How we set it up without stopping the business',
    pasos: [
      { nombre: 'Follow', texto: 'We take several recent enquiries and see where each one is now.' },
      { nombre: 'Trim', texto: 'We remove fields and stages. If recording a call is tedious, nobody will do it.' },
      { nombre: 'Try', texto: 'One or two people use it before the rest join.' },
      { nombre: 'Adjust', texto: 'We review what has been left blank and correct the tool.' },
    ],
  },
  ejemplo: {
    titulo: 'A removals company with three inboxes',
    parrafos: [
      'Enquiries come in by form, phone and Facebook. Two people quote for the same move while another gets no answer.',
      'Now each request goes on one list with its moving date and an owner. If a quote goes unanswered, a reminder appears to call.',
    ],
  },
  preguntas: [
    {
      p: 'Which CRM is best for a small business?',
      r: 'The one your team will open every day. Before comparing brands, write down how many people will use it, where enquiries arrive and what you need to know on a Monday morning. Then try two with real cases. Check the price once you add users, and whether you can take your data with you if you leave.',
    },
    {
      p: 'How do I stop losing leads?',
      r: 'Put them all in one place, with a name beside each and a date for the next step. You can start today with a shared spreadsheet. Then look at the list every day at the same time and call whoever has no date. When it becomes a nuisance, you will know what to ask of a CRM.',
    },
    {
      p: 'How long does it take to set up a CRM?',
      r: 'It depends more on your contacts and your team’s time than on the tool. A small team with a clean list moves quickly. If there are duplicates or several systems, that has to be settled first. We give you dates in the quote, once we have seen your data.',
    },
    {
      p: 'Can you connect my booking system?',
      r: 'Often yes, but we check before promising it. Some systems have an official connection, others only let you export a file and some allow neither. If the connection is not reliable or costs more than it saves, we will suggest a simpler routine.',
    },
  ],
  accion: 'I want to stop losing enquiries',
  asunto: 'CRM and follow-up for my business',
} satisfies TextoServicio;
