import type { TextoPaginas } from '../tipos';

export default {
  catalogo: {
    respuesta:
      'Optimyze provides business services in Jersey, Channel Islands, to small and mid-sized companies: operations, software, cyber security, data, accountancy, branding and marketing. You can take one on its own or connect several around the same goal. Each entry says what problem it deals with, what you receive and how we check that it worked.',
    areas: {
      operaciones: 'For the business where every week turns out differently. We follow the work from the first call to the payment and agree who does what.',
      software: 'Websites, tools and connections between systems, so nobody has to copy the same details three times. AI takes the repetitive part, on your own equipment if the data has to stay in.',
      ciberseguridad: 'Who can get into your email, your files and your accounts, and what happens if someone gets in who should not. We review it and put it right.',
      datos: 'Your sales, hours and costs brought together from the places where they live now, and checked before anyone draws a conclusion from them.',
      contabilidad: 'Books, payroll, year end and tax, done and signed off by a professional authorised to do that work in Jersey under their own agreement. We coordinate.',
      marca: 'What you stand for, what you charge and how it looks. This is where the logo, the brochures, the photographs and the video come from.',
      marketing: 'Being found, being chosen and being called back. Search, social media, campaigns, email and the follow-up that turns an enquiry into a sale.',
    },
    preguntas: [
      {
        p: 'Can I buy just one service?',
        r: 'Yes. Every service on this page can be bought on its own, without choosing a package first, except 3D reconstruction, which is still in development. If you want photographs, we can take photographs. If while doing the work we see something nearby that is costing you money, we will tell you, and you decide whether to do anything about it. The scope and the price are agreed in writing before we start.',
      },
      {
        p: 'Which service should I start with?',
        r: 'Start with the one that stops you losing work you have already won. If enquiries go unanswered or jobs run late, that is usually operations or enquiry follow-up. If you deliver well and have room for more customers, look at the website, search and marketing. If you cannot tell which it is, an initial review of up to 6 hours costs £390 and gives you a list of priorities.',
      },
    ],
  },
  paquetes: {
    respuesta:
      'Optimyze has three business and marketing packages in Jersey, Channel Islands. First Orbit fixes three urgent problems for £1,950. Guiding Light brings your website, search, photography, video and social media together for £2,940 plus £895 a month. The Optimyze plan covers the whole business at a price agreed with you. Every service is also available separately.',
    lista: {
      primero: {
        nombre: 'First Orbit',
        descriptivo: 'Three priority improvements',
        paraQuien:
          'For owners who can already name what hurts: enquiries nobody answers, quotes that take a week, work done twice. It is not the one for you if what you need is a steady flow of new customers.',
        incluye: [
          'An initial review of up to 6 hours: one visit or call, and one real case followed from the enquiry to the payment',
          'Three improvements agreed in writing, of up to 8 hours each, with one round of changes per improvement',
          'A one-page landing page, if you want it to be one of the three',
          'A session of up to 90 minutes with your team, and a short written guide',
          'One indicator per improvement, measured before we start and again 30 days after',
        ],
        noIncluye: [
          'Bespoke software, online shops or data migration',
          'Third-party licences, domains and hosting',
          'Accountancy, payroll or tax advice',
          'Support after the 30-day check',
        ],
        condiciones: ['One payment, no monthly fee and no minimum term', 'The three improvements are chosen with you after the review'],
        accion: 'I want to fix three things',
        asunto: 'First Orbit: three things I want to fix',
      },
      segundo: {
        nombre: 'Guiding Light',
        descriptivo: 'Marketing and sales',
        paraQuien:
          'For businesses that deliver well, have room for more work and want the right customers to find them. If you are already behind with replies or deliveries, begin with First Orbit: more enquiries would only add to the queue.',
        incluye: [
          'A sales website of up to 8 pages in one language, with the copy written and two rounds of changes',
          'Search engine set-up, your business profile and enquiry tracking',
          'A launch photo and video session of up to 3.5 hours: 15 edited photographs and 2 short videos',
          'Up to 3 channels chosen to suit your customers from LinkedIn, YouTube, Facebook and Instagram',
          'Every month, 8 pieces adapted to those channels, up to 2 of them short videos',
          'Every month, one page or article for search, new or improved',
          'Another photo and video session of up to 3.5 hours in months 2, 4 and 6',
          'Every month, a 45-minute meeting and a report: enquiries, sales and where they came from',
        ],
        noIncluye: [
          'Advertising spend, which you pay directly',
          'Management of paid adverts (£295 a month if you want to add it)',
          'Replying to comments and messages',
          'Online shop, booking system or CRM set-up',
          'Drone footage, actors, venue hire or travel outside Jersey',
          'Guarantees of rankings, enquiries or sales',
        ],
        condiciones: [
          'Minimum of 6 months; after that, month to month with 30 days’ notice',
          'The first 6 months come to £8,310: £2,940 to set up and six payments of £895',
          'Optional: essential branding £950, second website language £590, extra channel £95 a month',
        ],
        accion: 'I want the right customers to find me',
        asunto: 'Guiding Light: I have room for more customers',
      },
      integral: {
        nombre: 'Optimyze',
        descriptivo: 'The whole business',
        paraQuien:
          'For owners who know the business could go further and want one team to connect all of it around their goal. If only one thing is broken, this is more than you need: choose that service or start with First Orbit.',
        incluye: [
          'A review of the whole business and a plan in phases, in the order your business needs',
          'One person coordinating every service in the plan',
          'The right professional assigned to each area when its turn comes',
          'Indicators agreed with you before we start, and compared with where you began',
        ],
        noIncluye: [
          'A guarantee of profit: we work to improve your margin and measure it with you',
          'Accountancy, payroll and tax within our own contract: an authorised professional does that work under their own agreement',
        ],
        condiciones: [
          'The price is agreed in conversation, once we both know what the plan has to cover',
          'Phases, responsibilities and payments are put in writing before we start',
          'If you cannot pay for it today, tell us and we will look for a way to begin together',
        ],
        accion: 'I want to talk about the whole business',
        asunto: 'Optimyze: the whole business',
      },
    },
    suelto: {
      titulo: 'What the same work costs piece by piece',
      texto:
        'These are our own rates for work bought separately, based on £65 an hour. Bought this way, the contents of First Orbit come to £2,600: the review, three improvements, and the training and 30-day check. The package is £1,950, so £650 less. We price a separate improvement at 10 hours instead of 8, because each time we have to get to know the job from the beginning. The contents of Guiding Light over its first 6 months come to £10,505: website, search set-up, channel set-up, four photo and video sessions, and six months of content, search and meetings. The package is £8,310, so £2,195 less. We compare only with our own rates, so ask for other quotes and look closely at what each one includes.',
      filas: [
        { concepto: 'One hour of work', precio: '£65' },
        { concepto: 'Initial review, up to 6 hours', precio: '£390' },
        { concepto: 'One improvement, up to 10 hours', precio: '£650' },
        { concepto: 'Team training and 30-day check, 4 hours', precio: '£260' },
        { concepto: 'Website of up to 8 pages, with copy and tracking', precio: '£2,600' },
        { concepto: 'Search engine set-up, 6 hours', precio: '£390' },
        { concepto: 'Channel set-up, 3 hours', precio: '£195' },
        { concepto: 'Photo and video session, up to 3.5 hours', precio: '£450' },
        { concepto: 'Content and publishing: 8 pieces, up to 3 channels', precio: '£495 a month' },
        { concepto: 'Monthly SEO', precio: '£295 a month' },
        { concepto: 'Meeting, report and coordination, 2 hours', precio: '£130 a month' },
      ],
    },
    empezar: {
      titulo: 'If you cannot pay for it today',
      texto:
        'Some businesses need the Optimyze plan most when they have least to spend. If that is where you are, write to us anyway and tell us plainly. We will look at the business with you, work out what could come first and see whether there is a way to begin that suits both sides. It is agreed case by case and put in writing before any work starts. This applies only to the Optimyze plan.',
    },
    impuestos: 'Prices are in pounds sterling, for businesses, and do not include GST. If GST applies to your order, you will see it in the written quote before you accept.',
    preguntas: [
      {
        p: 'Which package is right for my business?',
        r: 'It depends on what would happen if twice as many customers turned up tomorrow. If you could not serve them, First Orbit fixes the three things most in the way. If you could, and they simply do not know about you, Guiding Light is the one. If several parts of the business are holding each other back, talk to us about the Optimyze plan. And if you only need one service, choose that.',
      },
      {
        p: 'Can I pay monthly?',
        r: 'Guiding Light is the package with a monthly fee: £2,940 to set up and £895 a month, for a minimum of 6 months. First Orbit is a single payment of £1,950, with nothing to pay afterwards. In the Optimyze plan the payments are agreed with you, along with the phases of the work. The dates of each payment are in the written agreement.',
      },
      {
        p: 'Is GST included in the price?',
        r: 'No. The prices on this page are shown before GST. If GST applies to your order, it appears as a separate amount in the written quote, together with the total, so you know the full figure before you decide. The £65 hourly rate and the prices for separate services work in the same way.',
      },
      {
        p: 'Can I change package later?',
        r: 'Yes. A natural path is to start with First Orbit, get enquiries and deliveries under control, and move to Guiding Light once you have room for more customers. Before any change we agree the new scope and price in writing, taking into account what is already done. If you are in the first 6 months of Guiding Light, that minimum term still stands.',
      },
      {
        p: 'Why does the third package have no fixed price?',
        r: 'Because its size depends on your business. Reviewing the operations of a team of four is a different job from connecting stock, bookings and accounts across two sites. We would rather hear where you are and where you want to go, and then put a figure on a plan you recognise. You receive the scope, the phases and the price in writing, and only then do you decide.',
      },
      {
        p: 'Does a landing page count as one of the three improvements?',
        r: 'Yes. In First Orbit, a one-page landing page can take one of the three places, with the same limit of 8 hours and one round of changes. It makes sense when you have a specific offer and nowhere to send the people who ask about it. If you need several pages, search work and photographs, Guiding Light covers that.',
      },
    ],
  },
  preguntas: {
    respuesta:
      'Hiring a business consultant in Jersey, Channel Islands, should start with a conversation about your business, and you should know the scope and the price before you commit. These answers explain how Optimyze works with small and mid-sized companies: how we begin, who does the work, what happens to your information and what it costs.',
    grupos: [
      {
        titulo: 'Just one thing',
        lista: [
          {
            p: 'What if I only need one small job?',
            r: 'Then we do one small job. A single improvement of up to 10 hours costs £650, and an hour of work costs £65. A form that sends each enquiry to the right person or a template for your quotes can fit in there. If it looks bigger than that once we have seen it, we tell you before starting, with a new figure for you to accept or turn down.',
          },
          {
            p: 'Will you try to sell me a package?',
            r: 'We will tell you if a package works out better than the pieces you are asking for, and show you the sum. That is as far as it goes. The packages exist because some jobs are cheaper and work better together, such as a website and the photographs that go on it. If you want one service, you get a price for one service.',
          },
          {
            p: 'Do you work with businesses in Guernsey?',
            r: 'We are based in Jersey and our work is organised around the island. If your business is in Guernsey, write and tell us what you need. Some jobs can be done from a distance and others need someone on site, so we will say which yours is, and whether we can take it on, before talking about price. Guiding Light does not include travel outside Jersey.',
          },
        ],
      },
      {
        titulo: 'Finding out what is wrong',
        lista: [
          {
            p: 'What happens in the first conversation?',
            r: 'You tell us what is happening and where you would like the business to be. We ask about a recent job: how it came in, who dealt with it, how long it took and what was left at the end. From there we can suggest a next step, which may be a review, a single service or a package. You do not need to prepare a presentation or know the name of the service.',
          },
          {
            p: 'How do you find out what my business needs?',
            r: 'We follow a real case from the first contact to the payment. We ask who is involved, what tool they use, where the work waits and what happens when something goes wrong. The initial review takes up to 6 hours, costs £390 on its own and is included in First Orbit. It ends with a list of priorities, chosen by urgency, effect on your customers and margin.',
          },
          {
            p: 'Can you tell me what is wrong from a few questions?',
            r: 'No, and we would be wary of anyone who says they can. A few questions show where to look. Two businesses can both say they sell plenty and earn little, and one has a pricing problem while the other is redoing work it never charges for. To tell them apart you have to look at real jobs, with their hours and costs.',
          },
        ],
      },
      {
        titulo: 'Who does the work',
        lista: [
          {
            p: 'Who actually does the work, you or a partner?',
            r: 'The right professional for each job, whom we assign when you take on a service. Sometimes that is someone from Optimyze and sometimes a specialist who works with us. Either way, we coordinate the work and you have one place to ask. We keep our list of partners private, but you will know who is working on your business once we start.',
          },
          {
            p: 'Who signs off accounts, payroll and tax?',
            r: 'A professional authorised to do that work in Jersey, under their own agreement with you. They do it, sign it and answer for it. Optimyze does not keep your books. Our part is to coordinate: getting the documents to them in order and connecting your systems, so the figures are of some use to you when you have a decision to make.',
          },
          {
            p: 'What do you need from my team?',
            r: 'Some of their time and the truth about how things are done. The people who answer the telephone or prepare the orders know where the work gets stuck, so we talk to them and watch a real case. Later they try the new way of working, on a normal day and with something out of the ordinary. You approve the changes before they become the rule.',
          },
        ],
      },
      {
        titulo: 'Privacy and AI',
        lista: [
          {
            p: 'Is my business information kept private?',
            r: 'Yes. We use what you share to work on your business, and we do not publish your name or your case unless you give us permission. In your first email, tell us what is going on without attaching customer data or passwords. If the work requires access to a system, we agree with you who gets it and what they can see.',
          },
          {
            p: 'Will you use AI with my information?',
            r: 'Only where it is part of the work agreed with you. AI is useful for repetitive tasks, such as reading an invoice and preparing the entry. Before using it we agree what data it will handle and where. If that information has to stay inside your business, we design the process with models that run on local equipment.',
          },
          {
            p: 'Does AI make decisions about my business?',
            r: 'No. You decide where the business is going, and a professional makes the calls that need expert judgement. AI prepares, sorts and flags things. If it reads an invoice and one figure is blurred, for example, the figure is left pending until a person has looked at the original.',
          },
        ],
      },
      {
        titulo: 'Prices, changes and stopping',
        lista: [
          {
            p: 'How will I know the price before I start?',
            r: 'You receive it in writing, with what is included and what is not. The packages page shows two package prices and our rates for the most common separate jobs. For anything else, the price depends on the size of the job, the systems involved and the specialists it needs. We work it out with you and do not start until you have accepted it.',
          },
          {
            p: 'What if the job turns out bigger than we agreed?',
            r: 'We stop and tell you before spending more hours. The agreed scope stays at the agreed price. If something new comes up, you can leave it for later, swap it for another part of the work or accept a separate quote. This is why each package states its limits in hours, pages and rounds of changes.',
          },
          {
            p: 'Am I tied in?',
            r: 'Only in Guiding Light, which has a minimum of 6 months because content and search need time before you can judge them. After that it runs month to month and you can stop with 30 days’ notice. First Orbit is a single payment and ends with the 30-day check. In the Optimyze plan, the length is agreed with you.',
          },
          {
            p: 'Do you guarantee results?',
            r: 'No. We commit to the work set out in the agreement. Nobody can honestly guarantee profit, a number of customers or a position on Google, because those also depend on your prices, your market and how you deliver. What we do is agree an indicator with you, such as the time it takes to send a quote, note where it stands today and compare it afterwards.',
          },
        ],
      },
    ],
  },
  nosotros: {
    respuesta:
      'Optimyze is a business consultancy in Jersey, Channel Islands, for owners of small and mid-sized companies. We study how the business works, agree with you where it should go and bring in the right professional for each job. You have one team to talk to, you make the decisions, and you can take one service or several.',
    apartados: [
      {
        titulo: 'What is Optimyze?',
        parrafos: [
          'We are the bridge between an owner and the people, tools and resources the business needs to move forward. Many owners ask for marketing. Sometimes they are right. At other times the customers are already at the door, and they are being lost because nobody replied or the quote went out too late.',
          'That is why we look at the business before recommending anything. A review of the whole company can end in one small, well-defined job, and that is a good result.',
        ],
      },
      {
        titulo: 'Where is Optimyze based?',
        parrafos: [
          'We are based in St Helier, Jersey, and we work with businesses on the island. That matters for the parts of the job that have to be seen: how an order leaves the kitchen, where the paperwork piles up, what a customer finds when they walk in.',
        ],
      },
      {
        titulo: 'How we work',
        parrafos: [
          'First we listen to what you want and follow a real case from the first contact to the payment. Then we choose with you where to step in, according to what is urgent, what affects your customers and what it does to your margin.',
          'We remove the steps that are not needed and give the rest an owner. If a tool you already pay for can do the job, we adapt it before suggesting that anything new is built. Your team tries the change on an ordinary case and on an awkward one, and we compare the result with where you started.',
        ],
      },
      {
        titulo: 'How we work with specialists',
        parrafos: [
          'Nobody knows about payroll, cameras and servers all at once. When you take on a service, we assign the professional it calls for and coordinate their work with everything else. You do not have to explain your business again to each new person.',
          'Accountancy, payroll and tax are done and signed off by a professional authorised to do that work in Jersey, under their own agreement. Our list of partners is private; the person assigned to your business is not a secret from you.',
        ],
      },
      {
        titulo: 'How we use AI, and where a person decides',
        parrafos: [
          'AI takes on repetitive tasks: reading documents, sorting messages, preparing drafts. If your data has to stay inside the business, we design the process with models that run locally.',
          'When a document cannot be read or a case does not fit the rules, it goes to a person. The professional decides on matters of expertise. You decide where the business is going, and how fast.',
        ],
      },
    ],
    investigacion: {
      titulo: 'Research and development: what we are exploring',
      texto:
        'The first question we ask a business is what is holding it back today. Research asks a different one: what could it do tomorrow that it cannot do yet? We study a technology or a new way of working, try it on a small scale and decide whether to continue, change it or stop. The areas below are being explored. They are not services you can buy, and we give no dates for them.',
    },
  },
  contacto: {
    respuesta:
      'To contact Optimyze in Jersey, Channel Islands, send us an email. Tell us where your business is now and where you want it to go, even if you do not yet know what needs to change first. You can ask about one service, a package or the whole business. There is no form to fill in.',
    que: {
      titulo: 'What should I include in my first message?',
      lista: [
        'What your business does and roughly how many people work in it',
        'What is happening that made you write today, in your own words',
        'Where you would like to be: more sales, more margin on each job, or more free time',
        'What you have already tried, if anything',
        'If money is tight and you are interested in the Optimyze plan, say so from the start',
        'Please leave out passwords and your customers’ personal data',
      ],
    },
    despues: {
      titulo: 'What happens next',
      pasos: [
        'We read your message and reply by email, with questions if we need to understand something better.',
        'We talk about your business and a recent job, to see where it makes sense to look first.',
        'We suggest a next step, which may be one service, a package or a review, and explain why.',
        'You receive the scope and the price in writing. Nothing starts until you say yes.',
      ],
    },
    asunto: 'Where my business is and where I want it to go',
  },
} satisfies TextoPaginas;
