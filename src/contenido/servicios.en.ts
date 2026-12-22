import type { ContenidoServicios } from './tipos';

// British English adaptation of the Spanish service-page draft. Single source: pillars, support, team, questions and contact in `en.ts`.
// Awaiting the owner's sign-off: while `revisado` is false, the strict build fails.
export const servicios = {
  revisado: false,
  hub: {
    slug: 'services',
    nombre: 'Services',
    titulo: 'Marketing services for businesses in Jersey | Optimyze',
    descripcion:
      'Brand and offer, SEO, social media and adverts, photography and video, and web design for businesses in Jersey. See what we do and how we work.',
    h1: 'Marketing services for businesses in Jersey',
    realce: ['services'],
    entrada:
      'Optimyze is a team in Jersey bringing together marketing, design and audiovisual production. These are the services we offer. You can start with just one, and we choose the channels to suit the audience and the budget.',
    preguntas: [
      {
        pregunta: 'Can I buy a single service?',
        respuesta:
          'Yes. You can start with a photo shoot, a video edit, a brochure, a local SEO review, social media management or a campaign. If several pieces share the same goal, we prepare them as a single project.',
      },
      {
        pregunta: 'My budget is limited. Which service should come first?',
        respuesta:
          'It depends on where the difficulty lies. If hardly anyone discovers you, we start with visibility. If you already get visits but few enquiries, we start with the offer and how easy it is to get in touch.',
      },
      {
        pregunta: 'How do I ask for information, and what will it cost?',
        respuesta:
          'Email us and tell us what you would like to improve. We will explain which options fit and, once we know what work is involved, we can send you a scope and a price.',
      },
    ],
  },
  rotulos: {
    inicio: 'Home',
    que: 'What we do',
    paraQuien: "Who it's for",
    como: 'How we work',
    preguntas: 'Questions',
    afines: 'Related services',
    todos: 'All services',
    migas: 'Breadcrumb',
  },
  lista: [
    {
      id: 'marca',
      slug: 'branding',
      pilar: 0,
      nombre: 'Branding',
      titulo: 'Branding and offer for businesses in Jersey | Optimyze',
      descripcion:
        'We define who you are talking to and what makes your service valuable, with visual identity, copy and brochures for your business in Jersey.',
      h1: 'Branding for businesses in Jersey',
      realce: ['Branding'],
      entrada:
        'This service answers a simple question: is it clear why people should choose you? We help businesses in Jersey explain clearly what they offer and what makes their service valuable.',
      resumen:
        'We define who you are talking to and how to explain what you do, with visual identity, copy and sales materials.',
      partes: [
        {
          nombre: 'Positioning',
          texto:
            'We define who you are talking to and what makes your service valuable. Once that is clear, it is easier to explain it in a way your customers recognise as useful to them.',
        },
        {
          nombre: 'Visual identity',
          texto:
            'We design the visual identity of your business, so that what people see points in the same direction as what you say.',
        },
        {
          nombre: 'Copy',
          texto:
            'We write the copy for the website and the adverts. It explains your service clearly and leads the reader towards a specific action.',
        },
        {
          nombre: 'Brochures and sales materials',
          texto:
            'We prepare brochures and sales materials that present your offer in an orderly way, consistent with the rest of your brand.',
        },
      ],
      paraQuien:
        'For businesses in Jersey that do good work but find it hard to explain why people should choose them. Also for those who already get visits but few enquiries.',
      como:
        'We start by understanding what you want to achieve and what materials you already have. Then we propose what to produce, where to use it and how to judge the result.',
      preguntas: [
        {
          pregunta: 'Can I order just a brochure?',
          respuesta:
            'Yes, a brochure is one of the jobs you can buy separately. If it shares a goal with other pieces, such as the website copy, we can prepare everything as a single project.',
        },
        {
          pregunta: 'My budget is tight. Can I start with the offer?',
          respuesta:
            'It depends on where the difficulty lies. If you already get visits but few enquiries, the offer, the evidence of your work and how easy it is to get in touch are a good place to start.',
        },
      ],
      afines: ['web', 'foto-video'],
    },
    {
      id: 'seo',
      slug: 'seo',
      pilar: 1,
      nombre: 'SEO',
      titulo: 'SEO and local visibility for businesses in Jersey | Optimyze',
      descripcion:
        'SEO, local SEO and your Google Business Profile, so that people who need what you do in Jersey can find you. Tell us what you want to improve.',
      h1: 'SEO for businesses in Jersey',
      realce: ['SEO'],
      entrada:
        'Visibility means the people who need what you do can find you. We work on search engine optimisation for businesses in Jersey and choose what to strengthen to suit the audience and the budget.',
      resumen:
        'We work on search engine optimisation, local SEO and your Google Business Profile.',
      partes: [
        {
          nombre: 'SEO',
          texto:
            'We work on search engine optimisation so that your website has a better chance of appearing when someone searches for what you offer.',
        },
        {
          nombre: 'Local SEO',
          texto:
            'Local SEO deals with local searches: those of people who need a service like yours in your area. You can buy a local SEO review on its own.',
        },
        {
          nombre: 'Google Business Profile',
          texto:
            'We work on your Google Business Profile, the listing through which your business presents itself in searches.',
        },
      ],
      paraQuien:
        'For businesses in Jersey that do good work but are hardly ever discovered. If few people find you today, we look at visibility first.',
      como:
        'Before we start, we agree which action has value for your business and what happens today. We review those results alongside the cost and the channels that generated them, where their source can be identified.',
      preguntas: [
        {
          pregunta: 'If my budget is limited, do I start with visibility?',
          respuesta:
            'If hardly anyone discovers you, yes: we look at visibility first. If you already get visits but few enquiries, it is better to start elsewhere.',
        },
        {
          pregunta: 'How will I know whether SEO is working?',
          respuesta:
            'We first agree which action has value for your business and what happens today. Then we review those results alongside the cost and the channels that generated them, where their source can be identified.',
        },
        {
          pregunta: 'Can I ask for just a local SEO review?',
          respuesta:
            'Yes. A local SEO review is one of the jobs you can buy separately. If it shares a goal with other pieces, we can prepare them together.',
        },
      ],
      afines: ['web', 'redes'],
    },
    {
      id: 'redes',
      slug: 'social-media-and-ads',
      pilar: 1,
      nombre: 'Social media and ads',
      titulo: 'Social media management and ads in Jersey | Optimyze',
      descripcion:
        'Social media management, posting calendars and paid campaigns on Google, Instagram and Facebook for businesses in Jersey.',
      h1: 'Social media management and advertising in Jersey',
      realce: ['Social media'],
      entrada:
        'We plan and manage social media for businesses in Jersey, along with paid campaigns on Google and on social networks. We choose the channels to suit the audience and the budget.',
      resumen:
        'We plan and manage social media and paid campaigns on Google, Instagram and Facebook.',
      partes: [
        {
          nombre: 'Management and calendar',
          texto:
            'We plan and manage your social media and prepare the posting calendars.',
        },
        {
          nombre: 'Google campaigns',
          texto:
            'We plan paid campaigns on Google, to reach people who are searching for what you offer.',
        },
        {
          nombre: 'Instagram and Facebook campaigns',
          texto:
            'We plan paid campaigns on networks such as Instagram or Facebook. Not every channel suits every business: we choose according to your audience and your budget.',
        },
      ],
      paraQuien:
        'For businesses in Jersey that want to make their service known through social media or adverts, and need someone to plan it with care.',
      como:
        'We start by understanding what you want to achieve and what materials you already have. Then we propose where to publish, what to produce and how to judge the result.',
      preguntas: [
        {
          pregunta: 'Can I buy just the social media management or just one campaign?',
          respuesta:
            'Yes. Both social media management and a campaign can be bought separately. If several pieces share the same goal, we prepare them as a single project.',
        },
        {
          pregunta: 'I already have photos and videos. Can you use them?',
          respuesta:
            'Yes. We go through the material with you and see what can be edited, reused or improved. We can also produce whatever is missing.',
        },
        {
          pregunta: 'How do I know whether a campaign is working?',
          respuesta:
            'Before we start, we agree which action has value for your business. We review the results alongside the cost and the channel that generated them, where the source can be identified.',
        },
      ],
      afines: ['foto-video', 'seo'],
    },
    {
      id: 'foto-video',
      slug: 'photography-and-video',
      pilar: 2,
      nombre: 'Photography and video',
      titulo: 'Commercial photography and video in Jersey | Optimyze',
      descripcion:
        'Commercial photography, video, reels and pieces for adverts, with a script, for businesses in Jersey. Show the quality of your work before people buy.',
      h1: 'Commercial photography and video in Jersey',
      realce: ['photography'],
      entrada:
        'This service answers another question: can someone see the quality of your work before they buy from you? We create and edit photography and video for businesses in Jersey.',
      resumen:
        'We create and edit commercial photography, video, reels and pieces for adverts, with a script.',
      partes: [
        {
          nombre: 'Commercial photography',
          texto:
            'We create and edit commercial photography. A photo can show the finish of a job before the customer hires you.',
        },
        {
          nombre: 'Video and reels',
          texto:
            'We create and edit video and reels. A video can explain a decision customers often ask about.',
        },
        {
          nombre: 'Pieces for adverts',
          texto:
            'We prepare pieces for adverts and adapt the material to the website, social media or the campaign where it will be used.',
        },
        {
          nombre: 'Script',
          texto:
            'We prepare the script and tell the story, so that each piece has a clear purpose.',
        },
      ],
      paraQuien:
        'For businesses in Jersey whose work is easier to understand by seeing it than by reading about it, and who want to show its quality with their own images.',
      como:
        'We start by understanding what you want to achieve and what materials you already have. Then we propose what to produce, where to use it and how to judge the result.',
      preguntas: [
        {
          pregunta: 'I have old photos and videos. Are they any use?',
          respuesta:
            'Possibly. We go through the material with you and see what can be edited, reused or improved. We also produce whatever is missing.',
        },
        {
          pregunta: 'Can I order just a photo shoot or a video edit?',
          respuesta:
            'Yes. A photo shoot or a video edit can be bought separately. If several pieces share the same goal, we prepare them as a single project.',
        },
      ],
      afines: ['redes', 'marca'],
    },
    {
      id: 'web',
      slug: 'web-design',
      pilar: 3,
      nombre: 'Web design',
      titulo: 'Web design and campaign pages in Jersey | Optimyze',
      descripcion:
        'Websites and campaign pages with one clear action, sales follow-up, measurement and technical support for businesses in Jersey. Email us.',
      h1: 'Web design for businesses in Jersey',
      realce: ['Web design'],
      entrada:
        'This service answers the last question: when someone is interested, is it easy for them to enquire, buy and come back? We design websites for businesses in Jersey with that path in mind.',
      resumen:
        'We design websites and campaign pages with one clear action and review the path to the enquiry.',
      partes: [
        {
          nombre: 'Websites and campaign pages',
          texto: 'We design websites and campaign pages with one clear action.',
        },
        {
          nombre: 'Path to the enquiry',
          texto: 'We review the path to the call, the booking or the purchase.',
        },
        {
          nombre: 'Follow-up and email',
          texto:
            'We can set up sales follow-up and email campaigns for customers who want to receive them.',
        },
        {
          nombre: 'Measurement',
          texto:
            'We agree which result to measure and use that information to adjust the next campaign.',
        },
        {
          nombre: 'Technical support',
          ancla: 'technical-support',
          texto:
            'If enquiries are coming in but your team loses time searching for messages or copying data, we can connect the website to your diary or to a customer relationship management (CRM) system, automate a task or build a bespoke application. We look at what information is needed, who can access it and where it is stored.',
        },
      ],
      paraQuien:
        'For businesses in Jersey that want people who show an interest in their service to find it easy to enquire, buy and come back.',
      como:
        'We start by understanding what you want to achieve. We work with software specialists when a project needs a website, an integration or a tool of its own.',
      preguntas: [
        {
          pregunta: 'I already have a website. Can you work with it?',
          respuesta:
            'Yes. We go through what you already have with you and see what can be edited, reused or improved. We can also produce whatever is missing.',
        },
        {
          pregunta: 'Can you also help with systems or privacy?',
          respuesta:
            'Yes. We can review the steps an enquiry follows, connect the tools your team uses and agree how access and the storage of information are handled.',
        },
        {
          pregunta: 'How will I know whether the website is working?',
          respuesta:
            'Before we start, we agree which action has value for your business and what happens today. We review those results alongside the cost and the channels that generated them, where their source can be identified.',
        },
      ],
      afines: ['seo', 'marca'],
    },
  ],
} satisfies ContenidoServicios;
