import type { TextoServicio } from '../tipos';

export default {
  menu: 'Photography',
  respuesta:
    'If you need a commercial photographer in Jersey, Channel Islands, Optimyze plans, shoots and edits images of your products, team, premises or property. Each session starts from where the photographs will be used: website, brochure, listing or social media. A session of up to three and a half hours costs £450.',
  resumen: 'Photographs of products, people, premises and property, planned around where you are going to use them.',
  fichas: {
    fotografia: {
      corto: 'Photography',
      nombre: 'Product, team, premises and property photography',
      problema:
        'The website shows an office that is not yours, or a picture taken before the refurbishment. Customers arrive with the wrong idea, or do not arrive.',
      hacemos:
        'We make a shot list with you: where each image will go, whether it is wide or upright and what the customer needs to see. In product photography we show size, texture and use. In property photography we respect the real proportions, so the viewing matches the advert.',
      recibes: [
        'A shot list agreed before the day',
        'Edited photographs, in the number stated in the quote',
        'Versions sized for web, print and social media',
      ],
      medimos:
        'We compare enquiries on the pages or listings where the old photographs were replaced.',
      nota: 'We correct light and colour. We do not remove a crack, a pylon or a neighbouring building from a property photograph.',
    },
    'recorridos-360': {
      corto: '360° tours',
      nombre: '360° virtual tours',
      problema:
        'People ask where the entrance is or whether a pushchair will fit. Photographs do not explain how one space leads to the next.',
      hacemos:
        'We capture panoramas from chosen points and connect them, so visitors can move around on a phone or computer. We mark steps and access.',
      recibes: [
        'A tour with connected points that you can add to your website',
        'Labels with the information people ask for most',
      ],
      medimos: 'We compare the questions about access and layout with those from before.',
      nota: 'If the space changes, the tour has to be captured again. The quote states where it will be hosted and what that costs.',
    },
    'reconstruccion-3d': {
      corto: '3D (in development)',
      nombre: '3D reconstruction (in development)',
      problema: 'A 360° tour jumps between fixed points. In some spaces it would help to move freely and feel the depth.',
      hacemos:
        'We are studying Gaussian splatting, a technique that uses many photographs to build a scene you can move around.',
      recibes: [
        'For now, this explanation: it is not on sale',
        'For a space you need to show today, a 360° tour or a video',
      ],
      medimos: 'We will offer it only if it loads well on an ordinary phone and shows the space faithfully.',
      nota: 'In development. There is no release date or price.',
      enDesarrollo: true,
    },
  },
  precio: {
    titulo: 'What a commercial shoot costs in Jersey',
    parrafos: [
      'A photo session of up to three and a half hours costs £450. The quote says how many edited photographs you will receive and for what uses.',
      'Several locations, products styled one by one, models, venue hire or a 360° tour are quoted separately, in writing, before the day. Prices are before GST, if it applies.',
    ],
  },
  como: {
    titulo: 'How we prepare a session',
    pasos: [
      { nombre: 'Uses', texto: 'You tell us where the images will go.' },
      { nombre: 'List', texto: 'We put the shots in order to suit the light and your team.' },
      { nombre: 'Session', texto: 'We review images with you while there is still time to repeat one.' },
      { nombre: 'Selection', texto: 'You choose, we edit, and you receive the files with clear names.' },
    ],
  },
  ejemplo: {
    titulo: 'A guest house with dark bedrooms',
    parrafos: [
      'A guest house has good rooms and photographs taken one February evening. Guests are pleasantly surprised on arrival. Others may have seen the same pictures and booked elsewhere.',
      'East-facing rooms are photographed first, the garden later. Each room gets a wide shot, one of the bathroom and one of whatever people ask about, such as the cot. The owner changes the pictures of half the rooms first and compares enquiries with the other half.',
    ],
  },
  preguntas: [
    {
      p: 'How much does a commercial photographer cost in Jersey?',
      r: 'Optimyze charges £450 for a session of up to three and a half hours, before GST if it applies. That is usually enough for one location with a clear list. The cost goes up with more locations, products that need setting up one by one or a larger number of edited images. You see the total in writing before you book.',
    },
    {
      p: 'Who owns the photographs?',
      r: 'It is agreed in writing before the session, so nobody has to guess later. The quote states where you can use the images, for how long and whether you can pass them to third parties such as a magazine or a supplier. People who appear also need to give their permission.',
    },
    {
      p: 'How do I prepare my premises for a shoot?',
      r: 'Clear surfaces, replace blown bulbs, clean the glass and put away anything with customer details on it. Tell your team the day and what to wear, and ask beforehand who would rather not appear. Keep one person free to move things and open doors.',
    },
    {
      p: 'Do you photograph property for estate agents?',
      r: 'Yes. We photograph homes and commercial premises for agents, owners and developers, with images for listings, brochures and window displays. We can add a 360° tour when the layout is hard to explain. A room that looks bigger than it is only produces a wasted viewing, so we keep the proportions honest. The agent supplies access and permission from the owner or tenant.',
    },
  ],
  accion: 'I need photographs of my business',
  asunto: 'Photography for my business',
} satisfies TextoServicio;
