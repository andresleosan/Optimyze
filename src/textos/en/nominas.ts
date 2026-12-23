import type { TextoServicio } from '../tipos';

export default {
  menu: 'Payroll',
  respuesta:
    'We arrange payroll services for small teams in Jersey, Channel Islands. An authorised professional works out the pay, prepares the payslips and the monthly return with ITIS and social security, and answers for that work under their own agreement with you. Optimyze collects the month’s changes, so that hours, starters and leavers arrive complete and before the deadline.',
  resumen: 'Payslips and monthly returns prepared by an authorised professional, with every change collected before the deadline.',
  fichas: {
    nominas: {
      corto: 'Payroll',
      nombre: 'What the payroll service covers',
      problema:
        'It’s the last week of the month. You’re looking for the overtime in a group chat, someone tells you they started on the 12th and you still have to work out what to deduct. If you get it wrong, the person who notices is the one waiting to be paid.',
      hacemos:
        'We give you one place and one closing date for the month’s changes. The professional checks them, asks about anything odd and calculates pay and deductions. You see the total and approve it before anyone is paid.',
      recibes: [
        'A payslip for each employee',
        'A monthly summary with the total cost to the business',
        'The monthly return, prepared for filing',
        'A record of changes: who asked for each one and who approved it',
      ],
      medimos: 'Payslips corrected after payday, changes that arrive late and returns filed within the deadline.',
      nota: 'You authorise the payment to your staff. Questions about contracts, dismissals or disputes go to an employment adviser.',
    },
  },
  precio: {
    titulo: 'What payroll costs in Jersey',
    parrafos: [
      'The professional gives you a written price. It depends on how many people you employ, whether you pay weekly or monthly, how much the hours vary and how many starters and leavers you have. A team of five on fixed salaries takes far less work than five people on shifts.',
      'Ask whether the quote includes the set-up, the monthly returns, corrections and year-end documents. We ask the professional to list each of those, so you can compare the quote with any other.',
    ],
  },
  como: {
    titulo: 'What we need each month, and who checks it',
    pasos: [
      { nombre: 'Set-up', texto: 'You give us the list of employees, their pay terms and the last payslips. The professional confirms what else they need, such as each person’s tax rate.' },
      { nombre: 'Monthly changes', texto: 'Before the closing date you send hours, absences, holidays, bonuses, starters and leavers. If there are none, you tell us that too.' },
      { nombre: 'Check', texto: 'The professional compares the month with the previous one and asks about any jump they can’t explain.' },
      { nombre: 'Approval', texto: 'You review the summary and give the go-ahead. After that come the payslips, the payment you authorise and the return.' },
    ],
  },
  ejemplo: {
    titulo: 'A restaurant with shifts, tips and a new cook',
    parrafos: [
      'Imagine a restaurant with nine people. The hours are on a paper rota that changes during the week, and the manager rewrites it from memory at the end of the month.',
      'We would start with the rota: one version, corrected on the day something changes. The new cook’s details would be requested when they’re hired, long before payday. The professional would receive the closed hours and ask about anything that doesn’t fit. The restaurant would then count how many payslips needed correcting in the first three months.',
    ],
  },
  preguntas: [
    {
      p: 'How much does payroll cost for a small business in Jersey?',
      r: 'There isn’t one figure for everyone, because the price follows the number of employees, how often you pay and how much changes each month. To compare quotes, ask what the price per payslip includes, what the set-up costs, whether the returns are covered and what happens if something has to be corrected.',
    },
    {
      p: 'What returns does a Jersey employer have to file?',
      r: 'The main one is the combined employer return. According to gov.je, consulted in December 2026, it’s filed every month and brings together the tax deducted from wages (ITIS), social security contributions and the manpower details of your staff. The return and the payment are due within 15 days of the end of the month, and there are penalties for filing late. Benefits in kind are reported separately. The professional will confirm what applies to you.',
    },
    {
      p: 'Can you take over payroll mid-year?',
      r: 'Yes, as long as the figures so far are available. The professional needs the year’s payslips, what has been deducted and paid, the returns already filed and the current details of each employee. It’s sensible to compare one month calculated both ways before changing over. If something doesn’t match, it’s cleared up before the next payday.',
    },
  ],
  accion: 'I want payroll off my desk',
  asunto: 'Payroll',
} satisfies TextoServicio;
