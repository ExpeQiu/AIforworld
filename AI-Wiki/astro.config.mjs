// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { remarkStripFaqSection } from './src/lib/remark-strip-faq.mjs';
import { remarkWikiLinks } from './src/lib/remark-wiki-links.mjs';
import { SLUG_SECTION_MAP, ALIAS_SLUG_MAP } from './src/lib/slug-section-map.js';

const site = process.env.SITE_URL || 'https://aiwiki.aiforworld.cn';

/** @type {import('astro').AstroUserConfig} */
export default defineConfig({
  site,
  trailingSlash: 'always',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkStripFaqSection],
      rehypePlugins: [
        [remarkWikiLinks, SLUG_SECTION_MAP, ALIAS_SLUG_MAP],
      ],
    }),
    shikiConfig: {
      theme: 'github-dark',
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/search/'),
    }),
  ],
});
