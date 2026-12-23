import type { TextoServicio } from '../tipos';

export default {
  menu: 'Operations',
  respuesta:
    'An operations consultant looks at how your business gets work done and finds where time and money are lost. Optimyze does this for small and mid-sized firms in Jersey, Channel Islands. We follow one real job from the first enquiry to the final payment, then agree with you what to fix first and how to check it worked.',
  resumen: 'You are selling, the team is busy and the profit still doesn’t show. We follow a real job from enquiry to payment and find out why.',
  fichas: {
    'diagnostico-empresarial': {
      corto: 'Diagnosis',
      nombre: 'Business diagnosis: where the profit goes',
      problema:
        'You close the month with good sales and little to show for it in the bank. Everyone has a theory. Nobody has followed the money through a single job.',
      hacemos:
        'We take a recent job and walk it from the quote to the payment. We note how long it waited, what was done twice and what you never charged for.',
      recibes: ['A map of how work moves through the business', 'The main losses, with the likely cause of each', 'A list of priorities in order, and the reason for that order'],
      medimos: 'We compare the real hours and costs of a job with what you quoted for it.',
      nota: 'We recommend. You decide what gets fixed and when.',
    },
    'auditoria-de-operaciones': {
      corto: 'Operations audit',
      nombre: 'Operations audit: are you ready to grow?',
      problema:
        'The campaign works. The phone rings, quotes pile up, and soon customers are chasing you for an answer. You paid for that demand, and it goes to whoever replied first.',
      hacemos:
        'Before you spend on marketing, we work out how many enquiries, quotes and jobs you can handle in a normal week. We look for the step where everything waits, often for one person.',
      recibes: ['Your real weekly capacity, step by step', 'The bottleneck and what it is holding up', 'What to sort out before you ask for more demand'],
      medimos: 'Enquiries answered, quotes sent and jobs delivered on the date you promised.',
    },
    'organizacion-del-equipo': {
      corto: 'Team roles',
      nombre: 'Team roles and handovers',
      problema:
        'Two similar jobs, two different results. One went out on time. The other stopped because Monday’s message never reached the person doing the work on Thursday. Anything unusual ends up on your desk.',
      hacemos:
        'We agree with the team who is responsible for each step, what must be passed on with the job and which decisions they can take without you.',
      recibes: ['A responsible person for every step', 'A short checklist for each handover', 'Rules on what comes to you and what doesn’t'],
      medimos: 'Jobs sent back for missing information, and questions that reach you each week.',
      nota: 'We organise the work. Contracts and employment law need a specialist adviser.',
    },
    'gestion-de-recursos': {
      corto: 'Capacity',
      nombre: 'Capacity, time and tools',
      problema: 'Some weeks you turn work away. Other weeks you pay people to wait. You find out which kind it is on Monday morning.',
      hacemos:
        'We compare the hours you have with the hours already promised, and share out people, vehicles and equipment before the week starts. We also check which tools you pay for and don’t use.',
      recibes: ['A weekly view of booked work against available hours', 'A rule for accepting, moving or declining work', 'A list of tools to keep, connect or cancel'],
      medimos: 'Overtime, idle hours and jobs moved at the last minute.',
    },
  },
  precio: {
    titulo: 'What an operations review costs',
    parrafos: [
      'The initial review costs £390 and takes up to six hours of our time. It follows one real case and ends with a list of priorities.',
      'A single improvement costs £650. First Orbit, our package of three priority improvements, costs £1,950 and includes the initial review. A wider audit depends on how many teams, locations and services there are, and we quote it in writing before we start. Prices are before GST, where it applies.',
    ],
  },
  como: {
    titulo: 'How we get from the problem to the fix',
    pasos: [
      { nombre: 'Understand', texto: 'You tell us where you want to get to. We follow a real case and ask the team where it gets stuck.' },
      { nombre: 'Prioritise', texto: 'We order the problems by urgency, effect on the customer and margin.' },
      { nombre: 'Design', texto: 'We decide which steps go, who looks after the ones that stay and which tools are worth keeping.' },
      { nombre: 'Test and measure', texto: 'Your team tries the change with an ordinary job and an awkward one. Then we compare results.' },
    ],
  },
  ejemplo: {
    titulo: 'A workshop with plenty of orders and little left over',
    parrafos: [
      'Picture a joinery workshop in St Helier. It sells well, yet the owner can’t say which jobs make money. We would take two similar kitchens and compare them day by day.',
      'Suppose one of them needed an extra visit because the measurements arrived without a photo, and nobody charged for it. The first fix would be small: a measuring sheet with photos, and one person who checks it before any timber is cut. Then we would count the repeat visits again.',
    ],
  },
  preguntas: [
    {
      p: 'Why am I busy but not making a profit?',
      r: 'Often because the price doesn’t cover all the work each job takes. Extra visits, changes nobody charges for and your own hours rarely appear in the quote. Take one finished job and write down everything it used. If the margin disappears there, look at the price and at repeated work. If not, look at fixed costs and late payments.',
    },
    {
      p: 'What are the dangers of a business growing too fast?',
      r: 'The main danger is promising more than you can deliver. Replies slow down, mistakes increase and your regular customers notice. Cash gets tight too, because you pay for materials and wages before the new customers pay you. Before looking for more demand, check who answers, how much fits in a week and how long your cash would last.',
    },
    {
      p: 'How long does an operations audit take?',
      r: 'The initial review takes up to six hours of our work, with a visit or call. A full audit takes longer, depending on its scope and on when your team can show us real jobs. The dates go in the proposal you approve before we start.',
    },
    {
      p: 'What do you need from me to start?',
      r: 'One finished job and someone who can tell us what happened. The quote, the messages and the invoice are enough, even if they’re untidy. We also need to know what you’re after: more sales, more profit per job or more time for yourself.',
    },
  ],
  accion: 'I want to see where my profit goes',
  asunto: 'Operations review',
} satisfies TextoServicio;
