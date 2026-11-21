/**
 * Rehype 插件：将 Obsidian 双向链接语法转换为内部超链接。
 *
 * 支持的写法：
 *   [[slug]]                       裸 slug（需在 SLUG_SECTION_MAP 中）
 *   [[slug|显示文字]]               裸 slug + 自定义文字
 *   [[PFwiki/AI-wiki/<栏目>/<slug>]]  带路径的 slug
 *   [[PFwiki/AI-wiki/<栏目>/<slug>|显示文字]]
 *   [[旧标题]]                      旧标题别名（ALIAS_SLUG_MAP，来自 scripts/slug-map.json）
 *   [[wiki/概念/旧标题]]             旧 vault 路径（取末段再按别名解析）
 *
 * 来源引用（[[来源：xxx]] / [[来源:xxx]]）不是站内页面，渲染成纯文本而不是链接。
 */
export function remarkWikiLinks(slugSectionMap, aliasSlugMap = {}) {
  const aliases = aliasSlugMap || {};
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
        const [target, displayText] = raw.includes('|') ? raw.split('|') : [raw, raw];
        const trimmed = target.trim();
        const display = (displayText || target).trim();

        const resolved = resolveTarget(trimmed, slugSectionMap, aliases);
        if (resolved) {
          parts.push({
            type: 'html',
            value: '<a href="/' + resolved.section + '/' + resolved.slug + '/" class="wiki-link">' + escapeHtml(display) + '</a>',
          });
          modified = true;
        } else if (isSourceRef(trimmed)) {
          // 来源引用：渲染成纯文本，避免页面上出现原始 [[...]] 标记
          parts.push({ type: 'text', value: display });
          modified = true;
        } else {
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

function resolveTarget(target, slugSectionMap, aliases) {
  if (!target) return null;

  // PFwiki/AI-wiki/<栏目>/<slug> 或 <栏目>/<slug>
  const pathMatch = target.match(/^(?:PFwiki\/AI-wiki\/)?(concepts|guides|products|compare|threads|topics|glossary)\/([a-z0-9-]+)$/);
  if (pathMatch) {
    const section = pathMatch[1];
    const slug = pathMatch[2];
    if (slugSectionMap[slug] === section) return { section, slug };
    return null;
  }

  // 裸 slug
  if (slugSectionMap[target]) {
    return { section: slugSectionMap[target], slug: target };
  }

  // 旧标题别名（[[Harness工程]]、[[RAG]]）
  if (aliases[target] && slugSectionMap[aliases[target]]) {
    return { section: slugSectionMap[aliases[target]], slug: aliases[target] };
  }

  // 旧 vault 路径（[[wiki/概念/Harness工程]]）：取末段再按别名解析
  if (target.includes('/')) {
    const base = target.split('/').filter(Boolean).pop();
    if (base && aliases[base] && slugSectionMap[aliases[base]]) {
      return { section: slugSectionMap[aliases[base]], slug: aliases[base] };
    }
  }

  return null;
}

function isSourceRef(target) {
  return /^(来源|source)\s*[:：]/i.test(target);
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
