#!/usr/bin/env bash
# 知识空间停止：门户 + CMSai + 可选 Wiki
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="${ROOT}/logs"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/space-stop-$(date +%Y%m%d-%H%M%S).log"

log() {
  echo "[space-stop] $*" | tee -a "$LOG"
}

stop_site() {
  local name="$1" dir="$2" cmd="$3"
  log "stop ${name}"
  (
    cd "${ROOT}/${dir}"
    bash -c "$cmd"
  ) >>"$LOG" 2>&1 || true
}

log "begin root=${ROOT}"
if [[ -f "${ROOT}/personal/scripts/stop.sh" ]]; then
  stop_site "resume" "personal" "bash scripts/stop.sh"
fi
stop_site "aiforworld" "Aiforworld" "bash scripts/stop.sh"
stop_site "cmsai" "CMSai" "bash scripts/stop.sh"
stop_site "ai-wiki" "AI-Wiki" "bash stop.sh"
stop_site "autocar-wiki" "Autocar-Wiki" "bash stop.sh"
if [[ -f "${ROOT}/Fanc-Wiki/stop.sh" ]]; then
  stop_site "fanc-wiki" "Fanc-Wiki" "bash stop.sh"
fi
log "done log=${LOG}"
