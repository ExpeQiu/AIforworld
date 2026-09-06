#!/usr/bin/env bash
# 知识空间校验：转发 bin/space verify
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
exec "$ROOT/bin/space" verify "$@"
