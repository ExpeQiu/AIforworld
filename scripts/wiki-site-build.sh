#!/usr/bin/env bash
# 三 Wiki 共用构建：lint → Astro → 非关键清理 → GEO → 搜索。任一步失败即停。
set -euo pipefail

ROOT="${WIKI_ROOT:-$(pwd)}"
cd "$ROOT"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="${ROOT}/scripts/logs"
mkdir -p "$LOG_DIR"
BUILD_LOG="${WIKI_BUILD_LOG:-${LOG_DIR}/build-$(date +%Y%m%d-%H%M%S).log}"

log() {
  echo "[wiki-build] $*" | tee -a "$BUILD_LOG"
}

run_step() {
  local name="$1"
  shift
  if [[ "${WIKI_BUILD_FAIL_STEP:-}" == "$name" ]]; then
    log "FAIL step=${name} simulated=1"
    exit 1
  fi
  log "start step=${name}"
  if [[ "${WIKI_BUILD_SKIP_NPM:-}" == "1" ]]; then
    log "ok step=${name} skipped=npm"
    return 0
  fi
  # 注意：不要用 `if ! cmd; then code=$?` —— `!` 取反后 $? 恒为 0，
  # 失败会以 exit=0 上报，构建中断却对外显示 build ok，
  # 结果 publish 脚本继续用旧 dist 去 rsync 上线（2026-10-31 实测踩中）。
  local code=0
  "$@" >>"$BUILD_LOG" 2>&1 || code=$?
  if [[ "$code" -ne 0 ]]; then
    log "FAIL step=${name} exit=${code} log=${BUILD_LOG}"
    exit "$code"
  fi
  log "ok step=${name}"
}

log "begin root=${ROOT} log=${BUILD_LOG}"

run_step lint npm run lint:wiki
run_step astro npm run build:astro

log "start step=clean-dist-junk non_critical=1"
if [[ "${WIKI_BUILD_SKIP_NPM:-}" != "1" ]]; then
  if ! node "${SCRIPT_DIR}/wiki-clean-dist.mjs" "${ROOT}/dist" >>"$BUILD_LOG" 2>&1; then
    log "warn step=clean-dist-junk ignored=1"
  else
    log "ok step=clean-dist-junk"
  fi
else
  log "ok step=clean-dist-junk skipped=npm"
fi

run_step geo npm run build:geo
run_step search npm run build:search

log "ok"
echo "[wiki-build] 完成 日志 ${BUILD_LOG}"
