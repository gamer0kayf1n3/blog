// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  output: 'server', // or 'hybrid' if some pages are still static
  vite: {
    server: {
      watch: {
        usePolling: true, // Forces file polling
      },
    },
  },
});