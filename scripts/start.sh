#!/usr/bin/env bash
# 知识空间启动：默认 CMSai + Aiforworld；--resume 履历站；--wikis 三座 Wiki
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="${ROOT}/logs"
mkdir -p "$LOG_DIR"
STAMP="$(date +%Y%m%d-%H%M%S)"
LOG="${LOG_DIR}/space-start-${STAMP}.log"

WITH_WIKIS=0
WITH_RESUME=0
for arg in "$@"; do
  case "$arg" in
    --wikis) WITH_WIKIS=1 ;;
    --resume) WITH_RESUME=1 ;;
    -h|--help)
      cat <<EOF
用法: bash scripts/start.sh [--resume] [--wikis]

  默认     启动 CMSai(:3020) 与 Aiforworld(:3010)
  --resume 另起履历站 personal(:3011)
  --wikis  另起 AI-Wiki(:4321) Autocar-Wiki(:4322) Fanc-Wiki(:4323)
EOF
      exit 0
      ;;
  esac
done

log() {
  echo "[space-start] $*" | tee -a "$LOG"
}

start_site() {
  local name="$1" dir="$2" cmd="$3"
  log "start ${name} dir=${dir}"
  (
    cd "${ROOT}/${dir}"
    bash -c "$cmd"
  ) >>"$LOG" 2>&1
  log "ok ${name}"
}

log "begin root=${ROOT} resume=${WITH_RESUME} wikis=${WITH_WIKIS}"

start_site "cmsai" "CMSai" "bash scripts/start.sh"
start_site "aiforworld" "Aiforworld" "bash scripts/start.sh"

if [[ "$WITH_RESUME" == "1" ]]; then
  start_site "resume" "personal" "bash scripts/start.sh"
fi

if [[ "$WITH_WIKIS" == "1" ]]; then
  mkdir -p \
    "${ROOT}/AI-Wiki/scripts/logs" \
    "${ROOT}/Autocar-Wiki/scripts/logs" \
    "${ROOT}/Fanc-Wiki/scripts/logs"
  PORT=4321 start_site "ai-wiki" "AI-Wiki" "bash start.sh"
  PORT=4322 start_site "autocar-wiki" "Autocar-Wiki" "bash start.sh"
  PORT=4323 start_site "fanc-wiki" "Fanc-Wiki" "bash start.sh"
fi

log "done cms=http://127.0.0.1:3020 portal=http://127.0.0.1:3010 resume=${WITH_RESUME} log=${LOG}"
echo "门户 http://127.0.0.1:3010/space"
echo "后台 http://127.0.0.1:3020"
if [[ "$WITH_RESUME" == "1" ]]; then
  echo "履历 http://127.0.0.1:3011"
fi
echo "日志 ${LOG}"
