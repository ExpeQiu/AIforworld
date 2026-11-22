#!/usr/bin/env bash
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
REMOTE_PATH="${DEPLOY_PATH:-/opt/ai-wiki/dist}"
USER="${DEPLOY_USER:-root}"
SSH_OPTS=(-o StrictHostKeyChecking=no)

# 支持：export SSHPASS='...' 后走 sshpass；否则用本机 SSH 密钥
if [ -n "${SSHPASS:-}" ] && command -v sshpass >/dev/null 2>&1; then
  SSH=(sshpass -e ssh "${SSH_OPTS[@]}")
  RSYNC_RSH="sshpass -e ssh ${SSH_OPTS[*]}"
else
  SSH=(ssh "${SSH_OPTS[@]}")
  RSYNC_RSH="ssh ${SSH_OPTS[*]}"
fi

echo "==> 本地验证"
bash verify.sh

echo "==> 确保远程目录存在"
"${SSH[@]}" "${USER}@${HOST}" "mkdir -p /opt/ai-wiki && mkdir -p ${REMOTE_PATH}"

echo "==> 备份远程 dist"
"${SSH[@]}" "${USER}@${HOST}" "[ -d ${REMOTE_PATH} ] && [ \"\$(ls -A ${REMOTE_PATH} 2>/dev/null)\" ] && cp -a ${REMOTE_PATH} ${REMOTE_PATH}.bak.\$(date +%Y%m%d%H%M) || true"

echo "==> rsync 部署到 ${USER}@${HOST}:${REMOTE_PATH}"
rsync -avz --delete \
  -e "$RSYNC_RSH" \
  --exclude '._*' \
  --exclude '.DS_Store' \
  --exclude '.well-known' \
  dist/ "${USER}@${HOST}:${REMOTE_PATH}/"

echo "==> 清理远程 AppleDouble 垃圾文件并修正权限"
"${SSH[@]}" "${USER}@${HOST}" "find ${REMOTE_PATH} -name '._*' -delete 2>/dev/null || true; chown -R www:www /opt/ai-wiki; find ${REMOTE_PATH} -type d -exec chmod 755 {} \\;; find ${REMOTE_PATH} -type f -exec chmod 644 {} \\;"

echo "==> 部署完成: https://aiwiki.aiforworld.cn"
echo "==> 提醒: 勿改动 www.aiforworld.cn / autocar / wiki 站点根目录"
echo "==> DNS: 请确保仅新增 aiwiki A → ${HOST}，勿改 www/@"
