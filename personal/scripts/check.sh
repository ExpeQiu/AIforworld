#!/usr/bin/env bash
# 静态门禁：lint、类型、内容、测试。任一步失败则整批失败。正式构建不在此脚本内。
set -u

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

LOG_DIR="${ROOT}/logs"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/personal-check-$(date +%Y%m%d-%H%M%S).log"
fail=0

log() {
  echo "[personal-check] $*" | tee -a "$LOG"
}

run() {
  local name="$1"
  shift
  log "start ${name}"
  if "$@" >>"$LOG" 2>&1; then
    log "pass ${name}"
  else
    log "fail ${name}"
    fail=1
  fi
}

run lint npm run lint --silent
run typecheck npm run typecheck --silent
run content npm run check:content --silent
run test npm run test --silent
log "skip build reason=正式构建单独执行，静态检查通过不代表构建已执行"

if [[ "$fail" -ne 0 ]]; then
  log "failed"
  tail -n 40 "$LOG" >&2 || true
  exit 1
fi

log "passed"
echo "[personal-check] passed 日志 ${LOG}"
