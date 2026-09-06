# Autocar Wiki 腾讯云部署指南

> 生产域名：https://autocar.aiforworld.cn  
> 最后实操验收：2026-07-16（DNS + 静态站 + Let’s Encrypt HTTPS）

## 1. 拓扑与边界

服务器：`111.230.58.40`（OpenCloudOS + 宝塔 Nginx）

| 角色 | 域名 | 站点根 | 本仓库 |
|:---|:---|:---|:---|
| 总站 | `www.aiforworld.cn` / `@` | 独立站点 | 不改 |
| 技术 Wiki | `wiki.aiforworld.cn` | 独立站点 | 不部署 |
| Autocar Wiki | `autocar.aiforworld.cn` | `/opt/autocar-wiki/dist` | **本仓库** |

原则：

- Nginx 按 `server_name` 分流，**只动 Autocar 的 vhost**
- 部署产物是静态 `dist/`，不启 Node 常驻进程
- DNS **只新增** `autocar` A 记录；勿覆盖其他站证书/目录

## 2. 本地环境

```bash
cd "/Volumes/Lexar/git/02 POC/Autocar-Wiki"
cp .env.example .env   # 已有则跳过
npm install --cache ./.npm-cache
```

`.env` 关键项：

| 变量 | 示例 |
|:---|:---|
| `SITE_URL` | `https://autocar.aiforworld.cn` |
| `DEPLOY_HOST` | `111.230.58.40` |
| `DEPLOY_PATH` | `/opt/autocar-wiki/dist` |
| `DEPLOY_USER` | `root` |

构建验证：

```bash
bash verify.sh
# 检查：dist/index.html、llms.txt、api/pages.json、api/profile.json、robots.txt
```

## 3. 首次上线（完整流程）

### 3.1 DNSPod 解析

控制台：云解析 DNS → `aiforworld.cn` → **解析** → 添加记录

| 主机记录 | 类型 | 线路 | 记录值 | TTL |
|:---|:---|:---|:---|:---|
| `autocar` | A | 默认 | `111.230.58.40` | 600 |

主机记录只写 `autocar`，不要写成 `autocar.aiforworld.cn`。

验证（权威 NS 应立刻有值）：

```bash
dig +short autocar.aiforworld.cn A @ns3.dnsv2.com
dig +short autocar.aiforworld.cn A @119.29.29.29
# 期望：111.230.58.40
```

### 3.2 发布静态文件

密钥登录：

```bash
bash deploy.sh
```

密码登录（本机需 `sshpass`）：

```bash
export SSHPASS='你的SSH密码'
bash deploy.sh
```

`deploy.sh` 行为：`verify` → 远程备份旧 dist → `rsync --delete` → `chown www:www` → 清理 `._*`。

### 3.3 Nginx（HTTP 先行）

配置文件（服务器）：

`/www/server/panel/vhost/nginx/autocar.aiforworld.cn.conf`

仓库样例：[`deploy/nginx-autocar.conf`](../deploy/nginx-autocar.conf)

DNS 未通时可用 Host 头验收：

```bash
curl -sI -H 'Host: autocar.aiforworld.cn' http://111.230.58.40/ | head
# 期望 200，title: Autocar Wiki
```

DNS 通后：

```bash
curl -sI http://autocar.aiforworld.cn/ | head
```

改完配置后：

```bash
nginx -t && nginx -s reload
```

### 3.4 HTTPS（Let’s Encrypt）

前置：DNS 已指向本机，且 `http://autocar.aiforworld.cn/.well-known/acme-challenge/` 可写可读。

服务器上（推荐 `acme.sh` webroot，勿用 GitHub 直装——国内易超时）：

```bash
DOMAIN=autocar.aiforworld.cn
WEBROOT=/opt/autocar-wiki/dist
CERT_DIR=/www/server/panel/vhost/cert/${DOMAIN}

mkdir -p "${WEBROOT}/.well-known/acme-challenge" "$CERT_DIR"
chown -R www:www "${WEBROOT}/.well-known"

# 若无 acme.sh：用 Gitee 等镜像拿到脚本到 /root/.acme.sh/acme.sh
/root/.acme.sh/acme.sh --home /root/.acme.sh --set-default-ca --server letsencrypt
/root/.acme.sh/acme.sh --home /root/.acme.sh --issue -d "$DOMAIN" -w "$WEBROOT" --keylength 2048
/root/.acme.sh/acme.sh --home /root/.acme.sh --install-cert -d "$DOMAIN" \
  --fullchain-file "$CERT_DIR/fullchain.pem" \
  --key-file "$CERT_DIR/privkey.pem" \
  --reloadcmd "nginx -t && nginx -s reload"
```

然后启用仓库中的 **80 跳转 + 443 ssl** 配置（见 `deploy/nginx-autocar.conf`），`nginx -t && nginx -s reload`。

也可在宝塔面板为该站单独申请证书（勿改其他站点证书路径）。

证书有效期约 90 天；`acme.sh` 默认 cron 续期，续期后会执行 reloadcmd。

## 4. 日常更新

编辑 `content/` 后：

```bash
# 可选：export SSHPASS='...'
bash deploy.sh
```

无需改 Nginx/DNS（除非换域名或证书路径）。

## 5. 验收清单

| 检查项 | 命令 / 预期 |
|:---|:---|
| DNS | `dig +short autocar.aiforworld.cn` → `111.230.58.40` |
| HTTPS 首页 | `curl -sI https://autocar.aiforworld.cn/` → 200 |
| HTTP 跳转 | `curl -sI http://autocar.aiforworld.cn/` → 301 → https |
| GEO | `https://autocar.aiforworld.cn/llms.txt`、`/api/profile.json` |
| 搜索 | `https://autocar.aiforworld.cn/search/` → 200 |
| Sitemap | `https://autocar.aiforworld.cn/sitemap-index.xml` |
| 回归 | 其他端口服务 / 其他 vhost 未被本站覆盖 |

## 6. 关键路径速查

| 用途 | 路径 |
|:---|:---|
| 静态根 | `/opt/autocar-wiki/dist` |
| Nginx vhost | `/www/server/panel/vhost/nginx/autocar.aiforworld.cn.conf` |
| 证书 | `/www/server/panel/vhost/cert/autocar.aiforworld.cn/` |
| 访问日志 | `/www/wwwlogs/autocar.aiforworld.cn.log` |
| 错误日志 | `/www/wwwlogs/autocar.aiforworld.cn.error.log` |
| 远程备份 | `/opt/autocar-wiki/dist.bak.YYYYMMDDHHMM` |

## 7. 故障排查

| 现象 | 处理 |
|:---|:---|
| NXDOMAIN / 解析不到 | DNSPod 是否保存；主机记录是否仅为 `autocar`；查 `@ns3.dnsv2.com` |
| 本机 curl 无法解析、dig 正常 | 本机 DNS 缓存；换 `119.29.29.29` 或服务器侧 curl 验收 |
| 403 / 空白页 | `chown -R www:www /opt/autocar-wiki`；清理 `._*` AppleDouble |
| ACME 校验失败 | 确认 HTTP:80 可访问；保留 `/.well-known/acme-challenge/`；勿在签发前强制全站 301 掉 challenge |
| acme.sh 安装卡住 | 勿用 `curl https://get.acme.sh`（GitHub）；改用 Gitee/已有脚本 |
| rsync 权限/连不上 | `export SSHPASS=...` 或配置密钥；确认安全组放行 22 |
| 证书过期 | `/root/.acme.sh/acme.sh --home /root/.acme.sh --renew -d autocar.aiforworld.cn --force` |

## 8. 复用到同类静态站

同机再挂一个 Astro/静态站时，复制本模式即可：

1. DNS：新增子域 A → 同 IP  
2. 远程目录：`/opt/<name>/dist`  
3. Nginx：独立 `server_name` + 独立证书目录  
4. 本地：`verify` → `rsync --delete` → `www` 权限  
5. HTTPS：webroot 签发，80 保留 ACME，443 提供站点  

**禁止**共用证书目录或覆盖其他站的 `root`。
