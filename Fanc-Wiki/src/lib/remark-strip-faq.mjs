/**
 * remark 插件：渲染时去掉 ## FAQ 及之后内容。
 * entry.body 仍保留原文，供 parseFaqs / JSON-LD / FAQBlock 使用。
 */
export function remarkStripFaqSection() {
  return (tree) => {
    const children = tree.children;
    if (!Array.isArray(children)) return;
    const idx = children.findIndex((node) => {
      if (node.type !== 'heading' || node.depth !== 2) return false;
      const text = (node.children || [])
        .map((c) => c.value ?? '')
        .join('')
        .trim();
      return /^FAQ$/i.test(text);
    });
    if (idx >= 0) tree.children = children.slice(0, idx);
  };
}
