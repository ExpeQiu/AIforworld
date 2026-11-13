#!/usr/bin/env node
// OS-Wiki 的 PFwiki -> content/ 同步由管道脚本统一负责，避免两套同步逻辑分叉：
//   python3 ~/.openclaw/agents/main/scripts/os-wiki-daily-publish.py sync-only
//
// ⛔ 本脚本不再直接读写 Obsidian 的 Document/wiki/（那是独立知识库，与本管道无关）。
console.log('[sync] OS-Wiki 同步请使用：');
console.log('[sync]   python3 ~/.openclaw/agents/main/scripts/os-wiki-daily-publish.py sync-only');
process.exit(0);
