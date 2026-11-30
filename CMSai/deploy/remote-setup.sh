#!/usr/bin/env bash
# 在云服务器 /opt/cmsai 上执行：依赖环境变量 REMOTE_PATH SITES_PATH ARCH_PATH
set -euo pipefail
: "${REMOTE_PATH:?}"
: "${SITES_PATH:?}"
: "${ARCH_PATH:?}"
cd "$REMOTE_PATH"

if [ ! -f .env ]; then
  TOKEN="cmsai-agent-$(openssl rand -hex 16)"
  API_TOKEN="cmsai-api-$(openssl rand -hex 12)"
  NEXTAUTH="cmsai-nextauth-$(openssl rand -hex 16)"
  ADMIN_PW="cmsai-admin-$(openssl rand -hex 8)"
  cat > .env << EOF
NODE_ENV=production
PORT=3020
HOSTNAME=127.0.0.1
DATABASE_URL="file:./storage/cmsai.db"
NEXTAUTH_SECRET="${NEXTAUTH}"
NEXTAUTH_URL="https://www.aiforworld.cn/cmsai"
CMS_BASE_PATH="/cmsai"
SEED_ADMIN_PASSWORD="${ADMIN_PW}"
ADMIN_USER="admin"
SITE_AIFORWORLD_ROOT="/opt/aiforworld"
SITE_AI_WIKI_ROOT="${SITES_PATH}/ai-wiki"
SITE_AUTOCAR_WIKI_ROOT="${SITES_PATH}/autocar-wiki"
SITE_FANC_WIKI_ROOT="${SITES_PATH}/fanc-wiki"
SITE_OS_WIKI_ROOT="${SITES_PATH}/os-wiki"
SITE_RESUME_ROOT="${SITES_PATH}/resume"
SITE_PRODUCTS_ROOT="/opt/products"
KNOWLEDGE_SPACE_PATH="${ARCH_PATH}/knowledge-space.yml"
CMS_CLI_ACTOR="cli:cloud"
CMS_AGENT_TOKEN="${TOKEN}"
CMS_AGENT_ALLOW_DESTRUCTIVE=false
CMS_API_TOKEN="${API_TOKEN}"
PORTAL_PUBLIC_URL="https://www.aiforworld.cn"
RESUME_PUBLIC_URL="https://qiubin.aiforworld.cn"
PRODUCT_PUBLIC_URL="https://pd.aiforworld.cn"
NEXT_DIST_DIR=.next-prod
EOF
  echo "${TOKEN}" > /root/cmsai-agent-token.txt
  chmod 600 /root/cmsai-agent-token.txt .env
  echo "[remote] created .env"
else
  echo "[remote] keep existing .env"
  if ! grep -q '^CMS_AGENT_TOKEN=' .env; then
    TOKEN="cmsai-agent-$(openssl rand -hex 16)"
    echo "CMS_AGENT_TOKEN=\"${TOKEN}\"" >> .env
    echo "CMS_AGENT_ALLOW_DESTRUCTIVE=false" >> .env
    echo "${TOKEN}" > /root/cmsai-agent-token.txt
    chmod 600 /root/cmsai-agent-token.txt
  else
    grep '^CMS_AGENT_TOKEN=' .env | cut -d= -f2- | tr -d '"' > /root/cmsai-agent-token.txt
    chmod 600 /root/cmsai-agent-token.txt
  fi
  grep -q '^NEXT_DIST_DIR=' .env || echo 'NEXT_DIST_DIR=.next-prod' >> .env
  if grep -q '^CMS_BASE_PATH=' .env; then
    sed -i 's|^CMS_BASE_PATH=.*|CMS_BASE_PATH="/cmsai"|' .env
  else
    echo 'CMS_BASE_PATH="/cmsai"' >> .env
  fi
  if grep -q '^NEXTAUTH_URL=' .env; then
    sed -i 's|^NEXTAUTH_URL=.*|NEXTAUTH_URL="https://www.aiforworld.cn/cmsai"|' .env
  else
    echo 'NEXTAUTH_URL="https://www.aiforworld.cn/cmsai"' >> .env
  fi
fi

# 站点根目录：存量 .env 可能早于某个站点的上线（例如 os-wiki 是后注册的），
# 缺变量会让 resolveSitePaths 拿到空路径 -> 该站 import/export 静默跳过。
# 这里对每个站做「缺失才补」，不改已存在的取值。
for pair in \
  "SITE_AIFORWORLD_ROOT:/opt/aiforworld" \
  "SITE_AI_WIKI_ROOT:${SITES_PATH}/ai-wiki" \
  "SITE_AUTOCAR_WIKI_ROOT:${SITES_PATH}/autocar-wiki" \
  "SITE_FANC_WIKI_ROOT:${SITES_PATH}/fanc-wiki" \
  "SITE_OS_WIKI_ROOT:${SITES_PATH}/os-wiki" \
  "SITE_RESUME_ROOT:${SITES_PATH}/resume" \
  "SITE_PRODUCTS_ROOT:/opt/products"; do
  key="${pair%%:*}"
  val="${pair#*:}"
  if ! grep -q "^${key}=" .env; then
    echo "${key}=\"${val}\"" >> .env
    echo "[remote] added ${key}"
  fi
done

mkdir -p storage logs
# 安装时勿带 NODE_ENV=production，否则会跳过 typescript 等 devDependencies
npm ci --include=dev
npx prisma generate
export DATABASE_URL="${DATABASE_URL:-file:./storage/cmsai.db}"
# shellcheck disable=SC1091
set -a && source .env && set +a
npx prisma db push --skip-generate --accept-data-loss
npx tsx prisma/seed.ts

echo "[remote] next build basePath=${CMS_BASE_PATH:-}"
rm -rf .next-prod
export NEXT_DIST_DIR=.next-prod
export CMS_BASE_PATH="${CMS_BASE_PATH:-/cmsai}"
npx next build

cat > /etc/systemd/system/cmsai.service << 'UNIT'
[Unit]
Description=CMSai content backend (Next.js + Agent Gateway)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/cmsai
EnvironmentFile=-/opt/cmsai/.env
Environment=NODE_ENV=production
Environment=PORT=3020
Environment=HOSTNAME=127.0.0.1
Environment=NEXT_DIST_DIR=.next-prod
ExecStart=/usr/local/bin/npx next start -H 127.0.0.1 -p 3020
Restart=always
RestartSec=5
TimeoutStopSec=30
KillMode=mixed
LimitNOFILE=65536
StandardOutput=append:/var/log/cmsai/app.log
StandardError=append:/var/log/cmsai/app-error.log

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable cmsai.service
systemctl restart cmsai.service

WWW_CONF="/www/server/panel/vhost/nginx/www.aiforworld.cn.conf"
if [ -f "$WWW_CONF" ]; then
  cp -a "$WWW_CONF" "${WWW_CONF}.bak.$(date +%Y%m%d%H%M%S)"
  python3 - "$WWW_CONF" <<'PY'
from pathlib import Path
import re
import sys
p = Path(sys.argv[1])
text = p.read_text()
snippet = """
    location ^~ /cmsai {
        proxy_pass http://127.0.0.1:3020;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header X-Forwarded-Host $host;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
        client_max_body_size 12m;
        proxy_buffering off;
    }

    location ^~ /api/agent/ {
        return 308 /cmsai$request_uri;
    }

    location ^~ /api/auth/ {
        return 308 /cmsai$request_uri;
    }

    location = /cmsai-health {
        return 308 /cmsai/api/health;
    }

"""
# 去掉旧的 agent / cmsai-health 块，再插入统一片段
text = re.sub(
    r"\n    location \^~ /api/agent/ \{.*?\n    \}\n",
    "\n",
    text,
    flags=re.S,
)
text = re.sub(
    r"\n    location \^~ /api/auth/ \{.*?\n    \}\n",
    "\n",
    text,
    flags=re.S,
)
text = re.sub(
    r"\n    location = /cmsai-health \{.*?\n    \}\n",
    "\n",
    text,
    flags=re.S,
)
text = re.sub(
    r"\n    location \^~ /cmsai \{.*?\n    \}\n",
    "\n",
    text,
    flags=re.S,
)
needle = "    location / {\n        proxy_pass http://127.0.0.1:3010;"
if needle not in text:
    raise SystemExit("nginx needle not found")
p.write_text(text.replace(needle, snippet + needle, 1))
print("[remote] nginx /cmsai location applied")
PY
  nginx -t && nginx -s reload
else
  echo "[remote] nginx conf missing" >&2
  exit 1
fi

HEALTH_PATH="/cmsai/api/health"
echo "[remote] wait health ${HEALTH_PATH}"
ok=0
for _ in $(seq 1 90); do
  if curl -sf --max-time 2 "http://127.0.0.1:3020${HEALTH_PATH}" >/dev/null; then
    echo "cmsai healthy"
    ok=1
    break
  fi
  sleep 1
done
systemctl is-active cmsai.service || true
curl -sS "http://127.0.0.1:3020${HEALTH_PATH}" || true
echo
if [ "$ok" != 1 ]; then
  echo "[remote] health failed; last logs:" >&2
  tail -n 100 /var/log/cmsai/app-error.log 2>/dev/null || true
  journalctl -u cmsai.service -n 50 --no-pager || true
  exit 1
fi
echo "[remote] token=$(cat /root/cmsai-agent-token.txt)"
