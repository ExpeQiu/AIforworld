#!/usr/bin/env bash
# Fanc-Wiki 对外发布的内容真源 = OS-Wiki/content/（2026-11-13 老板指示的替换）
# 每次构建前执行，保证 Fanc-Wiki 永远发布 OS 内容，而不是被别的流程写回 Fanc 旧稿。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$HERE/OS-Wiki/content"
DST="$HERE/Fanc-Wiki/content"
if [ ! -d "$SRC" ]; then
  echo "[sync-os-content] 源目录不存在: $SRC，跳过"
  exit 0
fi
mkdir -p "$DST"
rsync -a --delete --exclude ".cms-manifest.json" "$SRC/" "$DST/"
echo "[sync-os-content] 已同步 $SRC -> $DST"
