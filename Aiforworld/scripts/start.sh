#!/usr/bin/env bash
# Aiforworld 本地启动：launchd KeepAlive + 健康检查
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-3010}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"
LABEL="cn.aiforworld.web"
SUPPORT_DIR="${HOME}/Library/Application Support/aiforworld"
LOG_DIR="${SUPPORT_DIR}/logs"
RUN_SCRIPT="${SUPPORT_DIR}/run-dev.sh"
PLIST="${HOME}/Library/LaunchAgents/${LABEL}.plist"
UID_NUM="$(id -u)"
CLEAN_NEXT="${CLEAN_NEXT:-1}"

mkdir -p "$LOG_DIR" "${HOME}/Library/LaunchAgents"

# 已健康则直接成功
if curl -sf "$BASE_URL/" >/dev/null 2>&1; then
  echo "[start] already healthy url=${BASE_URL}"
  exit 0
fi

# 卸掉旧服务 / 清端口
launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
if command -v lsof >/dev/null 2>&1; then
  PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
  if [[ -n "${PIDS}" ]]; then
    # shellcheck disable=SC2086
    kill ${PIDS} 2>/dev/null || true
    sleep 1
  fi
fi
rm -f "${ROOT}/.aiforworld.pid"

if [[ ! -d "${ROOT}/node_modules" ]]; then
  echo "[start] installing dependencies..."
  (cd "$ROOT" && if command -v pnpm >/dev/null 2>&1; then pnpm install; else npm install; fi)
fi

# iCloud 路径下 .next 易损坏，导致 /_next/static 404
if [[ "$CLEAN_NEXT" == "1" ]]; then
  echo "[start] clearing .next cache (CLEAN_NEXT=1)"
  rm -rf "${ROOT}/.next"
fi

PNPM_BIN="$(command -v pnpm || true)"
NODE_BIN="$(command -v node || true)"
NEXT_ENTRY="${ROOT}/node_modules/next/dist/bin/next"
if [[ -z "$NODE_BIN" ]]; then
  echo "[start] node not found in PATH" >&2
  exit 1
fi
if [[ ! -f "$NEXT_ENTRY" ]]; then
  echo "[start] next entry missing: ${NEXT_ENTRY}" >&2
  exit 1
fi

# 允许启动时覆盖 mock（launchd 不继承交互 shell 的 env）
CMS_MOCK_MODE_VALUE="${CMS_MOCK_MODE:-}"
CMS_CONTENT_FALLBACK_VALUE="${CMS_CONTENT_FALLBACK:-}"

# 运行脚本放本机无空格路径，避免 launchd EX_CONFIG
cat >"$RUN_SCRIPT" <<EOF
#!/bin/bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:\${PATH:-}"
export PORT="${PORT}"
if [[ -n "${CMS_MOCK_MODE_VALUE}" ]]; then
  export CMS_MOCK_MODE="${CMS_MOCK_MODE_VALUE}"
fi
if [[ -n "${CMS_CONTENT_FALLBACK_VALUE}" ]]; then
  export CMS_CONTENT_FALLBACK="${CMS_CONTENT_FALLBACK_VALUE}"
fi
cd "${ROOT}"
exec "${NODE_BIN}" "${NEXT_ENTRY}" dev -H "${HOST}" -p "${PORT}"
EOF
chmod +x "$RUN_SCRIPT"

cat >"$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${RUN_SCRIPT}</string>
  </array>
  <key>WorkingDirectory</key>
  <string>${SUPPORT_DIR}</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>${LOG_DIR}/stdout.log</string>
  <key>StandardErrorPath</key>
  <string>${LOG_DIR}/stderr.log</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
    <key>PORT</key>
    <string>${PORT}</string>
  </dict>
</dict>
</plist>
EOF

echo "[start] bootstrap launchd ${LABEL}"
launchctl bootstrap "gui/${UID_NUM}" "$PLIST" 2>/dev/null || launchctl kickstart -k "gui/${UID_NUM}/${LABEL}"

echo "[start] waiting health ${BASE_URL}"
for _ in $(seq 1 90); do
  if curl -sf "$BASE_URL/" >/dev/null 2>&1; then
    # 校验关键静态资源（避免 HTML 200 但 chunk 404）
    MAIN_CODE="$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/_next/static/chunks/main-app.js" || true)"
    if [[ "$MAIN_CODE" == "200" ]]; then
      echo "[start] ok url=${BASE_URL} launchd=${LABEL}"
      echo "[start] logs: ${LOG_DIR}/stdout.log ${LOG_DIR}/stderr.log"
      exit 0
    fi
    echo "[start] waiting assets (main-app.js=${MAIN_CODE})..."
  fi
  sleep 1
done

echo "[start] health/assets timeout" >&2
echo "---- stderr ----" >&2
tail -n 50 "${LOG_DIR}/stderr.log" 2>/dev/null >&2 || true
echo "---- stdout ----" >&2
tail -n 50 "${LOG_DIR}/stdout.log" 2>/dev/null >&2 || true
launchctl print "gui/${UID_NUM}/${LABEL}" 2>/dev/null | head -40 >&2 || true
exit 1
