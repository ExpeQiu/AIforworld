#!/usr/bin/env node
/**
 * Vault 资料对照导入（显式操作，不参与 build）。
 * 推荐路径：Vault → CMS 导入审核 → cmsai export → Wiki 构建。
 * 本命令默认 --dry-run，写出变更摘要；--apply 才写入 content/。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import {
  transformWikilinks,
  resolveSlug,
  folderForType,
  DIR_TO_DEFAULT_TYPE,
  slugMap,
} from './transform-markdown.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MANIFEST_NAME = '.vault-manifest.json';

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return {};
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) {
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      env[m[1].trim()] = v;
    }
  }
  return env;
}

function parseArgs(argv) {
  const out = { apply: false, prune: false, overwrite: false, dryRun: true };
  for (const a of argv) {
    if (a === '--apply') {
      out.apply = true;
      out.dryRun = false;
    } else if (a === '--dry-run') {
      out.dryRun = true;
      out.apply = false;
    } else if (a === '--prune') {
      out.prune = true;
    } else if (a === '--overwrite') {
      out.overwrite = true;
    } else if (a === '--help' || a === '-h') {
      console.log(`用法: node scripts/sync-from-document.mjs [--dry-run|--apply] [--prune] [--overwrite]
  --dry-run    只打印变更摘要（默认）
  --apply      写入 content/
  --prune      删除上一份 vault manifest 中且本次不再出现的文件
  --overwrite  覆盖 CMS 已管理或来源冲突的同 slug 文件
环境变量 DOCUMENT_WIKI_ROOT 指向本机 Vault，普通构建不需要。`);
      process.exit(0);
    } else {
      console.error(`[sync] 未知参数 ${a}`);
      process.exit(2);
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const env = { ...loadEnv(), ...process.env };
const DOCUMENT_WIKI_ROOT = env.DOCUMENT_WIKI_ROOT;
const CONTENT_DIR = path.join(ROOT, 'content');
const LOG_DIR = path.join(__dirname, 'logs');
const MANIFEST_PATH = path.join(CONTENT_DIR, MANIFEST_NAME);

const SCAN_DIRS = ['概念', '产品', '对比', '指南', '主题'];

if (!DOCUMENT_WIKI_ROOT || !fs.existsSync(DOCUMENT_WIKI_ROOT)) {
  console.error(`[sync] DOCUMENT_WIKI_ROOT 无效: ${DOCUMENT_WIKI_ROOT || '(未设置)'}
请在本机 .env 配置 Vault 路径。Wiki 构建不依赖 Vault；正式内容请走 CMS 导出。`);
  process.exit(1);
}

fs.mkdirSync(LOG_DIR, { recursive: true });
const logFile = path.join(LOG_DIR, `sync-${new Date().toISOString().slice(0, 10)}.log`);

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(logFile, `${line}\n`);
}

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function safeMatter(raw) {
  try {
    return matter(raw);
  } catch {
    return null;
  }
}

function readManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return { files: {} };
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch {
    return { files: {} };
  }
}

function walkExistingMarkdown(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name.startsWith('._')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkExistingMarkdown(full, acc);
    else if (entry.name.endsWith('.md')) acc.push(full);
  }
  return acc;
}

function buildSlugIndex() {
  const index = { ...slugMap };
  for (const dir of SCAN_DIRS) {
    const dirPath = path.join(DOCUMENT_WIKI_ROOT, dir);
    if (!fs.existsSync(dirPath)) continue;
    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith('.md') || file === 'index.md') continue;
      const raw = fs.readFileSync(path.join(dirPath, file), 'utf8');
      const parsed = safeMatter(raw);
      if (!parsed) continue;
      const { data } = parsed;
      const base = file.replace(/\.md$/, '');
      const type = data.type || DIR_TO_DEFAULT_TYPE[dir] || 'concept';
      const slug = resolveSlug(data, base);
      const entry = { slug, type };
      index[base] = entry;
      if (data.title) index[String(data.title)] = entry;
      if (data.slug) index[String(data.slug)] = entry;
    }
  }
  return index;
}

function collectPages(slugIndex) {
  const pages = [];
  let skipped = 0;
  let warnings = 0;

  for (const dir of SCAN_DIRS) {
    const dirPath = path.join(DOCUMENT_WIKI_ROOT, dir);
    if (!fs.existsSync(dirPath)) {
      log(`[skip] 目录不存在: ${dir}`);
      continue;
    }

    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith('.md') || file === 'index.md') continue;
      const raw = fs.readFileSync(path.join(dirPath, file), 'utf8');
      const parsed = safeMatter(raw);
      if (!parsed) {
        warnings++;
        log(`[warn] ${dir}/${file} frontmatter 解析失败，跳过`);
        continue;
      }
      const { data, content } = parsed;
      const base = file.replace(/\.md$/, '');

      if (data.geo_publish !== true) {
        skipped++;
        continue;
      }
      if (data.confidence === 'low') {
        skipped++;
        log(`[skip] ${dir}/${file} confidence=low`);
        continue;
      }

      const type = data.type || DIR_TO_DEFAULT_TYPE[dir] || 'concept';
      const slug = resolveSlug(data, base);
      const folder = folderForType(type);
      const body = transformWikilinks(content, slugIndex);
      const frontmatter = {
        title: data.title || base,
        slug,
        type,
        domain: data.domain || 'fundamentals',
        core_takeaway: data.core_takeaway || '',
        last_updated: data.last_updated || data.updated || new Date().toISOString().slice(0, 10),
        geo_publish: true,
        schema_type: data.schema_type || (type === 'compare' || type === 'guide' ? 'FAQPage' : 'TechArticle'),
        ...(data.related ? { related: data.related } : {}),
        ...(data.tags ? { tags: data.tags } : {}),
        ...(data.applicable_series ? { applicable_series: data.applicable_series } : {}),
        ...(data.confidence ? { confidence: data.confidence } : {}),
        ...(data.sources ? { sources: data.sources } : {}),
      };

      if (!frontmatter.core_takeaway) {
        warnings++;
        log(`[warn] ${dir}/${file} 缺少 core_takeaway`);
      }

      const serialized = matter.stringify(body, frontmatter);
      pages.push({
        dir,
        file,
        folder,
        slug,
        rel: `${folder}/${slug}.md`,
        serialized,
        hash: sha256(serialized),
        sourcePath: `${dir}/${file}`,
      });
    }
  }

  return { pages, skipped, warnings };
}

function cmsManaged(rel, contentRoot) {
  const cmsManifestPath = path.join(contentRoot, '.cms-manifest.json');
  if (!fs.existsSync(cmsManifestPath)) return false;
  try {
    const man = JSON.parse(fs.readFileSync(cmsManifestPath, 'utf8'));
    return Boolean(man.files?.[rel] || (Array.isArray(man.files) && man.files.some((f) => f.rel === rel)));
  } catch {
    return false;
  }
}

function sync() {
  log('推荐路径: Vault → CMS 导入审核 → export → Wiki 构建。本命令直接对照写入 content/，须显式 --apply。');
  const slugIndex = buildSlugIndex();
  const { pages, skipped, warnings } = collectPages(slugIndex);
  const incoming = new Map(pages.map((p) => [p.rel, p]));
  const vaultManifest = readManifest();
  const existingFiles = walkExistingMarkdown(CONTENT_DIR).map((full) => path.relative(CONTENT_DIR, full).replace(/\\/g, '/'));

  const added = [];
  const updated = [];
  const unchanged = [];
  const conflicts = [];
  const extraVault = [];

  for (const page of pages) {
    const full = path.join(CONTENT_DIR, page.rel);
    if (!fs.existsSync(full)) {
      added.push(page);
      continue;
    }
    const current = fs.readFileSync(full, 'utf8');
    if (sha256(current) === page.hash) {
      unchanged.push(page);
      continue;
    }
    const fromVault = Boolean(vaultManifest.files?.[page.rel]);
    const fromCms = cmsManaged(page.rel, CONTENT_DIR);
    if ((fromCms || !fromVault) && !args.overwrite) {
      conflicts.push(page);
      log(`[conflict] ${page.rel} 已存在且非本 Vault 清单文件（CMS/手工）。加 --overwrite 才覆盖。`);
      continue;
    }
    updated.push(page);
  }

  for (const rel of Object.keys(vaultManifest.files || {})) {
    if (!incoming.has(rel) && existingFiles.includes(rel)) extraVault.push(rel);
  }

  log(`摘要: 新增 ${added.length} 更新 ${updated.length} 不变 ${unchanged.length} 冲突 ${conflicts.length} 可清理 ${extraVault.length} 跳过 ${skipped} 警告 ${warnings}`);
  for (const p of added) log(`[add] ${p.sourcePath} -> ${p.rel}`);
  for (const p of updated) log(`[update] ${p.sourcePath} -> ${p.rel}`);
  for (const rel of extraVault) log(`[stale] ${rel}`);

  if (conflicts.length && args.apply) {
    log(`[abort] 存在 ${conflicts.length} 处冲突，未写入。查看摘要或加 --overwrite。`);
    process.exitCode = 2;
    return;
  }

  if (!args.apply) {
    log('[dry-run] 未写入。确认后执行 npm run sync:apply');
    return;
  }

  for (const page of [...added, ...updated]) {
    const outPath = path.join(CONTENT_DIR, page.rel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, page.serialized, 'utf8');
    log(`[write] ${page.rel}`);
  }

  const nextFiles = {};
  for (const page of pages) {
    if (conflicts.some((c) => c.rel === page.rel)) continue;
    nextFiles[page.rel] = { source: 'vault', source_path: page.sourcePath, sha256: page.hash };
  }

  if (args.prune) {
    for (const rel of extraVault) {
      fs.unlinkSync(path.join(CONTENT_DIR, rel));
      log(`[prune] ${rel}`);
    }
  } else if (extraVault.length) {
    log(`[skip-prune] ${extraVault.length} 个旧 Vault 文件仍在，使用 --prune 删除`);
  }

  fs.mkdirSync(CONTENT_DIR, { recursive: true });
  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify({ source: 'vault', updatedAt: new Date().toISOString(), files: nextFiles }, null, 2),
    'utf8'
  );
  log(`完成: 写入 ${added.length + updated.length} 页, 跳过 ${skipped} 页, 警告 ${warnings} 条`);
}

sync();
