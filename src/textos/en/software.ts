import type { TextoServicio } from '../tipos';

export default {
  menu: 'Software',
  respuesta:
    'Optimyze offers software development to small and mid-sized businesses in Jersey, Channel Islands: internal apps, customer portals and connections between the tools you already use. First we check whether something you have can be adapted. We only build new software when the way you work needs it, and you know the scope and price before we start.',
  resumen: 'Business apps, customer portals and connections between your tools. We adapt what you have before building anything new.',
  fichas: {
    'software-a-medida': {
      corto: 'Bespoke software',
      nombre: 'Bespoke software for internal work',
      problema: 'The business runs on a spreadsheet only one person understands. It has grown for years, and now everyone is afraid to touch it.',
      hacemos: 'We turn that spreadsheet, or whatever does its job, into an app shaped to your work. We build it in parts, starting with the one your team will use every day.',
      recibes: ['A working first version, tested with your own data', 'Access by role, and backups', 'A guide for users and technical notes for whoever maintains it'],
      medimos: 'Time spent on the task and errors corrected, before and after.',
    },
    'portales-y-aplicaciones': {
      corto: 'Portals',
      nombre: 'Customer and staff portals',
      problema: 'Customers ring to ask how their order is going. Someone stops work, looks it up and rings back.',
      hacemos: 'We build a private area where customers or staff can send a request, see its status and find their documents. It works on a phone, because that’s where most of them will open it.',
      recibes: ['A secure login for each person', 'Forms that ask only for what you need', 'A status your team updates in one place'],
      medimos: 'Calls and emails asking for an update, and requests that arrive complete.',
    },
    integraciones: {
      corto: 'Integrations',
      nombre: 'Integrations between web, email, CRM and databases',
      problema: 'The website, the diary and the invoicing don’t talk to each other. Your team carries the data from one to the next.',
      hacemos: 'We connect the tools through their own interfaces or with flows in n8n. We decide with you which one holds the correct data when two disagree.',
      recibes: ['A diagram of what goes where', 'The connections, up and running', 'A warning when one fails, so nothing is lost quietly'],
      medimos: 'Records typed twice, and differences between systems.',
      nota: 'Some tools don’t allow connections, or charge extra for them. We check before quoting.',
    },
    infraestructura: {
      corto: 'Infrastructure',
      nombre: 'Infrastructure: local, cloud or hybrid',
      problema: 'You pay for a server, two cloud services and a backup nobody has ever tried to restore.',
      hacemos: 'We look at what you run, how sensitive it is and what happens if it stops. Then we propose where each part should live: your premises, the cloud, a private server or a mix.',
      recibes: ['A comparison of options with their running costs', 'The agreed set-up, documented', 'A backup we have restored in front of you'],
      medimos: 'Hours of downtime, monthly cost and time to recover a file.',
    },
  },
  precio: {
    titulo: 'What bespoke software costs in Jersey',
    parrafos: [
      'It depends on how many different people will use it, how many tools it has to connect to, how much old data must be moved and how serious a failure would be. Those four things change the price far more than the number of screens.',
      'We quote each project in writing, in stages, so you can stop after any of them with something that works. Small changes to an existing tool are charged at £65 an hour, before GST where it applies. Hosting and third-party licences are listed separately.',
    ],
  },
  como: {
    titulo: 'How we build it with your team',
    pasos: [
      { nombre: 'Try what exists', texto: 'If a tool on the market or one of your own does the job with some adjustment, we’ll tell you.' },
      { nombre: 'Agree the first version', texto: 'We write down what it will do, what it won’t and how we’ll know it’s ready.' },
      { nombre: 'Show it early', texto: 'The people who will use it try each part while changing it is still cheap.' },
      { nombre: 'Switch over with care', texto: 'The old way stays available until the new one has handled real work, including the odd cases.' },
    ],
  },
  ejemplo: {
    titulo: 'A school with classes, waiting lists and one overloaded phone',
    parrafos: [
      'Imagine a dance school that manages classes with a paper list and a group chat. Parents ask if there’s space, and the answer depends on who picks up.',
      'A first version could do three things: show the places left in each class, take the booking and offer a cancelled place to the next family on the waiting list. Payments and reports could wait. The school would use it for one term before deciding whether the next part is worth building.',
    ],
  },
  preguntas: [
    {
      p: 'Should I adapt an existing tool or build my own?',
      r: 'Adapt one if it covers the essentials and your team can live with its way of doing things. It costs less and somebody else maintains it. Build your own when the task is what sets you apart, when you’re paying for several tools to do one job or when none of them fits without constant workarounds. We check the first option before proposing the second.',
    },
    {
      p: 'Who owns the software and the data?',
      r: 'Your data is always yours, and you can ask for a copy in a format that opens elsewhere. For software we build for you, the proposal says in writing who owns the code, which third-party parts it uses and what you receive if you change supplier. Read that section before you sign, with us or with anyone else.',
    },
    {
      p: 'Can you connect the systems we already have?',
      r: 'In many cases, yes. It depends on whether each system offers a way to exchange data and whether your plan includes it. Tell us the name of each tool and what you want to pass between them, and we’ll check the documentation. If a direct connection isn’t possible, there may be a scheduled export that does the job.',
    },
  ],
  accion: 'I want to talk about a tool for my business',
  asunto: 'Business software',
} satisfies TextoServicio;
