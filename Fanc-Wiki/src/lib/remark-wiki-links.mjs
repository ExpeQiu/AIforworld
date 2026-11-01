/**
 * remark 插件：把正文里的 [[slug]] Obsidian 双向链接语法渲染成站内超链接。
 *
 * 背景（2026-11-02）：Fanc-Wiki 此前没有 wikilink 渲染器，
 * 正文里所有 [[slug]] 都以字面文本出现在页面上（实测 25 处 / 4 页），
 * 其中 17 处目标真实存在的链接同样显示为裸标记。
 *
 * 当轮已把这 25 处 [[...]] 全量改写为站内绝对路由（/section/slug/），
 * 与本库其余站点来源页的写法一致，content 现已无 [[...]] 残留。
 * 本插件保留为**回归安全网**：日后若再有人按 [[slug]] 习惯写新页，
 * 构建时自动渲染成链接，不会再退化成字面文本；目标不存在时保持原样、
 * 绝不产出 404 链接。
 *
 * 与 AI-Wiki（src/lib/remark-wiki-links.mjs）同思路，差异：
 *  1) AI-Wiki 走 rehype（hast），本插件走 remark（mdast），与 Fanc 现有 remarkStripFaq 同层；
 *  2) slug→{section,title} 映射由 content/ 实时扫描生成，不手工维护（见 slug-section-map.js）；
 *  3) 目标 slug 不存在时原样保留文本，绝不产出 404 链接。
 *  4) 链接文字优先取 [[slug|自定义文字]]，其次取目标页 title，最后退回 slug。
 *
 * 语法：[[slug]] 或 [[slug|显示文本]]
 */
export function remarkWikiLinks(slugSectionMap) {
  return (tree) => {
    visit(tree, (node, index, parent) => {
      if (node.type !== 'text' || !node.value.includes('[[')) return;
      if (!parent || index == null) return;
      const parts = splitWikiLinks(node.value, slugSectionMap);
      if (!parts) return;
      // 用兄弟节点替换当前 text 节点，避免把 text 变成 paragraph 造成嵌套非法结构
      parent.children.splice(index, 1, ...parts);
    });
  };
}

/**
 * 把一段文本切成 mdast 子节点序列。
 * 返回 null 表示这段文本里没有可渲染的链接，调用方应保持原样。
 */
function splitWikiLinks(value, slugSectionMap) {
  const regex = /\[\[([^\]]+)\]\]/g;
  const out = [];
  let lastIndex = 0;
  let matched = false;
  let match;

  while ((match = regex.exec(value)) !== null) {
    const raw = match[1];
    const pipe = raw.indexOf('|');
    const slug = (pipe >= 0 ? raw.slice(0, pipe) : raw).trim();
    const explicit = pipe >= 0 ? raw.slice(pipe + 1).trim() : '';
    const entry = slugSectionMap[slug];

    // 目标不存在：保留原始字面文本，不生成链接（避免 404）
    if (!entry) continue;

    // 链接文字优先级：[[slug|自定义文字]] > 页面 title > slug
    const display = explicit || entry.title || slug;
    const section = entry.section;

    if (match.index > lastIndex) {
      out.push({ type: 'text', value: value.slice(lastIndex, match.index) });
    }
    out.push({
      type: 'link',
      url: '/' + section + '/' + slug + '/',
      title: null,
      data: { hProperties: { className: 'wiki-link' } },
      children: [{ type: 'text', value: display }],
    });
    lastIndex = match.index + match[0].length;
    matched = true;
  }

  if (!matched) return null;
  if (lastIndex < value.length) {
    out.push({ type: 'text', value: value.slice(lastIndex) });
  }
  return out;
}

function visit(node, visitor, index = null, parent = null) {
  if (!node || typeof node !== 'object') return;
  visitor(node, index, parent);
  if (Array.isArray(node.children)) {
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      visit(child, visitor, i, node);
    }
  }
}
