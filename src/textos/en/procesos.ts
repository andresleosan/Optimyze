import type { TextoServicio } from '../tipos';

export default {
  menu: 'Process improvement',
  respuesta:
    'Business process improvement means drawing how a task is done today, removing the steps that add nothing and writing down the new way so everyone follows it. Optimyze does it with small and mid-sized teams in Jersey, Channel Islands. It suits you if the same job comes out differently depending on who does it.',
  resumen: 'We draw how the work is done today, take out the steps that add nothing and leave clear instructions your team can follow.',
  fichas: {
    'rediseno-de-procesos': {
      corto: 'Process redesign',
      nombre: 'Process mapping and redesign',
      problema: 'A customer’s details get typed into an email, then a spreadsheet, then an invoice. Each copy takes time and gives a mistake another chance.',
      hacemos: 'We sit with the people who do the work and draw every step, including the waiting. Then we question each one: who needs it, and what happens if it goes.',
      recibes: ['A map of the current process on one page', 'The new version, with fewer steps and handovers', 'A trial with one normal case and one exception'],
      medimos: 'Time from start to finish, and how often a task goes back a step.',
    },
    'procedimientos-de-trabajo': {
      corto: 'Procedures',
      nombre: 'Standard operating procedures and checklists',
      problema: 'The way to do it properly lives in one person’s head. When that person is on holiday, the team improvises.',
      hacemos: 'We watch the task being done well and write it up in short steps, with photos where they help. Someone who has never done it tries it before we call it finished.',
      recibes: ['A procedure for each agreed task', 'Checklists for opening, handover or closing', 'A clear standard for when the job counts as done'],
      medimos: 'Mistakes and repeated work before and after, and how often a new person has to ask.',
    },
    'gestion-documental': {
      corto: 'Documents',
      nombre: 'Document management and a searchable knowledge base',
      problema: 'There are three versions of the price list, and the right one is in somebody’s inbox.',
      hacemos: 'We gather the documents you use, choose the valid version of each and put them where the team can search. Notion, for example, or a tool you already pay for.',
      recibes: ['One place to look, with a structure people understand', 'Permissions by role', 'A rule for who updates what'],
      medimos: 'How long it takes to find five everyday documents.',
    },
    'formacion-y-soporte': {
      corto: 'Training',
      nombre: 'Team training and support after the change',
      problema: 'A new way of working is launched on Monday. By Friday, half the team is back to the old one.',
      hacemos: 'We train with your own cases, note what doesn’t fit and correct it.',
      recibes: ['Practical sessions using recent work', 'A short guide to keep', 'A list of issues and what we did about each'],
      medimos: 'How many jobs follow the new process some weeks later.',
      nota: 'You need one person in the team to look after the process once we’ve gone.',
    },
  },
  precio: {
    titulo: 'What it costs to redesign a process',
    parrafos: [
      'One process with a clear start and finish can be done as a single improvement, for £650. The price goes up when several teams are involved, when the process changes from customer to customer or when there are many documents to sort out.',
      'If you can’t tell which process to start with, the £390 initial review gives you the order. Anything larger is quoted in writing before we begin. Prices are before GST, where it applies.',
    ],
  },
  como: {
    titulo: 'How a process changes without stopping the business',
    pasos: [
      { nombre: 'Choose one', texto: 'We pick a process that happens often and causes trouble. One at a time.' },
      { nombre: 'Draw it as it is', texto: 'Shortcuts and scribbled notes count too. They often explain why nobody uses the official version.' },
      { nombre: 'Try the new version', texto: 'A few people use it for a short, agreed period while the rest carry on as usual.' },
      { nombre: 'Write it down and hand it over', texto: 'Once it works, it becomes a procedure with a named person in charge.' },
    ],
  },
  ejemplo: {
    titulo: 'A cleaning company and its keys',
    parrafos: [
      'Take a cleaning company that looks after holiday lets. The booking arrives by email, the key code by text message, and the owner’s requests are on a whiteboard at the office.',
      'The new process could fit on one card per property: date, access, requests and a photo when the job is finished. We would check it by counting the calls asking for a code, two weeks before the change and two weeks after.',
    ],
  },
  preguntas: [
    {
      p: 'What is business process mapping?',
      r: 'It’s a drawing of how a task gets done, step by step, from what starts it to what ends it. It shows who does each step, which tool they use and where the work waits. A useful map describes what really happens, including the workarounds.',
    },
    {
      p: 'How do I write standard operating procedures for a small business?',
      r: 'Start with one task that goes wrong often, and watch someone do it well. Write each step as an instruction that begins with a verb, add a photo if it saves words, and say what a good result looks like. Then give it to someone who has never done the task. Correct every point where they hesitate.',
    },
    {
      p: 'Do we have to change the tools we use?',
      r: 'Often you don’t. Many problems come from unclear steps, and a new tool would only move them somewhere else. We first check what your current tools can do and adapt them. If one really gets in the way, we explain why and what moving would involve. You decide.',
    },
  ],
  accion: 'I want to fix a process',
  asunto: 'Process improvement',
} satisfies TextoServicio;
