#!/usr/bin/env bash
# 知识空间校验：登记表 + CMSai 单测；--full 再跑各站 verify
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="${ROOT}/logs"
mkdir -p "$LOG_DIR"
LOG="${LOG_DIR}/space-verify-$(date +%Y%m%d-%H%M%S).log"
SPACE_YML="${ROOT}/architecture/knowledge-space.yml"
FULL=0

for arg in "$@"; do
  case "$arg" in
    --full) FULL=1 ;;
    -h|--help)
      echo "用法: bash scripts/verify.sh [--full]"
      exit 0
      ;;
  esac
done

log() {
  echo "[space-verify] $*" | tee -a "$LOG"
}

fail() {
  log "FAIL $*"
  exit 1
}

log "begin root=${ROOT} full=${FULL}"

[[ -f "$SPACE_YML" ]] || fail "缺少 ${SPACE_YML}"

for key in "id: aiforworldspace" "id: cmsai" "id: aiforworld" "id: ai-wiki" "id: autocar-wiki" "id: fanc-wiki" "id: resume" "bridges:"; do
  grep -q "$key" "$SPACE_YML" || fail "登记表缺少 ${key}"
done
log "yml ok"

if [[ -d "${ROOT}/CMSai/node_modules" ]]; then
  log "cmsai knowledge-space test"
  (
    cd "${ROOT}/CMSai"
    npx vitest run src/lib/knowledge-space.test.ts
  ) >>"$LOG" 2>&1 || fail "CMSai knowledge-space 单测失败，见 ${LOG}"
  log "cmsai test ok"
else
  log "skip cmsai test（无 node_modules）"
fi

if [[ "$FULL" == "1" ]]; then
  verify_site() {
    local name="$1" dir="$2" cmd="$3"
    log "verify ${name}"
    (
      cd "${ROOT}/${dir}"
      bash -c "$cmd"
    ) >>"$LOG" 2>&1 || fail "${name} verify 失败，见 ${LOG}"
  }
  verify_site "cmsai" "CMSai" "bash scripts/verify.sh"
  verify_site "aiforworld" "Aiforworld" "bash scripts/verify.sh"
  verify_site "resume" "personal" "bash scripts/verify.sh"
  verify_site "ai-wiki" "AI-Wiki" "bash verify.sh"
  verify_site "autocar-wiki" "Autocar-Wiki" "bash verify.sh"
  verify_site "fanc-wiki" "Fanc-Wiki" "bash verify.sh"
fi

log "done log=${LOG}"
echo "校验通过 日志 ${LOG}"
