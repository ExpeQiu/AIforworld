#!/usr/bin/env bash
# CMSai 验收：lint + 单测 + next build
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

mkdir -p storage logs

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

echo "[verify] prisma generate + db push"
npx prisma generate
npx prisma db push --skip-generate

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
npx tsx src/cli/index.ts health --format json --demo "${TOKEN_ARGS[@]}" | tee "$SMOKE_DIR/health.json"
npx tsx src/cli/index.ts schema show --site ai-wiki --format json --demo "${TOKEN_ARGS[@]}" | tee "$SMOKE_DIR/schema.json"
npx tsx src/cli/index.ts docs validate --site ai-wiki --demo --format json "${TOKEN_ARGS[@]}" | tee "$SMOKE_DIR/validate.json"
node -e '
const fs = require("fs");
const dir = process.argv[1];
for (const name of ["health.json", "schema.json", "validate.json"]) {
  const f = dir + "/" + name;
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!d.ok) { console.error("cmsai smoke fail", f, d); process.exit(1); }
}
' "$SMOKE_DIR"

echo "[verify] build"
npm run build

echo "[verify] 通过"
