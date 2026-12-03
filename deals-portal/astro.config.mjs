// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  security: { checkOrigin: false },
  base: '/',
  site: process.env.SITE_URL || 'https://promoradar.store',
  trailingSlash: 'ignore',
  vite: {
    plugins: [tailwindcss()]
  }
});
