import type { CollectionEntry } from 'astro:content';
import { DOMAIN_LABELS, TOPIC_DOMAINS, TYPE_LABELS, filterAssetPages, pageUrl } from './wiki';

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

  const assetNavItems = filterAssetPages(published).map((p) => ({
    title: p.data.title,
    href: pageUrl(p.data.type, p.data.slug),
  }));

  return [
    {
      id: 'topics',
      label: TYPE_LABELS.topic,
      href: '/topics/macro-growth/',
      items: Object.keys(TOPIC_DOMAINS).map((slug) => ({
        title: DOMAIN_LABELS[TOPIC_DOMAINS[slug]],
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
      id: 'assets',
      label: TYPE_LABELS.asset,
      href: '/assets/',
      items: assetNavItems,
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
  const norm = (p: string) => (p.slice(-1) === '/' ? p : `${p}/`);
  const h = norm(href);
  const c = norm(currentPath);
  if (h === c) return true;
  if (h !== '/' && c.slice(0, h.length) === h && h.split('/').filter(Boolean).length >= 2) {
    return true;
  }
  return false;
}

export function sectionIsActive(section: NavSection, currentPath: string): boolean {
  if (section.href && isNavActive(section.href, currentPath)) return true;
  return section.items.some((item) => isNavActive(item.href, currentPath));
}
