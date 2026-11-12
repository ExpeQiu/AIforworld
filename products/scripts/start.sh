#!/usr/bin/env bash
# 产品站本地启动：macOS launchd KeepAlive + 健康检查（禁止只靠 nohup）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-3012}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"
LABEL="cn.aiforworld.products"
SUPPORT_DIR="${HOME}/Library/Application Support/products-site"
LOG_DIR="${SUPPORT_DIR}/logs"
RUN_SCRIPT="${SUPPORT_DIR}/run-dev.sh"
PLIST="${HOME}/Library/LaunchAgents/${LABEL}.plist"
PID_FILE="${ROOT}/.products.pid"
UID_NUM="$(id -u)"
STAMP="$(date +%Y%m%d-%H%M%S)"
LOCAL_LOG_DIR="${ROOT}/logs"
LOG="${LOCAL_LOG_DIR}/products-start-${STAMP}.log"

mkdir -p "$LOG_DIR" "$LOCAL_LOG_DIR" "${HOME}/Library/LaunchAgents"

log() {
  echo "[products-start] $*" | tee -a "$LOG"
}

if curl -sf "$BASE_URL/" >/dev/null 2>&1; then
  log "already healthy url=${BASE_URL}"
  exit 0
fi

# 清旧 launchd / 端口 / pid
if command -v launchctl >/dev/null 2>&1; then
  launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
fi
if command -v lsof >/dev/null 2>&1; then
  PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
  if [[ -n "${PIDS}" ]]; then
    log "clearing port ${PORT}: ${PIDS}"
    # shellcheck disable=SC2086
    kill ${PIDS} 2>/dev/null || true
    sleep 1
  fi
fi
rm -f "$PID_FILE"

if [[ ! -d "${ROOT}/node_modules" ]]; then
  log "installing dependencies"
  (cd "$ROOT" && npm install) >>"$LOG" 2>&1
fi

if [[ ! -d "${ROOT}/node_modules/@next/swc-darwin-arm64" ]] && [[ "$(uname -m)" == "arm64" ]]; then
  NEXT_VER="$(node -p "require('${ROOT}/node_modules/next/package.json').version" 2>/dev/null || true)"
  if [[ -n "${NEXT_VER}" ]]; then
    log "installing @next/swc-darwin-arm64@${NEXT_VER}"
    (cd "$ROOT" && npm install --no-save --no-package-lock "@next/swc-darwin-arm64@${NEXT_VER}") >>"$LOG" 2>&1 || true
  fi
fi

if [[ ! -f "${ROOT}/.env.local" && -f "${ROOT}/.env.example" ]]; then
  cp "${ROOT}/.env.example" "${ROOT}/.env.local"
  log "copied .env.example -> .env.local"
fi

NODE_BIN="$(command -v node || true)"
NEXT_ENTRY="${ROOT}/node_modules/next/dist/bin/next"
if [[ -z "$NODE_BIN" ]]; then
  log "node not found in PATH" >&2
  exit 1
fi
if [[ ! -f "$NEXT_ENTRY" ]]; then
  log "next entry missing: ${NEXT_ENTRY}" >&2
  exit 1
fi

cat >"$RUN_SCRIPT" <<EOF
#!/bin/bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:\${PATH:-}"
export PORT="${PORT}"
cd "${ROOT}"
exec "${NODE_BIN}" "${NEXT_ENTRY}" dev -H "${HOST}" -p "${PORT}"
EOF
chmod +x "$RUN_SCRIPT"

start_from_shell() {
  log "launchd unavailable/failed; daemonize via python setsid"
  : >"${LOCAL_LOG_DIR}/dev.log"
  python3 - "$ROOT" "$PORT" "$PID_FILE" "${LOCAL_LOG_DIR}/dev.log" "$NODE_BIN" "$NEXT_ENTRY" "$HOST" <<'PY'
import os, sys
root, port, pid_file, log_file, node_bin, next_entry, host = sys.argv[1:8]
if os.fork() > 0:
    raise SystemExit(0)
os.setsid()
os.chdir(root)
os.environ["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + os.environ.get("PATH", "")
os.environ["PORT"] = port
log = os.open(log_file, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o644)
os.dup2(log, 1)
os.dup2(log, 2)
pid = os.fork()
if pid > 0:
    with open(pid_file, "w", encoding="utf-8") as fh:
        fh.write(str(pid))
    raise SystemExit(0)
os.execv(node_bin, [node_bin, next_entry, "dev", "-H", host, "-p", port])
PY
}

if [[ "$(uname -s)" == "Darwin" ]] && command -v launchctl >/dev/null 2>&1; then
  # iCloud / 外置盘 / 文稿：launchd TCC 可能读不了，改 setsid
  if [[ "$ROOT" == *"Mobile Documents"* || "$ROOT" == /Volumes/* || "$ROOT" == "$HOME/Documents"* ]]; then
    start_from_shell
  else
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
    log "bootstrap launchd ${LABEL}"
    if ! launchctl bootstrap "gui/${UID_NUM}" "$PLIST" 2>>"$LOG"; then
      log "launchd bootstrap failed, fallback"
      start_from_shell
    fi
  fi
else
  start_from_shell
fi

log "waiting health ${BASE_URL}"
for _ in $(seq 1 90); do
  if curl -sf "$BASE_URL/" >/dev/null 2>&1; then
    LISTEN_PID="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null | head -1 || true)"
    if [[ -n "${LISTEN_PID}" ]]; then
      echo "${LISTEN_PID}" >"$PID_FILE"
    fi
    log "ok url=${BASE_URL} pid=$(cat "$PID_FILE" 2>/dev/null || echo unknown) launchd=${LABEL}"
    log "logs ${LOG} ${LOG_DIR}/stdout.log ${LOG_DIR}/stderr.log"
    exit 0
  fi
  sleep 1
done

log "health timeout" >&2
tail -n 50 "${LOG_DIR}/stderr.log" >&2 2>/dev/null || true
tail -n 50 "${LOCAL_LOG_DIR}/dev.log" >&2 2>/dev/null || true
exit 1
