import type { TextoServicio } from '../tipos';

export default {
  menu: 'Video',
  respuesta:
    'Optimyze offers video production in Jersey, Channel Islands, for businesses that need to explain, show or advertise something. We write the script, film and edit campaign videos, website pieces and short clips for social media. A filming session of up to three and a half hours costs £450, and larger projects are quoted in writing.',
  resumen: 'Script, filming and editing for campaigns, websites and social media, with the versions each channel needs.',
  fichas: {
    videografia: {
      corto: 'Video',
      nombre: 'Campaign videos, website pieces and short clips',
      problema:
        'You have footage on three phones and nothing published. Or you paid for a beautiful two-minute film that says who you are and never says what you sell, and now nobody knows where to put it.',
      hacemos:
        'We decide first what the viewer should understand and do. We write a script your team can say in their own words, prepare the locations and film several pieces in the same session. When we edit, the point comes at the start, because many people leave within seconds, and we add subtitles for those watching without sound.',
      recibes: [
        'A script and shot list approved before filming',
        'The edited main piece, with subtitles',
        'Short versions, upright or square, for the channels agreed',
        'A list of the shots left over that can be used later',
      ],
      medimos:
        'It depends on the job. For a website video we look at whether it gets played and whether those who watch it write to you. For a campaign we count enquiries. For short clips, how long people stay and what they do next.',
      nota: 'Aerial shots are only offered when there is permission and insurance for that particular flight. If the weather or the location rules them out, the video has to work without them.',
    },
  },
  precio: {
    titulo: 'What video production costs in Jersey',
    parrafos: [
      'A filming session of up to three and a half hours costs £450. The quote lists how many edited pieces come out of it and how long they last.',
      'The price goes up with the number of locations, filming days, actors, licensed music, animation, subtitles in another language or aerial shots. All of that is quoted in writing before we pick up a camera. If you publish every month, content and publishing costs £495 a month and is explained on the social media page. Prices are before GST, if it applies.',
    ],
  },
  como: {
    titulo: 'From script to final edit',
    pasos: [
      { nombre: 'One idea', texto: 'We put in one sentence what the viewer has to remember. If two sentences come out, there are two videos.' },
      { nombre: 'Script', texto: 'You read it aloud. Whatever sounds odd in your mouth gets rewritten.' },
      { nombre: 'Filming', texto: 'The videographer starts with the essential shots, in case a delivery or the rain cuts the day short.' },
      { nombre: 'Editing', texto: 'You review a first cut and send all the comments together. We correct it and export each format.' },
    ],
  },
  ejemplo: {
    titulo: 'A heating engineer who answers the same question every week',
    parrafos: [
      'A heating company gets calls every autumn from people whose boiler has lost pressure. Many could fix it themselves, so the visit suits nobody.',
      'In one session it films a one-minute explanation of how to check the pressure, another of when to stop and call, and a third showing what happens during an annual service. The first two go on the website and are sent by message to people who call. The third becomes an advert for servicing before the cold arrives. The company counts the calls solved without a visit and the services booked.',
    ],
  },
  preguntas: [
    {
      p: 'How much does a business video cost in Jersey?',
      r: 'It starts at £450 for a session of up to three and a half hours in one location, before GST if it applies. Beyond that, it depends on filming days, who appears and how much editing there is. Tell us what the video is for and where it will be seen, and you will get a fixed price with the number of pieces included.',
    },
    {
      p: 'Can you film with a drone in Jersey?',
      r: 'Only when the flight has the permission and insurance it needs, and that is checked case by case. It depends on the location, how close people and buildings are, and restrictions on the airspace. We confirm it before including aerial shots in a quote. It is also worth asking whether they add anything: for a workshop or a shop, a good shot at eye level often explains more.',
    },
    {
      p: 'How many versions do I need for each channel?',
      r: 'Usually one main piece and one or two short ones. A horizontal version works for your website and YouTube; an upright one is better for Instagram and Facebook on a phone. LinkedIn accepts both, but the opening line should speak to a professional. We decide this before filming, because a shot framed for a wide screen may cut somebody in half when it is made upright.',
    },
    {
      p: 'Do my staff have to appear on camera?',
      r: 'No, and nobody should be made to. A video can be built with hands at work, products, customers who have agreed to take part and a recorded voice. If someone on the team is happy to talk, we ask them questions instead of handing them a text to memorise. Those who appear give their permission in writing, and we agree what happens if they leave the company.',
    },
  ],
  accion: 'I have something to show on video',
  asunto: 'Video production for my business',
} satisfies TextoServicio;
