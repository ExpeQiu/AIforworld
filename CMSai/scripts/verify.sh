#!/usr/bin/env bash
# CMSai 验收分层：static | isolated | full
# static: lint + 单测（不改业务库）
# isolated: static + 临时 SQLite（不碰 storage/cmsai.db）
# full: isolated + next build
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
MODE="${CMS_VERIFY_MODE:-isolated}"
if [[ "${1:-}" == "--full" || "${1:-}" == "full" ]]; then
  MODE="full"
fi

mkdir -p storage logs
LOG="logs/verify-$(date +%Y%m%d-%H%M%S).log"
exec > >(tee -a "$LOG") 2>&1
echo "[verify] begin mode=${MODE} log=${LOG}"

if [[ ! -f .env.local ]]; then
  cp .env.example .env.local
  echo "[verify] 已创建 .env.local"
fi

set -a
# shellcheck disable=SC1091
source .env.local
set +a

if [[ ! -d node_modules ]]; then
  echo "[verify] installing dependencies..."
  npm install
fi

echo "[verify] prisma generate"
npx prisma generate

TMP_DB=""
if [[ "$MODE" != "static" ]]; then
  TMP_DIR="$ROOT/logs/verify-tmp-$$"
  mkdir -p "$TMP_DIR"
  TMP_DB="$TMP_DIR/cmsai.db"
  export DATABASE_URL="file:${TMP_DB}"
  echo "[verify] isolated sqlite ${DATABASE_URL}"
  npx prisma db push --skip-generate
fi

echo "[verify] lint"
npm run lint

echo "[verify] test"
npm test

echo "[verify] cmsai smoke"
TOKEN_ARGS=()
if [[ -n "${CMS_CLI_TOKEN:-}" ]]; then
  TOKEN_ARGS=(--token "$CMS_CLI_TOKEN")
fi
SMOKE_DIR="$ROOT/logs/cmsai-cli-smoke"
mkdir -p "$SMOKE_DIR"
npx tsx src/cli/index.ts --help >"$SMOKE_DIR/help.txt"
npx tsx src/cli/index.ts health --format json --demo ${TOKEN_ARGS[@]+"${TOKEN_ARGS[@]}"} | tee "$SMOKE_DIR/health.json"
npx tsx src/cli/index.ts schema show --site ai-wiki --format json --demo ${TOKEN_ARGS[@]+"${TOKEN_ARGS[@]}"} | tee "$SMOKE_DIR/schema.json"
npx tsx src/cli/index.ts docs validate --site ai-wiki --demo --format json ${TOKEN_ARGS[@]+"${TOKEN_ARGS[@]}"} | tee "$SMOKE_DIR/validate.json"
node -e '
const fs = require("fs");
const dir = process.argv[1];
for (const name of ["health.json", "schema.json", "validate.json"]) {
  const f = dir + "/" + name;
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!d.ok) { console.error("cmsai smoke fail", f, d); process.exit(1); }
}
' "$SMOKE_DIR"

echo "[verify] agent gateway smoke"
AGENT_SMOKE="$ROOT/logs/cmsai-agent-smoke"
mkdir -p "$AGENT_SMOKE"
npx tsx scripts/agent-smoke.ts "$AGENT_SMOKE"

if [[ "$MODE" == "full" ]]; then
  echo "[verify] build"
  npm run build
fi

if [[ -n "$TMP_DB" ]]; then
  rm -rf "$(dirname "$TMP_DB")"
fi

echo "[verify] 通过 mode=${MODE} 日志 ${LOG}"
