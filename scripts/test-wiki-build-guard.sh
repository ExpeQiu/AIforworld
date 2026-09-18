#!/usr/bin/env bash
# 验收：lint/astro 失败时 GEO/搜索不执行；构建不改 content 哈希。
set -euo pipefail

SPACE_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

mkdir -p "$WORKDIR/content/concepts" "$WORKDIR/scripts/logs" "$WORKDIR/dist"
echo "hello" >"$WORKDIR/content/concepts/sample.md"
BEFORE="$(find "$WORKDIR/content" -type f | sort | xargs shasum | shasum)"

run_case() {
  local step="$1"
  local log
  log="$(mktemp)"
  set +e
  WIKI_ROOT="$WORKDIR" WIKI_BUILD_SKIP_NPM=1 WIKI_BUILD_FAIL_STEP="$step" \
    WIKI_BUILD_LOG="$log" \
    bash "$SPACE_ROOT/scripts/wiki-site-build.sh"
  local code=$?
  set -e
  if [[ "$code" -eq 0 ]]; then
    echo "[guard] FAIL expected non-zero for step=${step}" >&2
    exit 1
  fi
  if grep -q "ok step=geo" "$log" || grep -q "start step=geo" "$log"; then
    echo "[guard] FAIL geo ran after ${step} failure" >&2
    cat "$log" >&2
    exit 1
  fi
  if grep -q "ok step=search" "$log"; then
    echo "[guard] FAIL search ran after ${step} failure" >&2
    exit 1
  fi
  echo "[guard] ok fail-stop step=${step} exit=${code}"
}

run_case lint
run_case astro

WIKI_ROOT="$WORKDIR" WIKI_BUILD_SKIP_NPM=1 WIKI_BUILD_LOG="$WORKDIR/scripts/logs/ok.log" \
  bash "$SPACE_ROOT/scripts/wiki-site-build.sh"
AFTER="$(find "$WORKDIR/content" -type f | sort | xargs shasum | shasum)"
if [[ "$BEFORE" != "$AFTER" ]]; then
  echo "[guard] FAIL content hash changed" >&2
  exit 1
fi
echo "[guard] ok content hash unchanged"

for pkg in "$SPACE_ROOT/AI-Wiki/package.json" "$SPACE_ROOT/Autocar-Wiki/package.json" "$SPACE_ROOT/Fanc-Wiki/package.json"; do
  node -e '
    const p = require(process.argv[1]);
    if (/\bsync\b/.test(p.scripts.build || "")) process.exit(1);
    if (!/wiki-site-build/.test(p.scripts.build || "")) process.exit(2);
  ' "$pkg"
  echo "[guard] ok no-implicit-sync $(basename "$(dirname "$pkg")")"
done

echo "[guard] passed"
