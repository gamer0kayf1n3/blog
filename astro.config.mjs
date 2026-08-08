// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
// https://astro.build/config
export default defineConfig({
  // or 'hybrid' if some pages are still static
  output: 'server',

  vite: {
    server: {
      watch: {
        usePolling: true, // Forces file polling
      },
    },
  },

  adapter: node({
    mode: 'standalone',
  }),

  integrations: [react()],
});