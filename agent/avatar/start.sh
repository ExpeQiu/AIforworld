#!/usr/bin/env bash
# 把数字人脚本拷到六个公网站的 public/。脚本本身没有常驻进程。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$ROOT/../.." && pwd)"
SRC_JS="$ROOT/src/avatar.js"
SRC_CSS="$ROOT/src/avatar.css"
SRC_PNG="$ROOT/src/assets/digital-human-front.png"

destinations=(
  "$REPO/Aiforworld/public"
  "$REPO/personal/public"
  "$REPO/products/public"
  "$REPO/AI-Wiki/public"
  "$REPO/Autocar-Wiki/public"
  "$REPO/Fanc-Wiki/public"
)

for dir in "${destinations[@]}"; do
  mkdir -p "$dir/avatar"
  cp "$SRC_JS" "$dir/avatar.js"
  cp "$SRC_CSS" "$dir/avatar.css"
  cp "$SRC_PNG" "$dir/avatar/digital-human-front.png"
  echo "[avatar] installed dir=${dir}"
done
