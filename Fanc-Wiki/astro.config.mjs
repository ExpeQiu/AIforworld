// @ts-nocheck
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { remarkWikiLinks } from './src/lib/remark-wiki-links.mjs';
import { SLUG_SECTION_MAP } from './src/lib/slug-section-map.js';

function remarkStripFaq() {
  return (tree) => {
    const idx = tree.children.findIndex(
      (node) =>
        node.type === 'heading' &&
        node.depth === 2 &&
        node.children?.[0]?.type === 'text' &&
        /^faq$/i.test(String(node.children[0].value).trim()),
    );
    if (idx !== -1) {
      tree.children = tree.children.slice(0, idx);
    }
  };
}

const site = process.env.SITE_URL || 'https://fanc.aiforworld.cn';

export default defineConfig({
  site,
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkStripFaq, [remarkWikiLinks, SLUG_SECTION_MAP]],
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
