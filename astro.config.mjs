// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Dominio de producción: de aquí salen canonical, hreflang y sitemap. Se cambia en este único sitio.
  // Si vuelve a ser example.com, `pnpm check:release --strict` falla. Las vistas previas (PUBLIC_URL_VISTA_PREVIA)
  // siguen usando su propia URL para la imagen social.
  site: 'https://optimyze.pro',
  trailingSlash: 'always',
  // Astro 7 quita por defecto los espacios entre elementos en líneas distintas; true = reglas de HTML.
  compressHTML: true,
  devToolbar: { enabled: false },
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    {
      name: 'seguimiento-en-vista-previa',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          if (command === 'dev') injectRoute({ pattern: '/lab', entrypoint: './src/universo/Laboratorio.astro' });
          if (command === 'dev' || process.env.PUBLIC_URL_VISTA_PREVIA) {
            injectRoute({ pattern: '/es/seguimiento', entrypoint: './src/seguimiento/Seguimiento.astro' });
          }
        },
      },
    },
    sitemap({
      filter: (pagina) => new URL(pagina).pathname !== '/es/seguimiento/',
      i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } },
    }),
  ],
});
