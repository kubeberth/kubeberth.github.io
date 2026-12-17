# 快速开始

KubeBerth 以单个静态二进制文件（`CGO_ENABLED=0`）交付，内置纯 Go SQLite 数据库引擎，无需前置安装外部数据库即可启动运行。

## 方式 A：接入已有 Kubernetes 集群

如果已有可用的 Kubernetes / k3s / RKE2 集群，可直接部署控制平面并纳管集群：

```bash
# 1. 安装 KubeBerth 二进制
curl -fsSL https://kubeberth.github.io/install.sh | sudo sh

# 2. 启动控制台（默认使用内置 SQLite 数据库）
kubeberth serve \
  --addr :8080 \
  --public-url http://<服务器IP或域名>:8080 \
  --kubeconfig ~/.kube/config \
  --db-driver sqlite \
  --db-dsn ./data/kubeberth.db
```

在浏览器打开 `http://<服务器IP或域名>:8080`，完成首次管理员账号初始化即可进入控制台。

::: tip 生产环境配置：HTTPS 与外置数据库
生产部署建议启用 TLS 证书并外接 PostgreSQL 或 MySQL 数据库：

```bash
kubeberth serve \
  --addr :8443 \
  --public-url https://kb.yourcompany.com:8443 \
  --tls-cert /etc/ssl/kubeberth.crt \
  --tls-key /etc/ssl/kubeberth.key \
  --db-driver postgres \
  --db-dsn "postgres://user:pass@127.0.0.1:5432/kubeberth?sslmode=disable"
```

在测试或内网场景下，也可使用 `--tls-self-signed` 自动生成自签名 TLS 证书。
:::

---

## 方式 B：空白 Linux 主机一键初始化

在尚未安装 Kubernetes 的 Linux 主机（Ubuntu / Debian / CentOS / Rocky Linux）上，可使用内置引导命令自动完成 **`k3s` + 官方 Gateway API CRD + Envoy Gateway 控制器 + systemd 服务** 的全量初始化：

```bash
sudo kubeberth init-cluster \
  --china-mirror \
  --with-envoy-gateway \
  --install-systemd \
  --public-host <服务器IP或域名>
```

::: info 变更预检（`--dry-run`）
在命令末尾追加 `--dry-run` 可预览完整的 6 步初始化清单，而不对宿主机执行任何写入或安装操作。
:::

## 运行环境检查（`kubeberth doctor`）

部署完成后，执行内置诊断命令验证集群连通性、数据库状态与 Gateway API 控制器就绪情况：

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## 重置管理员密码

如需重置控制台管理员密码，可在宿主机直接执行：

```bash
sudo kubeberth reset-password \
  --db-dsn /var/lib/kubeberth/kubeberth.db \
  --username admin \
  --password '<新密码>'
```

下一步：[集群管理员指南](./admin-handbook.md)
