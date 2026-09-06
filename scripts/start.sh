#!/usr/bin/env bash
# 知识空间启动：转发 bin/space start
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
exec "$ROOT/bin/space" start "$@"
