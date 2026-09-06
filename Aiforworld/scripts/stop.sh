#!/usr/bin/env bash
# Aiforworld 停止：bootout launchd + 清端口
set -euo pipefail

PORT="${PORT:-3010}"
LABEL="cn.aiforworld.web"
UID_NUM="$(id -u)"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "[stop] bootout gui/${UID_NUM}/${LABEL}"
launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true

# 再杀残留监听（含子进程）
if command -v lsof >/dev/null 2>&1; then
  for _ in 1 2 3 4 5; do
    PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
    if [[ -z "${PIDS}" ]]; then
      break
    fi
    echo "[stop] clearing port ${PORT}: ${PIDS}"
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

rm -f "${ROOT}/.aiforworld.pid"
echo "[stop] done"
