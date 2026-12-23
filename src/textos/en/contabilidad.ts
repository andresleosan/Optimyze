import type { TextoServicio } from '../tipos';

export default {
  menu: 'Accountancy',
  respuesta:
    'We arrange bookkeeping and accountancy for small businesses in Jersey, Channel Islands. A professional authorised to do this work here keeps the books, prepares the accounts and signs off their own work, under a direct agreement with you. Optimyze organises the paperwork, the deadlines and the questions, so that the information reaches them complete and on time.',
  resumen: 'Books, reconciliations, credit control and year-end work by an authorised professional, with the paperwork organised by us.',
  fichas: {
    'llevanza-de-libros': {
      corto: 'Bookkeeping',
      nombre: 'Bookkeeping',
      problema: 'The receipts are in the van, the glovebox and a drawer. Once a quarter somebody loses a weekend to them.',
      hacemos: 'We set up one way of sending in every receipt and invoice. The assigned professional classifies and records each transaction with its document attached.',
      recibes: ['Books kept up to date at the agreed interval', 'Each entry linked to its receipt', 'A short list of what’s missing'],
      medimos: 'Transactions without a document at the end of each period.',
    },
    conciliaciones: {
      corto: 'Reconciliations',
      nombre: 'Bank reconciliations',
      problema: 'The books say one thing and the bank says another. The difference is small, so it gets left for next month.',
      hacemos: 'The professional matches the records with your bank and card statements. We chase the explanation for whatever doesn’t match.',
      recibes: ['A reconciled balance for each account', 'The open differences, with who has to answer'],
      medimos: 'Number and age of unexplained differences.',
    },
    'cobros-y-pagos': {
      corto: 'Credit control',
      nombre: 'Getting paid and paying on time',
      problema: 'The work was finished six weeks ago. You haven’t been paid, and asking feels awkward.',
      hacemos: 'We put every due date in one list, prepare the reminders in your tone and agree when you should ring the customer yourself. Supplier payments wait for approval.',
      recibes: ['A weekly list of what’s owed to you and what you owe', 'Reminders ready to send', 'A clear rule on who approves payments'],
      medimos: 'Overdue money and average days to get paid.',
      nota: 'Nothing gets paid automatically. You, or the person you name, authorise every payment.',
    },
    'cierres-y-estados-financieros': {
      corto: 'Year end',
      nombre: 'Period close and financial statements',
      problema: 'Year end arrives and your accountant asks for thirty documents you haven’t seen since February.',
      hacemos: 'We collect the documents as the year goes on. The professional closes each period and prepares the statements covered by their agreement with you.',
      recibes: ['A calendar with what’s needed and when', 'The statements agreed with the professional', 'A conversation about what they say'],
      medimos: 'Documents pending on the closing date, and late corrections.',
    },
    'apoyo-fiscal': {
      corto: 'Tax support',
      nombre: 'Tax support with a specialist',
      problema: 'You have a tax question and three answers from three friends.',
      hacemos: 'We gather the facts and documents and put the question to a tax specialist. They advise you directly.',
      recibes: ['The question and its documents, in order', 'The specialist’s answer in writing, if that’s what you’ve engaged them for'],
      medimos: 'Questions settled before the deadline they affect.',
      nota: 'Optimyze doesn’t give tax advice.',
    },
  },
  precio: {
    titulo: 'What bookkeeping costs in Jersey',
    parrafos: [
      'The professional sets the price in writing after seeing your case. It depends on the number of transactions each month, the bank accounts, whether you’re registered for GST, how up to date the books are and which statements you need. If months of work need catching up, that’s quoted separately from the regular service.',
    ],
  },
  como: {
    titulo: 'Who does what',
    pasos: [
      { nombre: 'You', texto: 'Send the documents, answer questions, approve payments and take the decisions.' },
      { nombre: 'Optimyze', texto: 'Organises the documents and dates, and makes sure no question gets lost between you and the professional.' },
      { nombre: 'The professional', texto: 'Keeps the books, prepares the accounts and signs off that work. You know who they are and have an agreement with them before they start.' },
    ],
  },
  ejemplo: {
    titulo: 'A decorator with a drawer full of receipts',
    parrafos: [
      'Imagine a decorator with two employees. She photographs each receipt when she buys the paint. The system reads the amount, and the bookkeeper checks it and records it against the right job.',
      'If a photo is blurred, she’s asked that same week, while she still remembers. At the end of the month there are few questions left, and her year-end documents are already in place.',
    ],
  },
  preguntas: [
    {
      p: 'How much does a bookkeeper cost in Jersey?',
      r: 'It depends mainly on how many transactions you have and how tidy they are. Ask for a written price that says what is included each month, what is charged as extra and who prepares the year-end accounts. To get a precise quote, have ready the number of invoices, bank accounts and employees, and the date your books were last up to date.',
    },
    {
      p: 'What is the difference between a bookkeeper and an accountant?',
      r: 'A bookkeeper records what happens from day to day: sales, purchases, receipts and payments. An accountant works from those records to prepare the accounts, explain the results and, if qualified for it, handle tax matters. In a small business one firm may do both. Before you hire, ask which of the two jobs is in the quote.',
    },
    {
      p: 'Who is responsible for my accounts?',
      r: 'The professional answers for their own work, under the agreement you sign with them. You’re still responsible for your business and for giving them complete information. Before work starts you’ll know who they are, which part they handle and what they need from you each month. If a question calls for a professional decision, they answer it.',
    },
    {
      p: 'Can I keep my current accountant?',
      r: 'Yes. If you’re happy with them, we organise what comes before: receipts, invoices, due dates and pending questions. We agree with your accountant how they want to receive everything, so they don’t have to change the way they work. You only need another professional if there’s a part nobody covers today.',
    },
  ],
  accion: 'I want my books in order',
  asunto: 'Bookkeeping and accountancy',
} satisfies TextoServicio;
