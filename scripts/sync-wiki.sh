#!/usr/bin/env bash
# sync-wiki.sh — 同步 Obsidian Vault → CMSai → Wiki content/
set -eo pipefail

SPACE_ROOT="/Users/qiubin/gitcom/AIforworldspace"
CMS_ROOT="${SPACE_ROOT}/CMSai"
APPLY=false
SITE_ID=""

for arg in "$@"; do
  case "$arg" in
    --apply) APPLY=true ;;
    ai-wiki)      SITE_ID="ai-wiki" ;;
    autoncar-wiki) SITE_ID="autocar-wiki" ;;
    fanc-wiki)    SITE_ID="fanc-wiki" ;;
    -h|--help)
      echo "用法: sync-wiki.sh [--apply] [site-id]"
      exit 0 ;;
  esac
done

cd "${CMS_ROOT}"
# 标准方式加载 .env.local，自动处理转义空格
if [[ -f .env.local ]]; then
  set -a
  source <(grep -v '^#' .env.local | grep -v '^[[:space:]]*$')
  set +a
fi

sync_site() {
  local site="$1"
  local vault_root=""
  case "$site" in
    ai-wiki)      vault_root="${VAULT_AI_WIKI_ROOT:-}" ;;
    autoncar-wiki) vault_root="${VAULT_AUTOCAR_WIKI_ROOT:-}" ;;
    fanc-wiki)    vault_root="${VAULT_FANC_WIKI_ROOT:-}" ;;
  esac

  echo "--- $site ---"
  if [[ -z "$vault_root" ]]; then
    echo "  [SKIP] VAULT_ROOT未配置"
    return 0
  fi
  if [[ ! -d "$vault_root" ]]; then
    echo "  [SKIP] Vault不存在: $vault_root"
    return 0
  fi
  echo "  Vault: $vault_root"

  npx tsx src/cli/index.ts vault import --site "$site" 2>&1 | sed 's/^/  /'
  if $APPLY; then
    echo "  >>> 导出..."
    npx tsx src/cli/index.ts export --site "$site" --verify 2>&1 | sed 's/^/  /'
  fi
}

SITES="ai-wiki autoncar-wiki fanc-wiki"
[[ -n "$SITE_ID" ]] && SITES="$SITE_ID"

echo "=== Vault→CMSai (apply=${APPLY}) ==="
for site in $SITES; do
  sync_site "$site"
done
echo ""
echo "=== 完成 ==="

