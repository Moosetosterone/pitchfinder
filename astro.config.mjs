import { defineConfig } from 'astro/config';

// TODO: set to the real production domain before launch (needed for sitemap + canonical URLs)
export default defineConfig({
  site: 'https://example.com',
  server: {
    host: '0.0.0.0',
    port: 5000,
    allowedHosts: ['.replit.dev', '.repl.co'],
  },
});
