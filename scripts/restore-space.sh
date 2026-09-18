#!/usr/bin/env bash
# 恢复到隔离目录：转调 cmsai restore，不覆盖当前业务环境。
# 用法: bash scripts/restore-space.sh <backup-dir> [target-dir]
set -euo pipefail
SPACE_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CMSAI="${SPACE_ROOT}/CMSai/bin/cmsai"
SRC="${1:-}"
if [[ -z "$SRC" || ! -d "$SRC" ]]; then
  echo "用法: bash scripts/restore-space.sh <backup-dir> [target-dir]" >&2
  exit 2
fi
if [[ ! -x "$CMSAI" ]]; then
  echo "缺少 ${CMSAI}" >&2
  exit 1
fi
if [[ -n "${2:-}" ]]; then
  exec "$CMSAI" restore --from "$SRC" --target "$2" --format json
fi
exec "$CMSAI" restore --from "$SRC" --format json
