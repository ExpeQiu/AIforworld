#!/usr/bin/env bash
# Fanc-Wiki 内容来源（2026-11-30 修订）
#
# 背景：
#   Fanc-Wiki 的 content/ 原本只放 OS-Wiki/content/ 的镜像（2026-11-13 老板指示的替换），
#   构建前用 rsync --delete 整目录覆盖。
#   老板现在要求 102 篇旧财经域稿一并发布到 fanc.aiforworld.cn，
#   这些财经稿只存在于 CMSai 权威库（本地 git 已在 eda28ab 删除）。
#
# 关键约束（三个都实测踩过）：
#   1. rsync --delete 整目录会删光财经稿（assets/ compare/ guides/ glossary/ threads/）。
#   2. 整目录 rsync 还会引入 OS-Wiki 有、而本站在 CMSai 里没有的新稿；
#      这些新稿的 related 互指，CMSai docs-validate 要求 related 指向的 slug
#      必须已存在于该站 ⇒ 批量入库时全部 validate-fail（自举顺序问题）。
#   3. OS-Wiki 有 27 篇、Fanc 站只带其中 13 篇，OS 稿的 related 会引用
#      OS-Wiki 独有、但 Fanc 站没有的 slug ⇒ 直接复制同样 validate-fail。
#
# 方案：
#   · 用「OS 托管清单」精确控制范围：清单内 = OS 侧托管的 13 篇，清单外（财经稿）完全不碰。
#   · 复制 OS 稿后，把 related 裁剪到本站已有的 slug（filter_related_to_site.py）。
#   · 本站内容范围固定为「13 篇 OS + 102 篇财经 = 115」，与 CMSai 权威库一致。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$HERE/OS-Wiki/content"
DST="$HERE/Fanc-Wiki/content"
MANIFEST="$HERE/Fanc-Wiki/scripts/.os-content-manifest"
FILTER="$(cd "$(dirname "$0")" && pwd)/filter_related_to_site.py"

if [ ! -d "$SRC" ]; then
  echo "[sync-os-content] 源目录不存在: $SRC，跳过"
  exit 0
fi
if [ ! -f "$MANIFEST" ]; then
  echo "[sync-os-content] 清单不存在: $MANIFEST，跳过（拒绝整目录覆盖，避免删财经稿）"
  exit 0
fi
mkdir -p "$DST"

updated=0
missing=0
while IFS= read -r rel; do
  [ -n "$rel" ] || continue
  if [ -f "$SRC/$rel" ]; then
    mkdir -p "$(dirname "$DST/$rel")"
    cp -p "$SRC/$rel" "$DST/$rel"
    updated=$((updated+1))
  else
    rm -f "$DST/$rel"
    missing=$((missing+1))
  fi
done < "$MANIFEST"

# related 裁剪到本站 slug（OS 稿引用的 OS-Wiki 独有 slug 在本站不存在，会 validate-fail）
if [ -f "$FILTER" ]; then
  python3 "$FILTER" "$DST" | sed 's/^/[sync-os-content] /'
fi

total=$(find "$DST" -name "*.md" -not -name ".cms-manifest.json" | wc -l | tr -d ' ')
managed=$(grep -c . "$MANIFEST" || true)
echo "[sync-os-content] OS 托管 $managed 篇（更新 $updated / OS 侧已删 $missing）；本地合计 $total 篇（含财经稿）"
