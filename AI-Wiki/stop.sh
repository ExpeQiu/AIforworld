#!/usr/bin/env bash
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

if [ -f .dev.pid ]; then
  PID=$(cat .dev.pid)
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID"
    echo "已停止 dev server (PID $PID)"
  fi
  rm -f .dev.pid
else
  echo "无运行中的 dev server"
fi
