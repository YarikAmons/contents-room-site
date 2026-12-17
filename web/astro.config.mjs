import { defineConfig } from 'astro/config';

// Статичний сайт: Cloudflare Pages збирає його заново після кожної публікації в адмінці.
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
});
