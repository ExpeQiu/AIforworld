#!/usr/bin/env bash
# 月度 GEO 引用验证清单（手动 + 可对接 GEO 后台）
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITE="${SITE_URL:-https://aiwiki.aiforworld.cn}"

echo "==> GEO 月度验证 — $(date +%Y-%m)"
echo "站点: $SITE"
echo ""
echo "检查项:"
echo "  [ ] llms.txt 可访问: $SITE/llms.txt"
echo "  [ ] pages.json 可访问: $SITE/api/pages.json"
echo "  [ ] robots.txt LLMS 声明"
echo "  [ ] Top 10 Query 在 Perplexity/ChatGPT 抽检引用"
echo ""
echo "核心 Query 建议:"
queries=(
  "Claude Code 和 Cursor 有什么区别"
  "企业 AI 买 Copilot 还是自建 Agent"
  "RAG 和微调怎么选"
  "Harness 工程是什么"
  "企业 AI 怎么落地"
)
for q in "${queries[@]}"; do
  echo "  - $q"
done
echo ""
echo "公开页数: $(node -e "const p=require('$ROOT/dist/api/pages.json'); console.log(p.count||0)" 2>/dev/null || echo '需先 build')"
