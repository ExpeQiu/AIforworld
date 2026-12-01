#!/usr/bin/env bash
# 构建产品站并发布到 111.230.58.40，Nginx 反代 pd.aiforworld.cn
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
REMOTE_PATH="${DEPLOY_PATH:-/opt/products}"
USER="${DEPLOY_USER:-root}"
SSH_OPTS=(-o StrictHostKeyChecking=no -o BatchMode=yes)

if [ -n "${SSHPASS:-}" ] && command -v sshpass >/dev/null 2>&1; then
  SSH=(sshpass -e ssh "${SSH_OPTS[@]}")
  RSYNC_RSH="sshpass -e ssh ${SSH_OPTS[*]}"
else
  SSH=(ssh "${SSH_OPTS[@]}")
  RSYNC_RSH="ssh ${SSH_OPTS[*]}"
fi

export NEXT_DIST_DIR="${NEXT_DIST_DIR:-.next-prod}"
DIST="$NEXT_DIST_DIR"
export NODE_ENV=production
export PORT="${PORT:-3012}"
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://pd.aiforworld.cn}"
export NEXT_PUBLIC_RESUME_URL="${NEXT_PUBLIC_RESUME_URL:-https://qiubin.aiforworld.cn}"

if lsof -iTCP:3012 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "==> 检测到本机 :3012，停止产品站 dev"
  bash scripts/stop.sh || true
fi

echo "==> 生产构建 DIST=${DIST} SITE_URL=${NEXT_PUBLIC_SITE_URL}"
find "$ROOT" -name '._*' -delete 2>/dev/null || true
rm -rf "$DIST"
npx next build

STANDALONE="${DIST}/standalone"
if [ -f "${STANDALONE}/server.js" ]; then
  SRC="${STANDALONE}"
elif [ -f "${STANDALONE}/products/server.js" ]; then
  SRC="${STANDALONE}/products"
else
  echo "standalone server.js 未找到" >&2
  find "${STANDALONE}" -name server.js | head
  exit 1
fi

RELEASE="${ROOT}/.release"
rm -rf "$RELEASE"
mkdir -p "$RELEASE/${DIST}" "$RELEASE/acme/.well-known/acme-challenge" "$RELEASE/deploy"
cp -a "${SRC}/." "$RELEASE/"
cp -a "${DIST}/static" "$RELEASE/${DIST}/static"
if [ -d "${DIST}/server/vendor-chunks" ]; then
  mkdir -p "$RELEASE/${DIST}/server/vendor-chunks"
  cp -a "${DIST}/server/vendor-chunks/." "$RELEASE/${DIST}/server/vendor-chunks/"
fi
rm -rf "$RELEASE/content"
cp -a content "$RELEASE/content"
cp -a deploy/. "$RELEASE/deploy/"
find "$RELEASE" -name '._*' -delete 2>/dev/null || true

echo "==> 确保远程目录"
"${SSH[@]}" "${USER}@${HOST}" "mkdir -p ${REMOTE_PATH}/acme/.well-known/acme-challenge /var/log/products"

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

echo "==> 远程 .env / systemd / Nginx / 证书"
"${SSH[@]}" "${USER}@${HOST}" "bash -s" << REMOTE
set -euo pipefail
REMOTE_PATH="${REMOTE_PATH}"
DOMAIN=pd.aiforworld.cn
VHOST=/www/server/panel/vhost/nginx/\${DOMAIN}.conf
CERT_DIR=/www/server/panel/vhost/cert/\${DOMAIN}
CMSAI_ENV=/opt/cmsai/.env

cat > "\${REMOTE_PATH}/.env" << ENV
NODE_ENV=production
PORT=3012
HOSTNAME=127.0.0.1
NEXT_PUBLIC_SITE_URL=https://pd.aiforworld.cn
NEXT_PUBLIC_RESUME_URL=https://qiubin.aiforworld.cn
RESUME_CONTENT_ROOT=/opt/cmsai-sites/resume/content
ENV
chmod 600 "\${REMOTE_PATH}/.env"

if [ -f "\${CMSAI_ENV}" ]; then
  grep -q '^SITE_PRODUCTS_ROOT=' "\${CMSAI_ENV}" || echo 'SITE_PRODUCTS_ROOT="/opt/products"' >> "\${CMSAI_ENV}"
  grep -q '^PRODUCT_PUBLIC_URL=' "\${CMSAI_ENV}" || echo 'PRODUCT_PUBLIC_URL="https://pd.aiforworld.cn"' >> "\${CMSAI_ENV}"
fi

mkdir -p "\${REMOTE_PATH}/acme/.well-known/acme-challenge" /var/log/products "\${CERT_DIR}"
cp -a "\${REMOTE_PATH}/deploy/products.service" /etc/systemd/system/products.service
systemctl daemon-reload
systemctl enable products.service
systemctl restart products.service
for i in \$(seq 1 30); do
  if curl -sf --max-time 2 http://127.0.0.1:3012/ >/dev/null 2>&1; then
    echo "products healthy"
    break
  fi
  sleep 1
done
systemctl is-active products.service

if [ ! -f "\${CERT_DIR}/fullchain.pem" ]; then
  cp -a "\${REMOTE_PATH}/deploy/nginx-pd-http.conf" "\${VHOST}"
  nginx -t
  nginx -s reload
  /root/.acme.sh/acme.sh --home /root/.acme.sh --set-default-ca --server letsencrypt
  /root/.acme.sh/acme.sh --home /root/.acme.sh --issue -d "\${DOMAIN}" -w "\${REMOTE_PATH}/acme" --keylength 2048
  /root/.acme.sh/acme.sh --home /root/.acme.sh --install-cert -d "\${DOMAIN}" \
    --fullchain-file "\${CERT_DIR}/fullchain.pem" \
    --key-file "\${CERT_DIR}/privkey.pem" \
    --reloadcmd "nginx -t && nginx -s reload"
fi

cp -a "\${REMOTE_PATH}/deploy/nginx-pd.conf" "\${VHOST}"
nginx -t
nginx -s reload
curl -sf --max-time 8 -o /dev/null -w "local %{http_code}\n" http://127.0.0.1:3012/
curl -sk --max-time 12 -o /dev/null -w "https %{http_code}\n" https://pd.aiforworld.cn/
REMOTE

echo "==> 已发布 https://pd.aiforworld.cn  (${USER}@${HOST}:${REMOTE_PATH})"
