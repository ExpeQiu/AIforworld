# Fanc Wiki 腾讯云部署指南

> 生产域名：https://fanc.aiforworld.cn
> 对齐参考：AI-Wiki / Autocar-Wiki（同机静态站 + Let's Encrypt）

## 1. 拓扑与边界

服务器：`111.230.58.40`（OpenCloudOS + 宝塔 Nginx）

| 角色 | 域名 | 站点根 | 本仓库 |
|:---|:---|:---|:---|
| 总站 | `www.aiforworld.cn` / `@` | 独立站点 | 不改 |
| Autocar Wiki | `autocar.aiforworld.cn` | `/opt/autocar-wiki/dist` | 不改 |
| AI Wiki | `aiwiki.aiforworld.cn` | `/opt/ai-wiki/dist` | 不改 |
| Fanc Wiki | `fanc.aiforworld.cn` | `/opt/fanc-wiki/dist` | **本仓库** |
| OS Wiki | `oswiki.aiforworld.cn` | `/opt/os-wiki/dist` | 不改（仓库 `OS-Wiki/`） |

原则：

- Nginx 按 `server_name` 分流，**只动 Fanc Wiki 的 vhost**
- 部署产物是静态 `dist/`，不启 Node 常驻进程
- DNS **只新增** `fanc` A 记录；勿覆盖其他站证书/目录

## 2. 本地环境

```bash
cd "/Users/qiubin/gitcom/AIforworld/Fanc-Wiki"
cp .env.example .env   # 已有则跳过
npm install --cache ./.npm-cache
```

`.env` 关键项：

| 变量 | 值 |
|:---|:---|
| `SITE_URL` | `https://fanc.aiforworld.cn` |
| `DEPLOY_HOST` | `111.230.58.40` |
| `DEPLOY_PATH` | `/opt/fanc-wiki/dist` |
| `DEPLOY_USER` | `root` |

构建验证：

```bash
bash verify.sh
```

## 3. 首次上线

### 3.1 DNSPod

| 主机记录 | 类型 | 记录值 |
|:---|:---|:---|
| `fanc` | A | `111.230.58.40` |

### 3.2 发布

```bash
bash deploy.sh
```

### 3.3 Nginx

1. 先放 HTTP 样例：`deploy/nginx-fanc-http.conf` → `/www/server/panel/vhost/nginx/fanc.aiforworld.cn.conf`
2. `nginx -t && nginx -s reload`
3. 签发证书后换成 `deploy/nginx-fanc.conf`（80 跳转 + 443）

### 3.4 HTTPS（acme.sh webroot）

```bash
DOMAIN=fanc.aiforworld.cn
WEBROOT=/opt/fanc-wiki/dist
CERT_DIR=/www/server/panel/vhost/cert/${DOMAIN}

mkdir -p "${WEBROOT}/.well-known/acme-challenge" "${CERT_DIR}"
chown -R www:www "${WEBROOT}/.well-known"

/root/.acme.sh/acme.sh --home /root/.acme.sh --set-default-ca --server letsencrypt
/root/.acme.sh/acme.sh --home /root/.acme.sh --issue -d "$DOMAIN" -w "${WEBROOT}" --keylength 2048
/root/.acme.sh/acme.sh --home /root/.acme.sh --install-cert -d "$DOMAIN" \
  --fullchain-file "${CERT_DIR}/fullchain.pem" \
  --key-file "${CERT_DIR}/privkey.pem" \
  --reloadcmd "nginx -t && nginx -s reload"
```

## 4. 日常更新

财经稿：编辑 vault `PFwiki/Fanc-wiki/` → CMSai 权威库 `fanc-wiki` 站 → `content/`；
OS 托管稿：构建前 `scripts/sync-os-content.sh` 从 `OS-Wiki/content` 按清单同步。

```bash
# 可选：export SSHPASS='...'
bash deploy.sh
```

> 🚫 边界（2026-11-11 老板明确）：自动管道只做到「本地构建 + 待发布清单」，**不执行** deploy.sh / rsync / ssh / git push。上线是后续独立动作，须老板明确批准后由 PMO 手动执行 `fanc-wiki-daily-publish.py deploy --confirm-publish`。本管道也不写 `Document/wiki/`（Obsidian 知识库）与 `openclaw/千岛湖团队/理财团队/`（理财团队库）。

## 5. 验收

| 检查项 | 预期 |
|:---|:---|
| `https://fanc.aiforworld.cn/` | 200 |
| `/llms.txt`、`/api/profile.json` | 200 |
| `/search/` | 200 |
| `https://oswiki.aiforworld.cn/` | 200（OS 独立站未被覆盖） |
| 其他 vhost | 未被覆盖 |

## 6. 路径速查

| 用途 | 路径 |
|:---|:---|
| 静态根 | `/opt/fanc-wiki/dist` |
| Nginx vhost | `/www/server/panel/vhost/nginx/fanc.aiforworld.cn.conf` |
| 证书 | `/www/server/panel/vhost/cert/fanc.aiforworld.cn/` |
