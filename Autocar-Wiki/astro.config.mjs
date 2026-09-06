// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

/** 渲染时移除正文 ## FAQ，避免与 FAQBlock 重复 */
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

const site = process.env.SITE_URL || 'https://autocar.aiforworld.cn';

/** @type {import('astro').AstroUserConfig} */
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
