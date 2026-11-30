#!/usr/bin/env bash
# publish-wiki-cloud.sh — 三座 Wiki 全链路发布到腾讯云
#
# 链路：Obsidian Vault → PFwiki沉淀 → CMSai DB → content/*.md → build → 腾讯云 Nginx
#
# 用法：
#   bash scripts/publish-wiki-cloud.sh            # 同步+构建（默认，**不部署**）
#   bash scripts/publish-wiki-cloud.sh --no-sync  # 跳过 Vault 同步，只构建
#   bash scripts/publish-wiki-cloud.sh --dry-run  # 只做同步 dry-run，不构建不部署
#   bash scripts/publish-wiki-cloud.sh --deploy   # 额外执行部署（需老板明确批准后手动加此参数）
#
# ⚠️ 发布红线（2026-10-25 老板明确指示）：
#   任何站点上线都必须老板明确批准后手动执行。
#   自动管道只做「本地构建 + 待发布清单」，DO_DEPLOY 默认为 0。
#   若无 --deploy 参数，本脚本**不会** rsync/ssh 到公网服务器。
set -uo pipefail

SPACE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="${SPACE_ROOT}/logs"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/publish-wiki-$(date +%Y%m%d-%H%M%S).log"

SITES=("AI-Wiki:ai-wiki:aiwiki.aiforworld.cn" \
       "Autocar-Wiki:autocar-wiki:autocar.aiforworld.cn" \
       "Fanc-Wiki:fanc-wiki:oswiki.aiforworld.cn")

DO_SYNC=1
DO_BUILD=1
DO_DEPLOY=0
for arg in "$@"; do
  case "$arg" in
    --no-sync) DO_SYNC=0 ;;
    --dry-run) DO_SYNC=1; DO_BUILD=0; DO_DEPLOY=0 ;;
    --deploy) DO_DEPLOY=1 ;;
    -h|--help) sed -n '2,16p' "$0"; exit 0 ;;
  esac
done

log() { echo "[publish $(date +%H:%M:%S)] $*" | tee -a "$LOG"; }
fail() { log "FAIL: $*"; exit 1; }

log "begin log=${LOG}"

# ---------- 1. CMSai 服务就绪 ----------
log "step=cmsai-start"
if ! curl -sf -o /dev/null --max-time 5 http://127.0.0.1:3020/ 2>/dev/null; then
  log "  CMSai 未运行，尝试启动"
  (cd "$SPACE_ROOT" && bin/space start --site cmsai >>"$LOG" 2>&1) || log "  warn: start 失败，继续尝试"
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    sleep 3
    curl -sf -o /dev/null --max-time 5 http://127.0.0.1:3020/ 2>/dev/null && break
  done
fi
if curl -sf -o /dev/null --max-time 5 http://127.0.0.1:3020/ 2>/dev/null; then
  log "  CMSai OK"
else
  log "  warn: CMSai 未响应（3020），vault-import 可能失败，继续"
fi

# ---------- 2. Vault → PFwiki → CMSai → content ----------
if [ "$DO_SYNC" -eq 1 ]; then
  if [ "$DO_BUILD" -eq 1 ]; then
    log "step=sync (apply)"
    python3 "${SPACE_ROOT}/scripts/sync-wiki.py" --apply >>"$LOG" 2>&1 \
      || log "  warn: sync 存在错误，继续构建"
  else
    log "step=sync (dry-run)"
    python3 "${SPACE_ROOT}/scripts/sync-wiki.py" >>"$LOG" 2>&1
  fi
else
  log "step=sync skipped"
fi

# ---------- 3. 构建 + 部署 ----------
DEPLOY_OK=0
DEPLOY_FAIL=0
for entry in "${SITES[@]}"; do
  IFS=':' read -r dir site_id domain <<< "$entry"
  cd "${SPACE_ROOT}/${dir}" || { log "skip ${dir}: 目录不存在"; continue; }

  if [ "$DO_BUILD" -eq 1 ]; then
    log "step=build ${site_id}"
    if npm run build >>"$LOG" 2>&1; then
      log "  build ok ${site_id}"
    else
      log "  FAIL build ${site_id}（跳过该站部署）"
      DEPLOY_FAIL=$((DEPLOY_FAIL+1))
      continue
    fi
  fi

  if [ "$DO_DEPLOY" -eq 1 ]; then
    log "step=deploy ${site_id} → ${domain}"
    if bash deploy.sh >>"$LOG" 2>&1; then
      log "  deploy ok ${site_id}"
      DEPLOY_OK=$((DEPLOY_OK+1))
    else
      log "  FAIL deploy ${site_id}"
      DEPLOY_FAIL=$((DEPLOY_FAIL+1))
    fi
  fi
done

# ---------- 4. 线上验证 ----------
if [ "$DO_DEPLOY" -eq 1 ]; then
  log "step=verify"
  for entry in "${SITES[@]}"; do
    IFS=':' read -r dir site_id domain <<< "$entry"
    code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 15 "https://${domain}/" 2>/dev/null)
    if [ "$code" = "200" ]; then
      log "  verify ok ${domain} → 200"
    else
      log "  FAIL verify ${domain} → ${code:-无响应}"
      DEPLOY_FAIL=$((DEPLOY_FAIL+1))
    fi
  done
fi

log "done ok=${DEPLOY_OK} fail=${DEPLOY_FAIL} log=${LOG}"
[ "$DEPLOY_FAIL" -gt 0 ] && exit 1
exit 0
