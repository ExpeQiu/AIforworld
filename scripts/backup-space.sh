#!/usr/bin/env bash
# 知识空间备份：转调 cmsai backup（SQLite 一致性副本 + 媒体 + 登记表）。
set -euo pipefail
SPACE_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CMSAI="${SPACE_ROOT}/CMSai/bin/cmsai"
if [[ ! -x "$CMSAI" ]]; then
  echo "缺少 ${CMSAI}" >&2
  exit 1
fi
if [[ -n "${1:-}" ]]; then
  exec "$CMSAI" backup --out "$1" --format json
fi
exec "$CMSAI" backup --format json
