import type { TextoServicio } from '../tipos';

export default {
  menu: 'Private AI',
  respuesta:
    'Private AI is an AI model that runs on your own equipment, or in an environment you have agreed to, so confidential documents don’t go through a public service. Optimyze sets it up for firms in Jersey, Channel Islands, that handle client files, contracts or health records, and we show you what is stored and who can read it.',
  resumen: 'AI on your own equipment or in an agreed environment, with a clear record of what is stored and who can see it.',
  fichas: {
    'ia-privada-y-local': {
      corto: 'Private AI',
      nombre: 'What private AI means in practice',
      problema:
        'Your team would save hours if AI could read contracts, summarise files or find a clause. But those papers belong to your clients. Perhaps you’ve banned the public tools, and you suspect someone uses them anyway.',
      hacemos:
        'We install a language model where you decide and give it access only to the folders it needs. Then we follow a document from the moment someone opens it to the moment the answer appears, and write down every place it passes through: the model, the backups, the logs and any outside connection.',
      recibes: [
        'A model running in the agreed place, with a simple screen to use it',
        'Access by person or role',
        'A data map: what is stored, where, for how long and who can see it',
        'Written rules of use for your team',
      ],
      medimos: 'We test it with real tasks of yours and record how many answers are right, how many need correcting and how long each takes.',
      nota: 'We only call a set-up fully private once we have checked the whole route. If any part goes outside, the data map says so.',
    },
  },
  precio: {
    titulo: 'What a private AI set-up costs',
    parrafos: [
      'Three things decide it: the equipment, the number of people using it at once and how many documents it has to search. A summary tool for two people is a very different project from an assistant for a whole office.',
      'We usually suggest starting with a small trial on one task, with documents that aren’t sensitive. It tells you whether the answers are good enough before you buy a machine. The trial, the installation and later maintenance are quoted separately and in writing. Equipment is bought in your name.',
    ],
  },
  como: {
    titulo: 'Local, hybrid or cloud: how to choose',
    pasos: [
      { nombre: 'Sort the information', texto: 'We separate what can never leave, what can leave with permission and what is already public. Many firms find that only the first group needs a local model.' },
      { nombre: 'Match the task', texto: 'Summarising, sorting, extracting data and searching your own files suit a local model well. Long, complex reasoning may still work better with a larger one in the cloud.' },
      { nombre: 'Choose the place', texto: 'Local keeps everything on your premises and leaves you with a machine to look after. Hybrid sends only the approved part outside. Cloud is simpler to run and depends on the provider’s terms.' },
      { nombre: 'Check the route', texto: 'We disconnect it from the internet, or watch its traffic, and confirm that it does what the data map says.' },
    ],
  },
  ejemplo: {
    titulo: 'A small law office with a room full of files',
    parrafos: [
      'Imagine a small law office that needs to find how a certain clause was worded in earlier contracts. Today someone opens folders one by one.',
      'A local model could search those contracts and show the paragraph, with a link to the original document. It wouldn’t write advice or send anything. The lawyer would read the source and decide. To judge it, the office could prepare twenty questions with known answers and see how many the model gets right before using it on real work.',
    ],
  },
  preguntas: [
    {
      p: 'Can AI run without sending data to the cloud?',
      r: 'Yes. There are language models that can be installed on a computer in your office and work with no internet connection. What needs checking is everything around the model: the app that uses it, automatic updates, backups and usage reports may still connect to the outside. That’s why we test the complete route.',
    },
    {
      p: 'Is a local LLM good enough for a small business?',
      r: 'For well-defined tasks, it can be: summarising, sorting, pulling data out of documents and searching your own files. It will usually fall short of the largest cloud models on complex questions, and it can make things up like any other. The way to find out is to test it with your documents and with questions whose answers you already know.',
    },
    {
      p: 'What equipment does private AI need?',
      r: 'It depends on the size of the model and on how many people use it at the same time. A small model for one person may run on a recent computer with enough memory. Several users, or long documents, call for a machine with a dedicated graphics card. We decide after the trial, so that you don’t buy more than the task needs.',
    },
  ],
  accion: 'I want AI that keeps my files in-house',
  asunto: 'Private AI',
} satisfies TextoServicio;
