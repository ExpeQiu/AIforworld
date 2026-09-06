#!/usr/bin/env bash
# launchd / 本机运行入口：工作目录无空格，源码可在 iCloud 路径
set -euo pipefail

ROOT="${CMSAI_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$ROOT"

if [[ -f .env.local ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env.local
  set +a
fi

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export NEXT_DIST_DIR="${NEXT_DIST_DIR:-.next-dev}"
PORT="${PORT:-3020}"
exec npx next dev -H 127.0.0.1 -p "$PORT"
