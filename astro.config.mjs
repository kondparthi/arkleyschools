// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// NOTE: update `site` to the final production domain before launch.
// It is used for canonical URLs, Open Graph tags, and the sitemap.
export default defineConfig({
  site: 'https://arkleyschools.com',
  integrations: [sitemap()],
});
