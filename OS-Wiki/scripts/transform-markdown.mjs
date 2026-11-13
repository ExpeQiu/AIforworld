import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import slugMap from './slug-map.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {Record<string, string>} */
const TYPE_TO_FOLDER = {
  concept: 'concepts',
  framework: 'frameworks',
  playbook: 'playbooks',
  case: 'cases',
  person: 'people',
  thread: 'threads',
  topic: 'topics',
  glossary: 'glossary',
};

/** @type {Record<string, string>} */
const DIR_TO_DEFAULT_TYPE = {
  概念: 'concept',
  产品: 'product',
  对比: 'compare',
  指南: 'guide',
  主题: 'thread',
};

/**
 * @param {string} body
 * @param {Record<string, { slug: string, type: string } | string>} slugIndex name -> slug 或 {slug,type}
 */
export function transformWikilinks(body, slugIndex) {
  return body.replace(/\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, (_match, rawName, alias) => {
    const name = rawName.trim();
    const entry = slugIndex[name] || slugMap[name];
    if (!entry) {
      return alias || name;
    }
    const slug = typeof entry === 'string' ? entry : entry.slug;
    const type = typeof entry === 'string' ? 'concept' : entry.type || 'concept';
    const folder = TYPE_TO_FOLDER[type] || 'concepts';
    return `[${alias || name}](/${folder}/${slug}/)`;
  });
}

/**
 * @param {Record<string, unknown>} data
 */
export function resolveSlug(data, fileBaseName) {
  if (data.slug && typeof data.slug === 'string') return data.slug;
  if (slugMap[fileBaseName]) return slugMap[fileBaseName];
  return fileBaseName
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fff]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * @param {string} type
 */
export function folderForType(type) {
  return TYPE_TO_FOLDER[type] || 'concepts';
}

export { TYPE_TO_FOLDER, DIR_TO_DEFAULT_TYPE, slugMap };
