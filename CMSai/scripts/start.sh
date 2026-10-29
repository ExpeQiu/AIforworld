#!/usr/bin/env bash
# CMSai 启动：local（默认）/ docker / cloud
# 健康检查通过才算成功。macOS 用 launchd KeepAlive，禁止只靠 nohup。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

MODE="${1:-local}"
PORT="${PORT:-3020}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"
RUNTIME_DIR="${HOME}/Library/cmsai"
LABEL="com.cmsai.web"
PLIST_DST="${RUNTIME_DIR}/${LABEL}.plist"
UID_NUM="$(id -u)"
LOG_DIR="${RUNTIME_DIR}/logs"

usage() {
  cat <<EOF
用法: bash scripts/start.sh [local|docker|cloud]

  local   本机 Next dev + Prisma SQLite（默认，macOS 走 launchd）
  docker  docker compose up
  cloud   打印云部署检查项（不启动进程）
EOF
}

mkdir -p "$ROOT/storage" "$ROOT/logs" "$RUNTIME_DIR" "$LOG_DIR"

if [[ "$MODE" == "-h" || "$MODE" == "--help" ]]; then
  usage
  exit 0
fi

prepare_env() {
  if [[ ! -f "$ROOT/.env.local" ]]; then
    cp "$ROOT/.env.example" "$ROOT/.env.local"
    echo "[start] 已从 .env.example 创建 .env.local"
  fi
  set -a
  # shellcheck disable=SC1091
  source "$ROOT/.env.local"
  set +a
  PORT="${PORT:-3020}"
  BASE_URL="http://${HOST}:${PORT}"
}

install_deps() {
  if [[ ! -d "$ROOT/node_modules" ]]; then
    echo "[start] installing dependencies..."
    if command -v pnpm >/dev/null 2>&1; then
      pnpm install
    else
      npm install
    fi
  fi
}

prepare_db() {
  echo "[start] prisma generate + db push + seed"
  npx prisma generate
  npx prisma db push --skip-generate --accept-data-loss
  npm run db:seed
}

health_wait() {
  echo "[start] waiting health ${BASE_URL}/api/health"
  for _ in $(seq 1 90); do
    if curl -sf "${BASE_URL}/api/health" >/dev/null 2>&1; then
      echo "[start] ok url=${BASE_URL} mode=${MODE}"
      return 0
    fi
    sleep 1
  done
  echo "[start] health check timeout; see ${LOG_DIR}" >&2
  tail -n 40 "${LOG_DIR}/stderr.log" 2>/dev/null || true
  tail -n 40 "$ROOT/logs/dev.log" 2>/dev/null || true
  return 1
}

start_from_shell() {
  local pid_file="$ROOT/storage/cmsai-dev.pid"
  local log_file="$ROOT/logs/dev.log"
  if curl -sf "${BASE_URL}/api/health" >/dev/null 2>&1; then
    echo "[start] already healthy ${BASE_URL}"
    return 0
  fi
  echo "[start] launching next in a new session (launchd 读不了该路径)"
  : >"$log_file"
  python3 - "$ROOT" "$PORT" "$pid_file" "$log_file" <<'PY'
import os, sys
root, port, pid_file, log_file = sys.argv[1:5]
if os.fork() > 0:
    raise SystemExit(0)
os.setsid()
os.chdir(root)
os.environ["NEXT_DIST_DIR"] = ".next-dev"
os.environ["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + os.environ.get("PATH", "")
log = os.open(log_file, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o644)
os.dup2(log, 1)
os.dup2(log, 2)
pid = os.fork()
if pid > 0:
    with open(pid_file, "w", encoding="utf-8") as fh:
        fh.write(str(pid))
    raise SystemExit(0)
os.execvp("npx", ["npx", "next", "dev", "-H", "127.0.0.1", "-p", port])
PY
  health_wait
}

start_local() {
  prepare_env
  install_deps
  prepare_db

  if command -v launchctl >/dev/null 2>&1; then
    launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
  fi

  # iCloud、外置盘、文稿：launchd TCC 读不了源码，改由当前 shell 拉起
  if [[ "$ROOT" == *"Mobile Documents"* || "$ROOT" == /Volumes/* || "$ROOT" == "$HOME/Documents"* ]]; then
    start_from_shell
    return
  fi

  if [[ "$(uname -s)" == "Darwin" ]] && command -v launchctl >/dev/null 2>&1; then
    cat > "${RUNTIME_DIR}/run-dev.sh" <<EOF
#!/usr/bin/env bash
set -euo pipefail
cd $(printf '%q' "$ROOT")
if [[ -f .env.local ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env.local
  set +a
fi
export PATH="/opt/homebrew/bin:/usr/local/bin:\$PATH"
export NEXT_DIST_DIR=".next-dev"
PORT="\${PORT:-3020}"
exec npx next dev -H 127.0.0.1 -p "\$PORT"
EOF
    chmod +x "${RUNTIME_DIR}/run-dev.sh"

    cat > "$PLIST_DST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${LABEL}</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>WorkingDirectory</key>
  <string>${RUNTIME_DIR}</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>${RUNTIME_DIR}/run-dev.sh</string>
  </array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>CMSAI_ROOT</key>
    <string>${ROOT}</string>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
  </dict>
  <key>StandardOutPath</key>
  <string>${LOG_DIR}/stdout.log</string>
  <key>StandardErrorPath</key>
  <string>${LOG_DIR}/stderr.log</string>
</dict>
</plist>
EOF

    launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
    if launchctl bootstrap "gui/${UID_NUM}" "$PLIST_DST"; then
      echo "[start] launchd bootstrap ${LABEL}"
      health_wait
      return
    fi
    echo "[start] launchd bootstrap failed, fallback to current shell"
    start_from_shell
    return
  fi

  echo "[start] 非 macOS launchd，使用前台提示：请另开终端执行 npm run dev" >&2
  echo "[start] 或手动: CMSAI_ROOT=$ROOT bash $ROOT/scripts/run-dev.sh" >&2
  exit 1
}

start_docker() {
  prepare_env
  if ! command -v docker >/dev/null 2>&1; then
    echo "[start] 未找到 docker" >&2
    exit 1
  fi
  docker compose up -d --build
  health_wait
}

start_cloud() {
  echo "[start] cloud 模式：请在目标机配置 .env.local 后执行"
  echo "  npm ci && npx prisma generate && npx prisma db push && npm run build && npm start"
  echo "  健康检查: GET /api/health"
  exit 0
}

case "$MODE" in
  local) start_local ;;
  docker) start_docker ;;
  cloud) start_cloud ;;
  *) usage; exit 1 ;;
esac
