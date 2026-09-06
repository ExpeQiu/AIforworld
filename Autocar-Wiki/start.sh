#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

PORT="${PORT:-4322}"
mkdir -p scripts/logs
echo "启动 Astro dev server (port $PORT)..."
nohup npm run dev -- --port "$PORT" > scripts/logs/dev.log 2>&1 &
echo $! > .dev.pid
sleep 2
echo "PID: $(cat .dev.pid) — http://localhost:$PORT"
echo "日志: scripts/logs/dev.log"
