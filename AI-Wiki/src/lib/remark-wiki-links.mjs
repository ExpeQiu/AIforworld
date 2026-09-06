/**
 * Rehype 插件：将 [[slug]] Obsidian 双向链接语法转换为内部超链接
 * 需要配合 astro.config.mjs 的 rehypePlugins 注入 SLUG_SECTION_MAP
 */
export function remarkWikiLinks(slugSectionMap) {
  return (tree) => {
    visitText(tree, (node, index, parent) => {
      if (!parent || index == null) return;
      const regex = /\[\[([^\]]+)\]\]/g;
      let match;
      const parts = [];
      let lastIndex = 0;
      let modified = false;

      while ((match = regex.exec(node.value)) !== null) {
        if (match.index > lastIndex) {
          parts.push({ type: 'text', value: node.value.slice(lastIndex, match.index) });
        }
        const raw = match[1];
        const [slug, displayText] = raw.includes('|')
          ? raw.split('|')
          : [raw, raw];

        const section = slugSectionMap[slug.trim()];
        const display = (displayText || slug).trim();

        if (section) {
          parts.push({
            type: 'html',
            value: `<a href="/${section}/${slug.trim()}/" class="wiki-link">${display}</a>`,
          });
          modified = true;
        } else {
          // 未找到 slug，保持原样
          parts.push({ type: 'text', value: match[0] });
        }
        lastIndex = match.index + match[0].length;
      }

      if (!modified) return;
      if (lastIndex < node.value.length) {
        parts.push({ type: 'text', value: node.value.slice(lastIndex) });
      }

      parent.children.splice(index, 1, ...parts);
    });
  };
}

function visitText(node, visitor) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'text' && node.value.includes('[[')) {
    visitor(node);
  }
  if (Array.isArray(node.children)) {
    node.children.forEach((child, index, parent) => {
      visitText(child, visitor);
    });
  }
}
