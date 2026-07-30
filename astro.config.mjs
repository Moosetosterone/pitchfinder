import { defineConfig } from 'astro/config';

// TODO: set to the real production domain before launch (needed for sitemap + canonical URLs)
export default defineConfig({
  site: 'https://example.com',
  server: {
    host: true,
    port: 5000,
  },
  vite: {
    server: {
      allowedHosts: true,
    },
  },
});
