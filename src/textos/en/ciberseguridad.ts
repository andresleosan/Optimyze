import type { TextoServicio } from '../tipos';

export default {
  menu: 'Cyber security',
  respuesta:
    'The Optimyze cyber security service for small and mid-sized firms in Jersey, Channel Islands, starts with a review of your tools, data and access. A specialist checks what is exposed and explains it in plain English. You get a list of what to fix, in order of risk, and decide which parts your team, your IT provider or we will handle.',
  resumen: 'A plain-English review of your tools, data and access, with a list of what to fix first.',
  fichas: {
    'revision-de-seguridad': {
      corto: 'Security review',
      nombre: 'Security review: what is exposed',
      problema:
        'You have an antivirus and a good feeling about it. What you don’t have is a list of the accounts, devices and services that would stop the business if someone got in.',
      hacemos:
        'The specialist makes an inventory of your equipment, accounts, website, email and backups. They check settings and updates, and ask what would happen if each one failed on a Monday morning.',
      recibes: ['An inventory of what you use and who looks after it', 'The risks found, explained without jargon', 'Actions in order, with the effort each one needs'],
      medimos: 'Serious risks open at the start and still open at the agreed check.',
      nota: 'The review looks at settings and habits. Trying to break into your systems is a different job: it needs written permission and its own scope. No review can promise you’ll never be attacked.',
    },
    'identidad-y-accesos': {
      corto: 'Access',
      nombre: 'Identity and access: who can open what',
      problema:
        'Someone left the company in spring and their email still works. The password for the bank feed is on a sticky note, and four people know the administrator login.',
      hacemos:
        'We list every account and compare it with who works for you today. We close the ones that are no longer needed, give each person only what their job requires and turn on two-step login where the tool allows it.',
      recibes: ['A table of people, roles and permissions', 'A short routine for joiners, movers and leavers', 'Shared passwords replaced by individual accounts'],
      medimos: 'Accounts without an owner, shared logins and accounts without two-step login.',
      nota: 'You approve every account we close or change.',
    },
    'proteccion-de-datos': {
      corto: 'Data protection',
      nombre: 'Data protection: where your information travels',
      problema:
        'A customer asks what you hold about them. The answer is in the CRM, two inboxes, a phone and a spreadsheet somebody took home.',
      hacemos:
        'We draw where personal and confidential data comes in, where it’s processed, where it’s stored and who receives it. Then we separate what must stay inside from what can go to an outside service.',
      recibes: ['A data map you can show and keep up to date', 'A list of copies that can be deleted', 'Rules for sending and storing files'],
      medimos: 'Places where the same data is kept, and how long it takes to find everything about one person.',
      nota: 'We do the technical and organisational part. Legal advice on data protection belongs to a lawyer or a data protection adviser.',
    },
  },
  precio: {
    titulo: 'What a security review costs',
    parrafos: [
      'It depends on how many people, devices and services we have to look at, and on whether you want only the report or help with the fixes too. We give you a written quote with the scope: what gets checked, what doesn’t and who does it.',
      'The review and the fixes are quoted separately. You can take the list to your current IT provider.',
    ],
  },
  como: {
    titulo: 'What the specialist does, and what stays with you',
    pasos: [
      { nombre: 'Agree the scope', texto: 'We assign the right specialist and put in writing which systems they can see. Nobody touches anything outside that list.' },
      { nombre: 'Review', texto: 'They check with the least access possible, and your business keeps working.' },
      { nombre: 'Explain', texto: 'We go through the results with you. For each risk: what could happen, what fixing it takes and what we’d do first.' },
      { nombre: 'Fix and check again', texto: 'Whoever does the fixing, the specialist can look again and confirm that the gap is closed.' },
    ],
  },
  ejemplo: {
    titulo: 'An estate agency and an email about bank details',
    parrafos: [
      'Imagine an estate agency that receives an email from a supplier with a new account number. It looks right, down to the signature. The supplier never sent it.',
      'The first measures here would be simple: two-step login on every mailbox, a check on forwarding rules nobody remembers creating and one house rule. Any change of bank details is confirmed by phone, using the number already on file. The agency could test it with a practice email a few weeks later.',
    ],
  },
  preguntas: [
    {
      p: 'Does the Cyber Security (Jersey) Law 2026 apply to my business?',
      r: 'Probably not directly, if you run an ordinary small business. The law, fully in force since 1 December 2026, places duties on operators of essential services. They must register, take proportionate security measures and report significant incidents to the Jersey Cyber Security Centre within 24 hours. If you think you may be one, check the thresholds or ask a lawyer. Data protection and industry rules can still apply to you. Information checked in December 2026.',
    },
    {
      p: 'How much does a cyber security audit cost?',
      r: 'It changes with the size of the business and the depth of the work. Reviewing the accounts and laptops of a five-person office isn’t the same as testing a system that takes payments. When you compare quotes, ask what gets checked, who does it, whether you receive an ordered list and whether a second check is included.',
    },
    {
      p: 'What is Cyber Essentials and do I need it?',
      r: 'It’s a UK certification backed by the National Cyber Security Centre. It covers five controls: firewalls, secure settings, updates, user access and protection against malware. It’s generally voluntary, though some customers ask their suppliers for it. If nobody has asked you, the five controls are still a good list to work through. We can help you prepare. The certificate is issued by an authorised body.',
    },
    {
      p: 'What should a small business fix first?',
      r: 'Start with email, because it can be used to reset almost every other password. Turn on two-step login, close the accounts of people who have left and install pending updates. Then restore one file from your backup to prove that it works. You can do all of that before hiring anyone, and it makes a later review more useful.',
    },
  ],
  accion: 'I want to know what is exposed',
  asunto: 'Cyber security review',
} satisfies TextoServicio;
