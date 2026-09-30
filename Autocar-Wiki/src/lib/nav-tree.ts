import type { CollectionEntry } from 'astro:content';
import {
  DOMAIN_LABELS,
  TOPIC_DOMAINS,
  TYPE_LABELS,
  filterProductZonePages,
  pageUrl,
} from './wiki';

export type NavItem = {
  title: string;
  href: string;
};

export type NavSection = {
  id: string;
  label: string;
  href?: string;
  items: NavItem[];
};

export function buildNavSections(pages: CollectionEntry<'wiki'>[]): NavSection[] {
  const published = pages
    .filter((p) => p.data.geo_publish !== false)
    .sort((a, b) => a.data.title.localeCompare(b.data.title, 'zh-CN'));

  const byType = (type: string) =>
    published
      .filter((p) => p.data.type === type)
      .map((p) => ({
        title: p.data.title,
        href: pageUrl(p.data.type, p.data.slug),
      }));

  // 产品专区导航仅品牌 + 车型；域内具名技术产品归技术域
  const productNavItems = filterProductZonePages(published).map((p) => ({
      title: p.data.title,
      href: pageUrl(p.data.type, p.data.slug),
    }));

  return [
    {
      id: 'topics',
      label: TYPE_LABELS.topic,
      href: '/topics/tech-battery/',
      items: Object.entries(TOPIC_DOMAINS).map(([slug, domain]) => ({
        title: DOMAIN_LABELS[domain],
        href: `/topics/${slug}/`,
      })),
    },
    {
      id: 'concepts',
      label: TYPE_LABELS.concept,
      href: '/concepts/',
      items: byType('concept'),
    },
    {
      id: 'products',
      label: TYPE_LABELS.product,
      href: '/products/',
      items: productNavItems,
    },
    {
      id: 'guides',
      label: TYPE_LABELS.guide,
      href: '/guides/',
      items: byType('guide'),
    },
    {
      id: 'compare',
      label: TYPE_LABELS.compare,
      href: '/compare/',
      items: byType('compare'),
    },
    {
      id: 'glossary',
      label: TYPE_LABELS.glossary,
      href: '/glossary/',
      items: byType('glossary'),
    },
    {
      id: 'threads',
      label: TYPE_LABELS.thread,
      href: '/threads/',
      items: byType('thread'),
    },
  ].filter((s) => s.items.length > 0 || s.href);
}

export function isNavActive(href: string, currentPath: string): boolean {
  const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`);
  const h = norm(href);
  const c = norm(currentPath);
  if (h === c) return true;
  if (h !== '/' && c.startsWith(h) && h.split('/').filter(Boolean).length >= 2) {
    return true;
  }
  return false;
}

export function sectionIsActive(section: NavSection, currentPath: string): boolean {
  if (section.href && isNavActive(section.href, currentPath)) return true;
  return section.items.some((item) => isNavActive(item.href, currentPath));
}
