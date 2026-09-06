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

log() {
  echo "[resume-verify] $*" | tee -a "$LOG"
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
  code="$(curl -s -o /tmp/personal-verify-body.txt -w "%{http_code}" "$BASE_URL$path" || true)"
  if [[ "$code" != "200" ]]; then
    log "FAIL ${path} status=${code}"
    fail=1
  else
    log "ok ${path}"
  fi
}

check "/"
check "/projects/writing-agent"
check "/skills"

HOME_HTML="$(curl -sf "$BASE_URL/")"
if ! grep -q "Agent 工程实践" <<<"$HOME_HTML"; then
  log "FAIL homepage missing stage title"
  fail=1
else
  log "ok stage title"
fi

if ! grep -q "agent-loop" <<<"$HOME_HTML"; then
  log "FAIL homepage missing wiki link agent-loop"
  fail=1
else
  log "ok wiki link agent-loop"
fi

log "check skill urls"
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
