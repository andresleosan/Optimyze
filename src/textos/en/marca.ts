import type { TextoServicio } from '../tipos';

export default {
  menu: 'Branding',
  respuesta:
    'Optimyze handles branding in Jersey, Channel Islands, for small and mid-sized businesses that do good work and struggle to explain it. We define who the offer is for and why people should choose it, then design the logo, colours, type and tone of voice so your website, sign and quotes all say the same thing.',
  resumen: 'We work out why people should choose you, then give it a name, a look and a way of speaking your team can keep up.',
  fichas: {
    branding: {
      corto: 'Branding',
      nombre: 'Brand strategy, logo and visual identity',
      problema:
        'The sign has one logo, the invoice has another and every post uses different colours. A customer who has seen you three times may not realise it was the same business.',
      hacemos:
        'We start with what you value and what customers already thank you for. From there we write the brand strategy, design the logo and choose the colours and typefaces. We also set the tone of voice: how you greet people, how you explain a price and how you reply to a complaint.',
      recibes: [
        'Logo files ready for print, signage, web and social media',
        'Colours and typefaces, with their exact codes and names',
        'A tone of voice guide with examples you can copy',
        'A short brand guide your team and suppliers can follow',
      ],
      medimos:
        'We show your main materials to someone who does not know you and ask what you sell and who it is for. A few weeks later we check whether new pieces follow the guide without anyone having to ask us.',
      nota: 'You approve the direction before we design the final pieces. Trade mark registration is legal work and is not part of this service.',
    },
    posicionamiento: {
      corto: 'Positioning',
      nombre: 'Positioning: who it is for and why you',
      problema:
        'You say you offer quality, good service and fair prices. So does everyone else on the island, and the customer ends up comparing the only thing that differs: the price.',
      hacemos:
        'We talk to you and, if you agree, to a few of your customers. We look at what they were comparing you with, what nearly put them off and what made them decide. With that we choose the customer you serve best and the reason you can prove.',
      recibes: [
        'A sentence that says who you help, with what and why you',
        'The evidence behind it: work, guarantees, ways of working',
        'What to stop saying because it could belong to anyone',
      ],
      medimos:
        'We look at whether the people who write to you are asking for what you want to sell, and how often you have to explain the basics again before you can quote.',
      nota: 'Positioning means choosing. If you want to keep speaking to everybody, a new logo will not fix that and we will tell you so.',
    },
  },
  precio: {
    titulo: 'What branding costs in Jersey',
    parrafos: [
      'Essential branding costs £950: logo, colours, typefaces and a short guide. It suits a new business, or one whose offer is clear and whose image is not.',
      'If you also need positioning, customer interviews, a new name or a range of products under one brand, the price depends on how many decisions there are and how many pieces have to change. We quote it in writing before we start. Prices are before GST, if it applies. Printing, signs and vehicle lettering are paid to whoever makes them.',
    ],
  },
  como: {
    titulo: 'How a branding project works',
    pasos: [
      { nombre: 'Gather', texto: 'You send us what you use today: sign, website, quotes, uniforms, posts. We put it side by side.' },
      { nombre: 'Decide', texto: 'We agree the customer, the promise and the evidence. Design waits until this is written down.' },
      { nombre: 'Design', texto: 'We try the identity on your real materials, such as a shopfront, a van or a quote, so you judge it where it will live.' },
      { nombre: 'Hand over', texto: 'You get the files and the guide, with a list of what to change first and what can wait until it runs out.' },
    ],
  },
  ejemplo: {
    titulo: 'A joinery that keeps losing on price',
    parrafos: [
      'A small joinery makes fitted furniture for older houses, where no wall is straight. Its website says “quality carpentry at competitive prices”, so people compare it with flat-pack kitchens.',
      'The positioning changes to made-to-measure furniture for old Jersey houses. The new identity uses close-ups of real joints, the quote explains how the walls are measured, and the van says the same as the website. The owner then watches whether enquiries mention awkward rooms, which is the work they want.',
    ],
  },
  preguntas: [
    {
      p: 'How much does branding cost in Jersey?',
      r: 'At Optimyze, essential branding costs £950 and includes the logo, colours, typefaces and a short guide. A wider project costs more because it involves more decisions: interviews with customers, naming, several product lines or a long list of materials to redo. In that case you get a written price and scope before any work begins.',
    },
    {
      p: 'Do I need a new logo or a clearer offer?',
      r: 'If people recognise you but ask what you actually do, you need a clearer offer. If they understand the offer but your materials look like they belong to three different businesses, you need an identity. Try reading your home page without the logo: if it could belong to a competitor, start with the words. The logo you have may be perfectly good.',
    },
    {
      p: 'What do I receive at the end of a branding project?',
      r: 'You receive the logo in the formats that printers, sign makers and web designers ask for, the colour codes, the names of the typefaces, and a guide with examples of what to do and what to avoid. If the project includes positioning, you also get the sentence that sums up your offer and the evidence that supports it.',
    },
    {
      p: 'Will I lose customers if I change my brand?',
      r: 'It can confuse regulars if the change arrives without warning or removes something they recognised. That is why we first find out what people remember about you, and keep it if it works. Then we plan the order: what changes first, what you tell existing customers and how long the old and new versions will be seen together.',
    },
  ],
  accion: 'I want people to see why they should choose us',
  asunto: 'Branding for my business',
} satisfies TextoServicio;
