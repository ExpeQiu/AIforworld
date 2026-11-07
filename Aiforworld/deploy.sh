#!/usr/bin/env bash
# 构建 Aiforworld 并发布到 111.230.58.40，Nginx 反代 www.aiforworld.cn
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

HOST="${DEPLOY_HOST:-111.230.58.40}"
REMOTE_PATH="${DEPLOY_PATH:-/opt/aiforworld}"
USER="${DEPLOY_USER:-root}"
SSH_OPTS=(-o StrictHostKeyChecking=no)

if [ -n "${SSHPASS:-}" ] && command -v sshpass >/dev/null 2>&1; then
  SSH=(sshpass -e ssh "${SSH_OPTS[@]}")
  RSYNC_RSH="sshpass -e ssh ${SSH_OPTS[*]}"
else
  SSH=(ssh "${SSH_OPTS[@]}")
  RSYNC_RSH="ssh ${SSH_OPTS[*]}"
fi

# 与本地 next dev 隔离，避免污染 .next（曾导致 articles 打成 runtime.dev）
export NEXT_DIST_DIR="${NEXT_DIST_DIR:-.next-prod}"
DIST="$NEXT_DIST_DIR"

# 若本机 3010 上跑着本仓库的 next dev，先停掉，避免争抢构建产物
if lsof -iTCP:3010 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "==> 检测到本机 :3010，尝试停止本仓库 next dev"
  pkill -f "${ROOT}/node_modules/next/dist/bin/next" 2>/dev/null || true
  sleep 1
fi

export NODE_ENV=production
export PORT="${PORT:-3010}"
export CMS_MOCK_MODE=true
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://www.aiforworld.cn}"
export NEXT_PUBLIC_AI_WIKI_URL="${NEXT_PUBLIC_AI_WIKI_URL:-https://aiwiki.aiforworld.cn}"
export NEXT_PUBLIC_AUTOCAR_WIKI_URL="${NEXT_PUBLIC_AUTOCAR_WIKI_URL:-https://autocar.aiforworld.cn}"
export NEXT_PUBLIC_FANC_WIKI_URL="${NEXT_PUBLIC_FANC_WIKI_URL:-https://fanc.aiforworld.cn}"

echo "==> 生产构建 DIST=${DIST} SITE_URL=${NEXT_PUBLIC_SITE_URL} MOCK=${CMS_MOCK_MODE}"
rm -rf "$DIST"
npx next build

STANDALONE="${DIST}/standalone"
if [ -f "${STANDALONE}/server.js" ]; then
  SRC="${STANDALONE}"
elif [ -f "${STANDALONE}/Aiforworld/server.js" ]; then
  SRC="${STANDALONE}/Aiforworld"
else
  echo "standalone server.js 未找到" >&2
  find "${STANDALONE}" -name server.js | head
  exit 1
fi

RELEASE="${ROOT}/.release"
rm -rf "$RELEASE"
mkdir -p "$RELEASE/${DIST}" "$RELEASE/public" "$RELEASE/acme/.well-known/acme-challenge" "$RELEASE/deploy"
cp -a "${SRC}/." "$RELEASE/"
cp -a "${DIST}/static" "$RELEASE/${DIST}/static"
# pnpm standalone 偶发漏拷 vendor-chunks，有则补齐
if [ -d "${DIST}/server/vendor-chunks" ]; then
  mkdir -p "$RELEASE/${DIST}/server/vendor-chunks"
  cp -a "${DIST}/server/vendor-chunks/." "$RELEASE/${DIST}/server/vendor-chunks/"
fi
if [ -d public ] && [ "$(ls -A public 2>/dev/null || true)" ]; then
  cp -a public/. "$RELEASE/public/"
fi
cp -a content "$RELEASE/content"
cp -a deploy/. "$RELEASE/deploy/"
find "$RELEASE" -name '._*' -delete 2>/dev/null || true

# 冒烟：拒绝带 runtime.dev 的 articles 产物上线
if grep -R --quiet 'app-page.runtime.dev.js' "$RELEASE/${DIST}/server/app" 2>/dev/null; then
  echo "FAIL: 发布包含 app-page.runtime.dev.js，疑似被本地 next dev 污染" >&2
  exit 1
fi

echo "==> 确保远程目录"
"${SSH[@]}" "${USER}@${HOST}" "mkdir -p ${REMOTE_PATH} ${REMOTE_PATH}/acme/.well-known/acme-challenge /var/log/aiforworld"

echo "==> 备份远程（若已有产物）"
"${SSH[@]}" "${USER}@${HOST}" "if [ -f ${REMOTE_PATH}/server.js ]; then cp -a ${REMOTE_PATH} ${REMOTE_PATH}.bak.\$(date +%Y%m%d%H%M); fi"

echo "==> rsync 到 ${USER}@${HOST}:${REMOTE_PATH}"
rsync -avz --delete \
  -e "$RSYNC_RSH" \
  --exclude '.env' \
  --exclude 'acme/' \
  --exclude 'logs/' \
  --exclude '._*' \
  --exclude '.DS_Store' \
  "${RELEASE}/" "${USER}@${HOST}:${REMOTE_PATH}/"

echo "==> 远程 .env / systemd / 启动"
"${SSH[@]}" "${USER}@${HOST}" "bash -s" << REMOTE
set -euo pipefail
REMOTE_PATH="${REMOTE_PATH}"
if [ ! -f "\${REMOTE_PATH}/.env" ]; then
  cat > "\${REMOTE_PATH}/.env" << 'ENV'
NODE_ENV=production
PORT=3010
HOSTNAME=127.0.0.1
CMS_MOCK_MODE=true
NEXT_PUBLIC_SITE_URL=https://www.aiforworld.cn
NEXT_PUBLIC_AI_WIKI_URL=https://aiwiki.aiforworld.cn
NEXT_PUBLIC_AUTOCAR_WIKI_URL=https://autocar.aiforworld.cn
NEXT_PUBLIC_FANC_WIKI_URL=https://fanc.aiforworld.cn
ENV
fi
mkdir -p "\${REMOTE_PATH}/acme/.well-known/acme-challenge" /var/log/aiforworld
cp -a "\${REMOTE_PATH}/deploy/aiforworld.service" /etc/systemd/system/aiforworld.service
systemctl daemon-reload
systemctl enable aiforworld.service
systemctl restart aiforworld.service
for i in \$(seq 1 30); do
  if curl -sf --max-time 2 http://127.0.0.1:3010/ >/dev/null 2>&1; then
    echo "aiforworld healthy"
    break
  fi
  sleep 1
done
systemctl is-active aiforworld.service
ss -tlnp | grep 3010 || true
curl -sI --max-time 8 http://127.0.0.1:3010/ | head -8
REMOTE

echo "==> 应用已发布 ${USER}@${HOST}:${REMOTE_PATH}  本机 127.0.0.1:3010"
echo "==> 站点: https://www.aiforworld.cn"
