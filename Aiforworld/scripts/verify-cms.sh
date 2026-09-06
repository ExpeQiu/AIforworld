#!/usr/bin/env bash
# 联调验收：CMSai 公开 API + 门户首页口号（需先起 CMSai，且 CMS_MOCK_MODE=false）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

CMS_URL="${CMS_API_URL:-http://127.0.0.1:3020}"
TOKEN="${CMS_API_TOKEN:-cmsai-dev-api-token-change-me}"
PORT="${PORT:-3010}"
BASE_URL="http://127.0.0.1:${PORT}"

fail=0
check_cms() {
  local path="$1"
  local code
  code="$(curl -s -o /tmp/cms-verify.json -w "%{http_code}" \
    -H "Authorization: Bearer ${TOKEN}" \
    "${CMS_URL}${path}" || true)"
  if [[ "$code" != "200" ]]; then
    echo "[verify-cms] FAIL ${path} status=${code}" >&2
    fail=1
  else
    echo "[verify-cms] ok ${path}"
  fi
}

check_cms "/api/public/aiforworld/site"
check_cms "/api/public/aiforworld/catalog"
check_cms "/api/public/aiforworld/docs?collection=hub"
check_cms "/api/public/aiforworld/map"

if ! grep -q "AI改变所有" /tmp/cms-verify.json 2>/dev/null; then
  # 最后一次是 map，再拉一次 site
  curl -sf -H "Authorization: Bearer ${TOKEN}" "${CMS_URL}/api/public/aiforworld/site" -o /tmp/cms-site.json || true
fi
if ! grep -q "AI改变所有" /tmp/cms-site.json /tmp/cms-verify.json 2>/dev/null; then
  echo "[verify-cms] FAIL site missing slogan" >&2
  fail=1
else
  echo "[verify-cms] ok slogan in API"
fi

if curl -sf "$BASE_URL/" >/dev/null 2>&1; then
  HOME_HTML="$(curl -sf "$BASE_URL/")"
  if ! grep -q "AI改变所有" <<<"$HOME_HTML"; then
    echo "[verify-cms] FAIL homepage missing slogan" >&2
    fail=1
  else
    echo "[verify-cms] ok homepage slogan"
  fi
else
  echo "[verify-cms] skip portal (not running on ${BASE_URL})"
fi

if [[ "$fail" -ne 0 ]]; then
  echo "[verify-cms] failed" >&2
  exit 1
fi
echo "[verify-cms] all passed"
