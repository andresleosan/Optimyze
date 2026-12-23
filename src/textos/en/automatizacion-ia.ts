import type { TextoServicio } from '../tipos';

export default {
  menu: 'Automation and AI',
  respuesta:
    'AI automation takes over tasks your team repeats every day: reminders, follow-up, draft documents and reading invoices. We set it up for small businesses in Jersey, Channel Islands, using your current tools where they allow it. Before we switch anything on, we agree what the system can do alone and which steps a person has to approve.',
  resumen: 'Reminders, documents, invoices and follow-up that move by themselves, with a person checking the steps that matter.',
  fichas: {
    automatizacion: {
      corto: 'Automation',
      nombre: 'What you can automate first',
      problema: 'A quote went out ten days ago. Nobody chased it, because the person who chases quotes was busy sending new ones.',
      hacemos: 'We look for tasks that repeat, follow a rule and don’t need judgement: assigning a job, sending a reminder, filling in a document. Then we set the rule and decide what happens when a case doesn’t fit it.',
      recibes: ['The automation, tested with your own cases', 'A list of exceptions and who receives each one', 'A way to pause it without calling us'],
      medimos: 'Hours the task used to take, and tasks that are left undone.',
    },
    'agentes-y-asistentes-de-ia': {
      corto: 'AI assistants',
      nombre: 'AI assistants that draft, sort and search',
      problema: 'Half the morning goes on reading emails, working out what each one wants and writing replies that look a lot like yesterday’s.',
      hacemos: 'We set up an assistant that sorts messages, finds the answer in your own documents and prepares a draft. A person reads it before it goes to a customer.',
      recibes: ['An assistant limited to the sources you approve', 'Rules for what it must never answer alone', 'A review of its mistakes during the first weeks of use'],
      medimos: 'Drafts sent without changes, drafts corrected and time per reply.',
      nota: 'AI can sound sure and be wrong. Prices, complaints and anything legal or medical stay with a person.',
    },
    'captura-de-facturas': {
      corto: 'Invoice capture',
      nombre: 'Invoice capture with human review',
      problema: 'Supplier invoices arrive on paper, by email and as photos from the van. Someone types them in at the end of the month, tired.',
      hacemos: 'The system keeps the original, reads the date, number, items and amounts (OCR), and checks that the total adds up. Anything unclear is marked for a person to look at.',
      recibes: ['A record of each invoice, linked to its image', 'A queue of doubtful fields', 'An export for whoever keeps your books'],
      medimos: 'Time per invoice and fields corrected by hand.',
      nota: 'It doesn’t approve payments or decide the accounting treatment. That belongs to your accountant.',
    },
  },
  precio: {
    titulo: 'What automation costs in Jersey',
    parrafos: [
      'A well-defined automation between tools that already allow it can be done as a single improvement, for £650. The price rises with the number of tools, the exceptions and the state of your data.',
      'There may also be a monthly cost for the AI service or the automation tool. The quote includes an estimate. Prices are before GST, where it applies.',
    ],
  },
  como: {
    titulo: 'What stays with a person',
    pasos: [
      { nombre: 'Count the task', texto: 'How often it happens, how long it takes and what a mistake costs. If it only takes ten minutes a month, leave it alone.' },
      { nombre: 'Draw the line', texto: 'We agree which steps run alone and which wait for approval. You sign off that list.' },
      { nombre: 'Run both side by side', texto: 'For a while, the system prepares and your team checks everything. Only then do we loosen the controls.' },
      { nombre: 'Keep an eye on it', texto: 'Someone in your team receives the warnings and knows how to stop it.' },
    ],
  },
  ejemplo: {
    titulo: 'A plumbing firm and its forgotten quotes',
    parrafos: [
      'Suppose a plumbing firm sends quotes by email and relies on memory to follow them up. An automation could write a polite reminder a few days later and leave it ready to send.',
      'If the customer replies, the reminder stops and the message goes to the right person. If the job is urgent, it never enters the queue. The firm would compare how many quotes get an answer before and after.',
    ],
  },
  preguntas: [
    {
      p: 'How can I automate my small business?',
      r: 'Start with one task that repeats every week and always follows the same steps, such as appointment reminders. Write down what starts it, what information it needs and what can go wrong. Check whether a tool you already pay for can do it. Test it on a few cases before trusting it with all of them.',
    },
    {
      p: 'Who can help automate a small business in Jersey?',
      r: 'We can. Optimyze works with small and mid-sized businesses in Jersey: we study the task, connect the tools and train your team. Whoever you choose, ask to see how exceptions are handled, where your data goes, what it costs each month and how you would switch it off.',
    },
    {
      p: 'What can AI do for a small business today?',
      r: 'It’s useful for sorting messages, summarising long documents, finding an answer in your files, reading invoices and preparing first drafts. It’s less reliable when a decision needs context it doesn’t have, or when a small error is expensive. Give it tasks where checking is faster than doing.',
    },
    {
      p: 'Can a grant help pay for automation in Jersey?',
      r: 'Not at the moment, as far as we know. Jersey’s Productivity Grant closed to new applications in June 2026, and in December 2026 we found no dates for 2027. Check the Jersey Business website before you decide, because that may change.',
    },
  ],
  accion: 'I want to stop doing this by hand',
  asunto: 'Automation and AI',
} satisfies TextoServicio;
