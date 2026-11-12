#!/usr/bin/env bash
# 产品站验收：展厅与详情 200
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-3012}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"
LOG_DIR="${ROOT}/logs"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/products-verify-$(date +%Y%m%d-%H%M%S).log"
STARTED_BY_VERIFY=0

log() {
  echo "[products-verify] $*" | tee -a "$LOG"
}

cleanup() {
  if [[ "$STARTED_BY_VERIFY" -eq 1 ]]; then
    bash "$ROOT/scripts/stop.sh" || true
  fi
}
trap cleanup EXIT

if ! curl -sf "$BASE_URL/" >/dev/null 2>&1; then
  log "starting server..."
  bash "$ROOT/scripts/start.sh"
  STARTED_BY_VERIFY=1
fi

fail=0
check() {
  local path="$1"
  local code
  code="$(curl -s -o /tmp/products-verify-body.txt -w "%{http_code}" "$BASE_URL$path" || true)"
  if [[ "$code" != "200" ]]; then
    log "FAIL ${path} status=${code}"
    fail=1
  else
    log "ok ${path}"
  fi
}

check "/"
check "/writing-agent"
check "/sap-crm"
check "/resources"
check "/resources/harness"
check "/resources/skills"
check "/resources/github"
check "/sitemap.xml"
check "/robots.txt"

HOME_HTML="$(curl -sf "$BASE_URL/")"
if ! grep -q "企业实践" <<<"$HOME_HTML"; then
  log "FAIL homepage missing practice section"
  fail=1
else
  log "ok practice section"
fi
if ! grep -q "AgentCenter" <<<"$HOME_HTML"; then
  log "FAIL homepage missing writing agent"
  fail=1
else
  log "ok AgentCenter card"
fi

SHOW_HTML="$(curl -sf "$BASE_URL/writing-agent")"
if ! grep -q "云端协调" <<<"$SHOW_HTML"; then
  log "FAIL AgentCenter missing headline"
  fail=1
else
  log "ok AgentCenter headline"
fi

PRACTICE_HTML="$(curl -sf "$BASE_URL/sap-crm")"
if ! grep -q "客户主数据" <<<"$PRACTICE_HTML"; then
  log "FAIL sap-crm missing module"
  fail=1
else
  log "ok sap-crm module"
fi
if ! grep -q "pd.aiforworld.cn" <<<"$(curl -sf "$BASE_URL/writing-agent" | grep -o 'canonical" href="[^"]*"' || true)" && ! grep -q 'rel="canonical"' <<<"$SHOW_HTML"; then
  log "FAIL missing canonical"
  fail=1
else
  log "ok canonical"
fi

if [[ "$fail" -ne 0 ]]; then
  log "failed"
  exit 1
fi

log "all passed"
echo "[products-verify] all passed 日志 ${LOG}"
