#!/usr/bin/env bash
# 产品站停止：launchd bootout + pid + 端口
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-3012}"
LABEL="cn.aiforworld.products"
UID_NUM="$(id -u)"
PID_FILE="${ROOT}/.products.pid"
LOG_DIR="${ROOT}/logs"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/products-stop-$(date +%Y%m%d-%H%M%S).log"

log() {
  echo "[products-stop] $*" | tee -a "$LOG"
}

if command -v launchctl >/dev/null 2>&1; then
  if launchctl print "gui/${UID_NUM}/${LABEL}" >/dev/null 2>&1; then
    log "launchctl bootout ${LABEL}"
    launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
  fi
fi

if [[ -f "$PID_FILE" ]]; then
  PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [[ -n "${PID}" ]] && kill -0 "$PID" 2>/dev/null; then
    log "kill pid=${PID}"
    kill "$PID" 2>/dev/null || true
    sleep 0.5
  fi
  rm -f "$PID_FILE"
fi

if command -v lsof >/dev/null 2>&1; then
  for _ in 1 2 3 4 5; do
    PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
    if [[ -z "${PIDS}" ]]; then
      break
    fi
    log "clearing port ${PORT}: ${PIDS}"
    # shellcheck disable=SC2086
    kill ${PIDS} 2>/dev/null || true
    sleep 0.5
  done
  PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
  if [[ -n "${PIDS}" ]]; then
    # shellcheck disable=SC2086
    kill -9 ${PIDS} 2>/dev/null || true
  fi
fi

log "done"
