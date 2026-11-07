# Aiforworld 门户部署

生产：https://www.aiforworld.cn  
服务器：`111.230.58.40`（OpenCloudOS + 宝塔 Nginx）  
进程：Next.js standalone，本机 `127.0.0.1:3010`，Nginx 按 `server_name` 反代。  
内容：生产默认 `CMS_MOCK_MODE=false`，读同机 CMSai 公开 API（`CMS_API_URL=http://127.0.0.1:3020/cmsai` + `CMS_API_TOKEN`）。本地 `verify.sh` 仍用 Mock。

## 路径

| 用途 | 路径 |
|---|---|
| 应用 | `/opt/aiforworld` |
| Nginx | `/www/server/panel/vhost/nginx/www.aiforworld.cn.conf` |
| 证书 | `/www/server/panel/vhost/cert/www.aiforworld.cn/` |
| ACME webroot | `/opt/aiforworld/acme` |
| systemd | `aiforworld.service` |
| 日志 | `/var/log/aiforworld/` |

## 发布

```bash
cd Aiforworld
bash deploy.sh
```

本机构建后 rsync standalone，远程 `systemctl restart aiforworld`。勿改 aiwiki / autocar / fanc 的 vhost。

## Nginx 与证书

首次：先放 `deploy/nginx-www-http.conf`，`acme.sh` webroot 签发 `www.aiforworld.cn`，再换成 `deploy/nginx-www.conf`。
