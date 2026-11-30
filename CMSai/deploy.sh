#!/usr/bin/env bash
# 将 CMSai（含 Agent Gateway）发布到云服务器：rsync 源码 → 远端 build → systemd + nginx HTTPS
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
SPACE="$(cd "$ROOT/.." && pwd)"
cd "$ROOT"

HOST="${DEPLOY_HOST:-111.230.58.40}"
REMOTE_PATH="${DEPLOY_PATH:-/opt/cmsai}"
SITES_PATH="${DEPLOY_SITES_PATH:-/opt/cmsai-sites}"
ARCH_PATH="${DEPLOY_ARCH_PATH:-/opt/architecture}"
USER="${DEPLOY_USER:-root}"
SSH_OPTS=(-o StrictHostKeyChecking=no -o BatchMode=yes)
SSH=(ssh "${SSH_OPTS[@]}" "${USER}@${HOST}")
RSYNC_RSH="ssh ${SSH_OPTS[*]}"

echo "==> 同步源码 → ${USER}@${HOST}:${REMOTE_PATH}"
"${SSH[@]}" "mkdir -p ${REMOTE_PATH} ${SITES_PATH}/{aiforworld,ai-wiki,autocar-wiki,fanc-wiki,os-wiki,resume}/content /opt/products/content ${ARCH_PATH} /var/log/cmsai"

rsync -az --delete \
  -e "$RSYNC_RSH" \
  --exclude node_modules \
  --exclude .next \
  --exclude .next-dev \
  --exclude .next-prod \
  --exclude .release \
  --exclude .run \
  --exclude .run.prev \
  --exclude storage \
  --exclude logs \
  --exclude .env \
  --exclude .env.local \
  --exclude Users \
  --exclude '._*' \
  --exclude .DS_Store \
  "${ROOT}/" "${USER}@${HOST}:${REMOTE_PATH}/"

rsync -az -e "$RSYNC_RSH" \
  "${SPACE}/architecture/" "${USER}@${HOST}:${ARCH_PATH}/"

rsync -az --delete -e "$RSYNC_RSH" \
  "${SPACE}/AI-Wiki/content/" "${USER}@${HOST}:${SITES_PATH}/ai-wiki/content/"
rsync -az --delete -e "$RSYNC_RSH" \
  "${SPACE}/Autocar-Wiki/content/" "${USER}@${HOST}:${SITES_PATH}/autocar-wiki/content/"
rsync -az --delete -e "$RSYNC_RSH" \
  "${SPACE}/Fanc-Wiki/content/" "${USER}@${HOST}:${SITES_PATH}/fanc-wiki/content/"
rsync -az --delete -e "$RSYNC_RSH" \
  "${SPACE}/OS-Wiki/content/" "${USER}@${HOST}:${SITES_PATH}/os-wiki/content/"
rsync -az --delete -e "$RSYNC_RSH" \
  "${SPACE}/personal/content/" "${USER}@${HOST}:${SITES_PATH}/resume/content/"
rsync -az --delete -e "$RSYNC_RSH" \
  "${SPACE}/products/content/" "${USER}@${HOST}:/opt/products/content/"

AGENT_TOKEN_FILE="${ROOT}/logs/cloud-agent-token.txt"
mkdir -p "${ROOT}/logs"

echo "==> 远端 setup"
"${SSH[@]}" \
  "REMOTE_PATH=${REMOTE_PATH} SITES_PATH=${SITES_PATH} ARCH_PATH=${ARCH_PATH} bash ${REMOTE_PATH}/deploy/remote-setup.sh"

echo "==> 拉回 Agent Token"
"${SSH[@]}" "cat /root/cmsai-agent-token.txt" > "${AGENT_TOKEN_FILE}"
chmod 600 "${AGENT_TOKEN_FILE}"
TOKEN="$(tr -d '\n\"' < "${AGENT_TOKEN_FILE}")"

echo "==> 公网冒烟"
curl -sS -o /tmp/cmsai-cloud-health.json -w "cmsai-health http=%{http_code}\n" \
  "https://www.aiforworld.cn/cmsai-health" || true
cat /tmp/cmsai-cloud-health.json 2>/dev/null; echo
curl -sS -o /tmp/cmsai-cloud-agent.json -w "agent-health http=%{http_code}\n" \
  -X POST -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" -H "X-CMS-Actor: cli:openclaw" \
  -d '{"demo":true}' \
  "https://www.aiforworld.cn/api/agent/v1/commands/health"
cat /tmp/cmsai-cloud-agent.json; echo

echo ""
echo "==> 完成"
echo "Base: https://www.aiforworld.cn/api/agent/v1"
echo "Health: https://www.aiforworld.cn/cmsai-health"
echo "Token file: ${AGENT_TOKEN_FILE}"
echo "MCP: https://www.aiforworld.cn/api/agent/v1/mcp"
