#!/usr/bin/env node
/**
 * Autocar Wiki MCP（Streamable HTTP，无状态 JSON 响应）。
 * 工具：pages_list / pages_get / pages_export
 * 读取本仓库 content/ 下的 Markdown。
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const HOST = process.env.AUTOCAR_MCP_HOST || '127.0.0.1';
const PORT = Number(process.env.AUTOCAR_MCP_PORT || 8788);
const PATHNAME = process.env.AUTOCAR_MCP_PATH || '/mcp';

function log(event, fields) {
  console.error(`[autocar-mcp] ${event} ${JSON.stringify(fields)}`);
}

function walkMarkdown(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith('._') || name.startsWith('.')) continue;
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walkMarkdown(full, out);
    else if (name.endsWith('.md')) out.push(full);
  }
  return out;
}

function unquote(value) {
  const text = value.trim();
  if ((text.startsWith("'") && text.endsWith("'")) || (text.startsWith('"') && text.endsWith('"'))) {
    return text.slice(1, -1);
  }
  return text;
}

function parseFrontmatter(raw) {
  const data = {};
  let current = '';
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    if (line.startsWith('  - ') && current) {
      if (!Array.isArray(data[current])) data[current] = [];
      data[current].push(unquote(line.slice(4)));
      continue;
    }
    const sep = line.indexOf(':');
    if (sep <= 0) continue;
    const key = line.slice(0, sep).trim();
    const value = line.slice(sep + 1).trim();
    current = key;
    data[key] = value ? unquote(value) : [];
  }
  return data;
}

function splitPage(raw) {
  if (!raw.startsWith('---')) return { data: {}, body: raw };
  const end = raw.indexOf('\n---', 3);
  if (end < 0) return { data: {}, body: raw };
  return {
    data: parseFrontmatter(raw.slice(3, end)),
    body: raw.slice(end + 4).replace(/^\r?\n/, ''),
  };
}

function readPageFile(file) {
  let parsed;
  try {
    parsed = splitPage(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    log('skip', { file, err: String(err.message || err) });
    return null;
  }
  const data = parsed.data || {};
  const folder = path.basename(path.dirname(file));
  const slug = String(data.slug || path.basename(file, '.md')).trim();
  if (!slug) return null;
  return {
    slug,
    title: data.title || slug,
    type: data.type || folder,
    domain: data.domain || '',
    knowledge_status: data.knowledge_status || '',
    audience: 'public',
    public_visible: true,
    preview_path: `/${folder}/${slug}/`,
    core_takeaway: data.core_takeaway || '',
    layer: data.layer || '',
    related: data.related || [],
    equipped_with: data.equipped_with || [],
    related_to: data.related_to || [],
    claims: data.claims || [],
    body: parsed.content || '',
  };
}

function listPages() {
  return walkMarkdown(CONTENT)
    .map(readPageFile)
    .filter(Boolean)
    .map((page) => ({
      slug: page.slug,
      title: page.title,
      type: page.type,
      domain: page.domain,
    }));
}

function pagesList() {
  const items = listPages();
  return { module: 'pages-list', data_source: 'live', count: items.length, items };
}

function pagesGet(slug) {
  const target = String(slug || '').trim();
  const page = walkMarkdown(CONTENT).map(readPageFile).find((item) => item && item.slug === target);
  if (!page) return { module: 'pages-get', data_source: 'live', count: 0, item: null };
  return { module: 'pages-get', data_source: 'live', count: 1, item: page };
}

function pagesExport() {
  const pages = walkMarkdown(CONTENT).map(readPageFile).filter(Boolean);
  return {
    module: 'pages-export',
    data_source: 'live',
    publish_scope: 'public',
    count: pages.length,
    pages,
  };
}

const TOOLS = [
  {
    name: 'pages_list',
    description: '列出 Autocar Wiki 页面',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'pages_get',
    description: '按 slug 读取单页正文',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string' } },
      required: ['slug'],
    },
  },
  {
    name: 'pages_export',
    description: '导出页面正文，供知识库更新',
    inputSchema: { type: 'object', properties: {} },
  },
];

function toolResult(data) {
  return { content: [{ type: 'text', text: JSON.stringify(data) }], isError: false };
}

function callTool(params) {
  const name = String(params?.name || '');
  const args = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
  if (name === 'pages_list') return toolResult(pagesList());
  if (name === 'pages_get') return toolResult(pagesGet(String(args.slug || '')));
  if (name === 'pages_export') return toolResult(pagesExport());
  const error = new Error(`未知工具: ${name}`);
  error.code = -32602;
  throw error;
}

function handleMessage(message) {
  const method = message.method;
  if (method === 'initialize') {
    return {
      protocolVersion: '2025-03-26',
      capabilities: { tools: {} },
      serverInfo: { name: 'autocar-wiki', version: '0.1.0' },
    };
  }
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: TOOLS };
  if (method === 'tools/call') return callTool(message.params);
  if (method === 'notifications/initialized') return undefined;
  const error = new Error(`不支持的方法: ${method}`);
  error.code = -32601;
  throw error;
}

function sendJson(res, status, body) {
  const raw = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(raw),
  });
  res.end(raw);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${HOST}`);
  if (url.pathname !== PATHNAME) {
    sendJson(res, 404, { error: 'not found' });
    return;
  }
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'POST only' });
    return;
  }
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    let message;
    try {
      message = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
    } catch {
      sendJson(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON 解析失败' } });
      return;
    }
    const started = Date.now();
    try {
      const result = handleMessage(message);
      if (message.id == null) {
        log('notify', { method: message.method });
        res.writeHead(202);
        res.end();
        return;
      }
      const tool = message.method === 'tools/call' ? message.params?.name : '';
      log('ok', { method: message.method, tool, ms: Date.now() - started });
      sendJson(res, 200, { jsonrpc: '2.0', id: message.id, result });
    } catch (err) {
      log('error', { method: message.method, err: String(err.message || err) });
      sendJson(res, 200, {
        jsonrpc: '2.0',
        id: message.id ?? null,
        error: { code: err.code || -32000, message: String(err.message || err) },
      });
    }
  });
});

server.listen(PORT, HOST, () => {
  log('listen', { host: HOST, port: PORT, path: PATHNAME, root: ROOT });
});
