#!/usr/bin/env bash
# 履历站本地启动：后台 next dev + 健康检查，日志在 logs/
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-3011}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"
LOG_DIR="${ROOT}/logs"
PID_FILE="${ROOT}/.resume.pid"
STAMP="$(date +%Y%m%d-%H%M%S)"
LOG="${LOG_DIR}/resume-start-${STAMP}.log"
DEV_LOG="${LOG_DIR}/dev.log"

mkdir -p "$LOG_DIR"

log() {
  echo "[resume-start] $*" | tee -a "$LOG"
}

if curl -sf "$BASE_URL/" >/dev/null 2>&1; then
  log "already healthy url=${BASE_URL}"
  exit 0
fi

if command -v lsof >/dev/null 2>&1; then
  PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
  if [[ -n "${PIDS}" ]]; then
    log "clearing port ${PORT}: ${PIDS}"
    # shellcheck disable=SC2086
    kill ${PIDS} 2>/dev/null || true
    sleep 1
  fi
fi
rm -f "$PID_FILE"

if [[ ! -d "${ROOT}/node_modules" ]]; then
  log "installing dependencies"
  (cd "$ROOT" && npm install) >>"$LOG" 2>&1
fi

if [[ ! -f "${ROOT}/.env.local" && -f "${ROOT}/.env.example" ]]; then
  cp "${ROOT}/.env.example" "${ROOT}/.env.local"
  log "copied .env.example -> .env.local"
fi

log "starting next dev port=${PORT}"
(
  cd "$ROOT"
  nohup env PORT="$PORT" npm run dev >"$DEV_LOG" 2>&1 &
  echo $! >"$PID_FILE"
)

log "waiting health ${BASE_URL}"
for _ in $(seq 1 90); do
  if curl -sf "$BASE_URL/" >/dev/null 2>&1; then
    log "ok url=${BASE_URL} pid=$(cat "$PID_FILE" 2>/dev/null || echo unknown)"
    log "logs ${LOG} ${DEV_LOG}"
    exit 0
  fi
  sleep 1
done

log "health timeout" >&2
tail -n 50 "$DEV_LOG" >&2 || true
exit 1
