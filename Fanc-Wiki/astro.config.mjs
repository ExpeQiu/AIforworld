// @ts-nocheck
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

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
    remarkPlugins: [remarkStripFaq],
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
