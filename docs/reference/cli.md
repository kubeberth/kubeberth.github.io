# CLI 命令行参考

KubeBerth 以单个静态二进制 `kubeberth` 提供控制平面启动、空白主机初始化、成员自助登录、健康诊断与离线交付全部能力。

---

## `kubeberth serve`

启动 KubeBerth 控制平面 Web 控制台、K8s 护栏代理、OpenAPI v1 与 MCP 服务。

```bash
kubeberth serve [flags]
```

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--addr` | `:8080` | HTTP / HTTPS 监听地址 |
| `--public-url` | `""` | 平台对外访问地址（自动写入签发的 `kubeconfig.yaml`、`SKILL.md` 与 IM 审批卡片） |
| `--kubeconfig` | 自动探测 | 宿主集群 `kubeconfig` 路径（未指定时依次探测 in-cluster、`KUBECONFIG` 与 `~/.kube/config`） |
| `--db-driver` | `sqlite` | 元数据库驱动：`sqlite`（默认内置纯 Go）/ `postgres` / `mysql` |
| `--db-dsn` | `./data/kubeberth.db` | SQLite 文件路径或 PostgreSQL / MySQL 连接串 |
| `--encryption-key` | 自动管理 | AES-256-GCM 落盘加密主密钥（默认读取 `KUBEBERTH_ENCRYPTION_KEY` 或数据目录 `.kubeberth.key`） |
| `--tls-cert` | `""` | 原生 HTTPS 证书 PEM 路径 |
| `--tls-key` | `""` | 原生 HTTPS 私钥 PEM 路径 |
| `--tls-self-signed` | `false` | 自动生成自签名 ECDSA 证书并启用 HTTPS |
| `--admin-user` | `admin` | 初始管理员用户名（仅配合 `--admin-password` 使用） |
| `--admin-password` | `""` | 初始管理员密码（留空则在首次打开 Web UI 时引导注册） |
| `--memory` | `false` | 使用纯内存临时存储（仅用于本地快速测试） |

---

## `kubeberth init-cluster`

在空白 Linux 主机一键初始化 `k3s`（禁用内置 Traefik）、官方 Gateway API v1.2.1 Experimental CRD、Envoy Gateway 控制器与 `systemd` 守护单元。

```bash
sudo kubeberth init-cluster [flags]
```

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--china-mirror` | `false` | 配置中国大陆 containerd 镜像加速与 Rancher 国内 k3s 源 |
| `--with-envoy-gateway` | `true` | 安装 Envoy Gateway 控制器并注册 `GatewayClass: eg` |
| `--install-systemd` | `false` | 创建并启用 `/etc/systemd/system/kubeberth.service` |
| `--public-host` | `""` | 宿主机公网 IP 或域名（用于生成 `--public-url` 与 `.nip.io` 提示） |
| `--addr` | `:8080` | 写入 systemd 单元的监听地址 |
| `--dry-run` | `false` | 仅打印完整 6 步初始化计划，不执行任何变更 |

---

## `kubeberth login`

面向百人团队的零手工 CLI 自助入职命令：凭团队邀请码加入团队、按模板创建受控开发沙箱，并在本地自动生成 `kubeconfig.yaml`、`SKILL.md` 与 `mcp.json`。

```bash
kubeberth login --server <URL> --invite <CODE> --username <USER> [flags]
```

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--server` | 必填 | KubeBerth 控制台地址 |
| `--invite` | 必填 | 管理员下发的团队邀请码（如 `kb-inv-...`） |
| `--username` | 必填 | 成员用户名 |
| `--display-name` | `""` | 可选显示名称 |
| `--password` | `""` | 可选门户登录密码（至少 6 位） |
| `--template` | 自动选首项 | 指定空间模板 ID |
| `--space` | `<username>-dev` | 新建开发沙箱名称 |
| `--output-dir` | `./.kubeberth` | 导出 `kubeconfig.yaml`、`SKILL.md` 与 `mcp.json` 的本地目录 |

---

## `kubeberth doctor`

执行前置环境诊断，一次性检查数据库、Kubernetes API 连通性、默认 `StorageClass`、`metrics-server` 与 Gateway API `HTTPRoute`/`TCPRoute` CRD 及控制器状态。

```bash
kubeberth doctor --kubeconfig /etc/rancher/k3s/k3s.yaml --db-dsn /var/lib/kubeberth/kubeberth.db
```

---

## `kubeberth deliver`

启动**零登录离线交付模式**，用于向私有化客户集群一键导入离线 OCI 镜像并部署标准 Helm Chart。

```bash
kubeberth deliver --addr 127.0.0.1:8090 --bundle ./app-v1.0.0.tar.gz --kubeconfig ~/.kube/config
```

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--addr` | `127.0.0.1:8090` | 临时本地 Web 交付台监听地址 |
| `--bundle` | `""` | KubeBerth 离线交付包（`.tar.gz`）或标准 Helm Chart（`.tgz`）路径 |
| `--kubeconfig` | 自动探测 | 目标 Kubernetes 集群 `kubeconfig` 路径 |

---

## `kubeberth backup`

为内置 SQLite 数据库与 AES-256-GCM 加密主密钥（`.kubeberth.key`）生成一致性在线备份归档（权限强制设为 `0600`，基于 `VACUUM INTO` 安全快照，不锁停线上服务）。

```bash
kubeberth backup \
  --db-dsn /var/lib/kubeberth/kubeberth.db \
  -o /backup/kubeberth-20261217.tar.gz
```

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--db-dsn` | `./data/kubeberth.db` | SQLite 数据库文件路径 |
| `-o`, `--out` | `kubeberth-backup-<timestamp>.tar.gz` | 输出的 `.tar.gz` 备份文件路径（包含 `kubeberth.db`、`.kubeberth.key` 与 `manifest.json`） |

::: warning 妥善保管备份文件
归档内包含用于解密集群 `kubeconfig` 与密钥保险箱的 `.kubeberth.key` 主密钥，请存放在受控备份存储中；若启动时使用了外部 `--encryption-key`，需单独备份该主密钥。
:::

---

## `kubeberth reset-password` & `kubeberth version`

```bash
# 重置管理员控制台密码
kubeberth reset-password --db-dsn /var/lib/kubeberth/kubeberth.db --username admin --password '<新密码>'

# 查看当前二进制版本
kubeberth version
```
