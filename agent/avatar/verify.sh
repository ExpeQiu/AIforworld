#!/usr/bin/env bash
# 安装脚本、断言 Mock 回复含路径、核对六站挂载与产物一致。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$ROOT/../.." && pwd)"

bash "$ROOT/start.sh"

node --experimental-strip-types --test "$REPO/Aiforworld/src/lib/avatar-chat.test.ts"

src_js="$(shasum -a 256 "$ROOT/src/avatar.js" | awk '{print $1}')"
src_css="$(shasum -a 256 "$ROOT/src/avatar.css" | awk '{print $1}')"
src_png="$(shasum -a 256 "$ROOT/src/assets/digital-human-front.png" | awk '{print $1}')"
copies=(
  "$REPO/Aiforworld/public"
  "$REPO/personal/public"
  "$REPO/products/public"
  "$REPO/AI-Wiki/public"
  "$REPO/Autocar-Wiki/public"
  "$REPO/Fanc-Wiki/public"
)
for dir in "${copies[@]}"; do
  got_js="$(shasum -a 256 "$dir/avatar.js" | awk '{print $1}')"
  got_css="$(shasum -a 256 "$dir/avatar.css" | awk '{print $1}')"
  got_png="$(shasum -a 256 "$dir/avatar/digital-human-front.png" | awk '{print $1}')"
  if [[ "$got_js" != "$src_js" || "$got_css" != "$src_css" || "$got_png" != "$src_png" ]]; then
    echo "[avatar] copy mismatch dir=${dir}" >&2
    exit 1
  fi
done

python3 - "$REPO" <<'PY'
import sys
from pathlib import Path

repo = Path(sys.argv[1])
checks = {
    repo / "Aiforworld/src/app/(public)/layout.tsx": 'data-site="aiforworld"',
    repo / "personal/src/components/SiteFrame.tsx": 'data-site="resume"',
    repo / "products/src/app/layout.tsx": 'data-site="products"',
    repo / "AI-Wiki/src/layouts/BaseLayout.astro": 'data-site="ai-wiki"',
    repo / "Autocar-Wiki/src/layouts/BaseLayout.astro": 'data-site="autocar-wiki"',
    repo / "Fanc-Wiki/src/layouts/BaseLayout.astro": 'data-site="fanc-wiki"',
}
for path, needle in checks.items():
    text = path.read_text()
    if needle not in text or "/avatar.js" not in text:
        raise SystemExit(f"[avatar] mount missing file={path}")

frame = (repo / "personal/src/components/SiteFrame.tsx").read_text()
access = frame.find('path === "/access"')
script = frame.find('data-site="resume"')
if access < 0 or script < 0 or access > script:
    raise SystemExit("[avatar] resume avatar is not behind the access gate")
print("[avatar] mounts ok")
PY

echo "[avatar] verify ok"
