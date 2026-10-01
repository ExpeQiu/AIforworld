#!/usr/bin/env bash
# 履历站验收：关键路由 200 + 时间轴文案 + 技能 URL 可解析
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-3011}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"
LOG_DIR="${ROOT}/logs"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/resume-verify-$(date +%Y%m%d-%H%M%S).log"
STARTED_BY_VERIFY=0
BODY="$(mktemp "${TMPDIR:-/tmp}/personal-verify.XXXXXX")"

log() {
  echo "[resume-verify] $*" | tee -a "$LOG"
}

cleanup() {
  rm -f "$BODY"
  if [[ "$STARTED_BY_VERIFY" -eq 1 ]]; then
    bash "$ROOT/scripts/stop.sh" || true
  fi
}
trap cleanup EXIT

if ! curl -sf --connect-timeout 3 --max-time 5 "$BASE_URL/" >/dev/null 2>&1; then
  log "starting server..."
  bash "$ROOT/scripts/start.sh"
  STARTED_BY_VERIFY=1
fi

fail=0
check() {
  local path="$1"
  local expect="${2:-200}"
  local code
  code="$(curl -sS --connect-timeout 5 --max-time 45 -o "$BODY" -w "%{http_code}" "$BASE_URL$path" || true)"
  if [[ "$code" != "$expect" ]]; then
    log "FAIL ${path} status=${code} expect=${expect}"
    fail=1
  else
    log "ok ${path} ${code}"
  fi
}

check "/"
HOME_HTML="$(cat "$BODY")"
check "/timeline"
check "/stages/geely-ai"
check "/projects/skill-platform"
check "/projects/dealer-crm"
check "/projects/geely-ai-creation"
check "/projects/missing-personal-slug" 404
check "/skills"
check "/skills/judgment"
check "/products"
check "/products/sap-crm"
PRODUCT_HTML="$(cat "$BODY")"
check "/products/auto-scrm"
check "/boards/auto"
check "/boards/strategy"
check "/boards/ai-product"
check "/sitemap.xml"
check "/robots.txt"

PROFILE_NAME="$(awk -F': ' '/^name: / { print $2; exit }' "$ROOT/content/profile.md")"
if [[ -z "$PROFILE_NAME" ]]; then
  log "FAIL profile name missing"
  fail=1
elif ! grep -q "$PROFILE_NAME" <<<"$HOME_HTML"; then
  log "FAIL homepage missing profile name"
  fail=1
else
  log "ok profile name"
fi

if ! grep -q "代表案例" <<<"$HOME_HTML"; then
  log "FAIL homepage missing featured cases"
  fail=1
else
  log "ok featured cases"
fi

if ! grep -q "查看职责与证据" <<<"$HOME_HTML"; then
  log "FAIL homepage missing case evidence link"
  fail=1
else
  log "ok case evidence link"
fi

if ! grep -q "一人公司能力" <<<"$HOME_HTML"; then
  log "FAIL homepage missing capability section"
  fail=1
else
  log "ok capability section"
fi

if ! grep -q "阶段时间轴" <<<"$HOME_HTML"; then
  log "FAIL homepage missing timeline section"
  fail=1
else
  log "ok timeline section"
fi

TIMELINE_HTML="$(curl -sS --connect-timeout 5 --max-time 45 -f "$BASE_URL/timeline")"
if ! grep -q "阶段时间轴" <<<"$TIMELINE_HTML"; then
  log "FAIL timeline missing title"
  fail=1
else
  log "ok timeline title"
fi

SKILL_REDIRECT="$(curl -sS --connect-timeout 5 --max-time 45 -o /dev/null -w "%{http_code} %{redirect_url}" "$BASE_URL/skill" || true)"
if [[ "$SKILL_REDIRECT" != "307 $BASE_URL/skills" && "$SKILL_REDIRECT" != "307 /skills" ]]; then
  log "FAIL /skill redirect=${SKILL_REDIRECT}"
  fail=1
else
  log "ok /skill -> /skills"
fi

SKILLS_HTML="$(curl -sS --connect-timeout 5 --max-time 45 -f "$BASE_URL/skills")"
if ! grep -q "技能图谱" <<<"$SKILLS_HTML"; then
  log "FAIL skills missing atlas title"
  fail=1
else
  log "ok skills atlas title"
fi
if ! grep -q "跨板块" <<<"$SKILLS_HTML"; then
  log "FAIL skills missing cross-board copy"
  fail=1
else
  log "ok skills cross-board copy"
fi
if ! grep -q "该技能关联产品" <<<"$SKILLS_HTML"; then
  log "FAIL skills missing product label"
  fail=1
else
  log "ok skills product label"
fi

if ! grep -q "不在这个产品里" <<<"$PRODUCT_HTML"; then
  log "FAIL product template missing boundary"
  fail=1
else
  log "ok product boundary"
fi
if ! grep -q "谁在推进" <<<"$PRODUCT_HTML"; then
  log "FAIL product template missing contribution"
  fail=1
else
  log "ok product contribution"
fi
if ! grep -q "现在提供" <<<"$PRODUCT_HTML"; then
  log "FAIL product template missing modules"
  fail=1
else
  log "ok product modules"
fi
if ! node "$ROOT/scripts/check-skills.mjs" >>"$LOG" 2>&1; then
  log "FAIL skill url resolve"
  fail=1
else
  log "ok skill urls"
fi

if [[ "$fail" -ne 0 ]]; then
  log "failed"
  exit 1
fi

log "all passed"
echo "[resume-verify] all passed 日志 ${LOG}"
