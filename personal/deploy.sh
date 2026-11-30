#!/usr/bin/env bash
# 构建履历站并发布到 111.230.58.40，Nginx 反代 qiubin.aiforworld.cn
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
SPACE="$(cd "$ROOT/.." && pwd)"
cd "$ROOT"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

: "${SITE_ACCESS_CODE:?需要 SITE_ACCESS_CODE}"

HOST="${DEPLOY_HOST:-111.230.58.40}"
REMOTE_PATH="${DEPLOY_PATH:-/opt/resume}"
USER="${DEPLOY_USER:-root}"
SSH_OPTS=(-o StrictHostKeyChecking=no -o BatchMode=yes)
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p "${ROOT}/logs"
LOG="${ROOT}/logs/deploy-${STAMP}.log"
exec > >(tee -a "$LOG") 2>&1
echo "==> deploy log ${LOG}"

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
export PORT="${PORT:-3011}"
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://qiubin.aiforworld.cn}"
export NEXT_PUBLIC_PRODUCT_URL="${NEXT_PUBLIC_PRODUCT_URL:-https://pd.aiforworld.cn}"
# 生产构建必须用公网 wiki 地址：.env.local 里 NEXT_PUBLIC_WIKI_LOCAL=true 会被 Next 在构建期内联，导致线上 wiki 入口渲染成 http://127.0.0.1:432x 死链
export NEXT_PUBLIC_WIKI_LOCAL=false

if lsof -iTCP:3011 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "==> 检测到本机 :3011，停止履历站 dev"
  bash scripts/stop.sh || true
fi

echo "==> 生产构建 DIST=${DIST} SITE_URL=${NEXT_PUBLIC_SITE_URL} gate=on"
find "$ROOT" -name '._*' -delete 2>/dev/null || true
rm -rf "$DIST"
npx next build

STANDALONE="${DIST}/standalone"
if [ -f "${STANDALONE}/server.js" ]; then
  SRC="${STANDALONE}"
elif [ -f "${STANDALONE}/personal/server.js" ]; then
  SRC="${STANDALONE}/personal"
else
  echo "standalone server.js 未找到" >&2
  find "${STANDALONE}" -name server.js | head
  exit 1
fi

RELEASE="${ROOT}/.release"
rm -rf "$RELEASE"
mkdir -p "$RELEASE/${DIST}" "$RELEASE/acme/.well-known/acme-challenge" "$RELEASE/deploy" "$RELEASE/architecture"
cp -a "${SRC}/." "$RELEASE/"
cp -a "${DIST}/static" "$RELEASE/${DIST}/static"
if [ -d "${DIST}/server/vendor-chunks" ]; then
  mkdir -p "$RELEASE/${DIST}/server/vendor-chunks"
  cp -a "${DIST}/server/vendor-chunks/." "$RELEASE/${DIST}/server/vendor-chunks/"
fi
cp -a content "$RELEASE/content"
cp -a "${SPACE}/architecture/knowledge-space.yml" "$RELEASE/architecture/knowledge-space.yml"
cp -a "${SPACE}/architecture/content-paths.json" "$RELEASE/architecture/content-paths.json"
cp -a deploy/. "$RELEASE/deploy/"
find "$RELEASE" -name '._*' -delete 2>/dev/null || true

echo "==> 确保远程目录"
"${SSH[@]}" "${USER}@${HOST}" "mkdir -p ${REMOTE_PATH}/acme/.well-known/acme-challenge /var/log/resume /opt/cmsai-sites/resume/content"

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

rsync -az --delete -e "$RSYNC_RSH" \
  "${ROOT}/content/" "${USER}@${HOST}:/opt/cmsai-sites/resume/content/"

"${SSH[@]}" "${USER}@${HOST}" "chmod 755 ${REMOTE_PATH} ${REMOTE_PATH}/acme ${REMOTE_PATH}/acme/.well-known ${REMOTE_PATH}/acme/.well-known/acme-challenge"

echo "==> 远程 .env / systemd / Nginx / 证书"
"${SSH[@]}" "${USER}@${HOST}" "bash -s" << REMOTE
set -euo pipefail
REMOTE_PATH="${REMOTE_PATH}"
DOMAIN=qiubin.aiforworld.cn
VHOST=/www/server/panel/vhost/nginx/\${DOMAIN}.conf
CERT_DIR=/www/server/panel/vhost/cert/\${DOMAIN}

cat > "\${REMOTE_PATH}/.env" << ENV
NODE_ENV=production
PORT=3011
HOSTNAME=127.0.0.1
NEXT_PUBLIC_SITE_URL=https://qiubin.aiforworld.cn
NEXT_PUBLIC_PRODUCT_URL=https://pd.aiforworld.cn
PRODUCT_CONTENT_ROOT=/opt/products/content
CONTENT_PATHS_FILE=/opt/resume/architecture/content-paths.json
SITE_ACCESS_CODE=${SITE_ACCESS_CODE}
ENV
chmod 600 "\${REMOTE_PATH}/.env"

mkdir -p "\${REMOTE_PATH}/acme/.well-known/acme-challenge" /var/log/resume "\${CERT_DIR}"
cp -a "\${REMOTE_PATH}/deploy/resume.service" /etc/systemd/system/resume.service
systemctl daemon-reload
systemctl enable resume.service
systemctl restart resume.service
for i in \$(seq 1 30); do
  if curl -sf --max-time 2 http://127.0.0.1:3011/access >/dev/null 2>&1; then
    echo "resume healthy"
    break
  fi
  sleep 1
done
systemctl is-active resume.service

if [ ! -f "\${CERT_DIR}/fullchain.pem" ]; then
  cp -a "\${REMOTE_PATH}/deploy/nginx-qiubin-http.conf" "\${VHOST}"
  /www/server/nginx/sbin/nginx -c /www/server/nginx/conf/nginx.conf -t
  /www/server/nginx/sbin/nginx -c /www/server/nginx/conf/nginx.conf -s reload
  /root/.acme.sh/acme.sh --home /root/.acme.sh --set-default-ca --server letsencrypt
  /root/.acme.sh/acme.sh --home /root/.acme.sh --issue -d "\${DOMAIN}" -w "\${REMOTE_PATH}/acme" --keylength 2048
  /root/.acme.sh/acme.sh --home /root/.acme.sh --install-cert -d "\${DOMAIN}" \
    --fullchain-file "\${CERT_DIR}/fullchain.pem" \
    --key-file "\${CERT_DIR}/privkey.pem" \
    --reloadcmd "/www/server/nginx/sbin/nginx -c /www/server/nginx/conf/nginx.conf -t && /www/server/nginx/sbin/nginx -c /www/server/nginx/conf/nginx.conf -s reload"
fi

cp -a "\${REMOTE_PATH}/deploy/nginx-qiubin.conf" "\${VHOST}"
/www/server/nginx/sbin/nginx -c /www/server/nginx/conf/nginx.conf -t
/www/server/nginx/sbin/nginx -c /www/server/nginx/conf/nginx.conf -s reload
curl -sf --max-time 8 -o /dev/null -w "local %{http_code}\n" http://127.0.0.1:3011/access
curl -sk --max-time 12 -o /dev/null -w "https %{http_code}\n" https://qiubin.aiforworld.cn/access
REMOTE

echo "==> 已发布 https://qiubin.aiforworld.cn  (${USER}@${HOST}:${REMOTE_PATH})"
