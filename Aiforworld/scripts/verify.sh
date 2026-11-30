#!/usr/bin/env bash
# Aiforworld 验收：关键路由 200 + 首页文案
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-3010}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"
STARTED_BY_VERIFY=0

cleanup() {
  if [[ "$STARTED_BY_VERIFY" -eq 1 ]]; then
    bash "$ROOT/scripts/stop.sh" || true
  fi
}
trap cleanup EXIT

if ! curl -sf "$BASE_URL/" >/dev/null 2>&1; then
  echo "[verify] starting server..."
  bash "$ROOT/scripts/start.sh"
  STARTED_BY_VERIFY=1
fi

fail=0
check() {
  local path="$1"
  local code
  code="$(curl -s -o /tmp/aiforworld-verify-body.txt -w "%{http_code}" "$BASE_URL$path" || true)"
  if [[ "$code" != "200" ]]; then
    echo "[verify] FAIL ${path} status=${code}" >&2
    fail=1
  else
    echo "[verify] ok ${path}"
  fi
}

check "/"
check "/hub"
check "/hub/agent-systems"
check "/techIP"
check "/techIP/coding-agents"
check "/techIP/personal-agent"
check "/articles"
check "/articles/personal-agent-os"
check "/articles/personal-agent-os/why-personal-agent"
check "/articles/personal-agent-os/essay-longform-sample"
# MarkdownBody：样例文应渲染引用与表格（非 split 原文）
ESSAY_HTML="$(curl -sf "$BASE_URL/articles/personal-agent-os/essay-longform-sample" || true)"
if grep -q '<blockquote' <<<"$ESSAY_HTML" && grep -q '<table' <<<"$ESSAY_HTML"; then
  echo "[verify] ok essay markdown"
else
  echo "[verify] FAIL essay markdown under-rendered (need blockquote+table)" >&2
  fail=1
fi
check "/archive/space"
check "/map"
check "/media"
check "/media/brand-kit"

# /space 已替换为 /articles，应重定向
space_code="$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/space" || true)"
if [[ "$space_code" != "307" && "$space_code" != "308" && "$space_code" != "302" && "$space_code" != "301" ]]; then
  echo "[verify] FAIL /space expected redirect, got ${space_code}" >&2
  fail=1
else
  echo "[verify] ok /space redirect (${space_code})"
fi

HOME_HTML="$(curl -sf "$BASE_URL/")"
if ! grep -q "AI改变所有" <<<"$HOME_HTML"; then
  echo "[verify] FAIL homepage missing slogan" >&2
  fail=1
else
  echo "[verify] ok slogan"
fi

for host in aiwiki.aiforworld.cn autocar.aiforworld.cn oswiki.aiforworld.cn; do
  if ! grep -q "$host" <<<"$HOME_HTML"; then
    echo "[verify] FAIL homepage missing wiki ${host}" >&2
    fail=1
  else
    echo "[verify] ok wiki ${host}"
  fi
done

if [[ "$fail" -ne 0 ]]; then
  echo "[verify] failed" >&2
  exit 1
fi

echo "[verify] all passed"
