# 快速开始

KubeBerth 以单个静态二进制文件（`CGO_ENABLED=0`）交付，内置纯 Go SQLite 数据库引擎，无需前置安装外部数据库即可启动运行。

## 方式 A：接入已有 Kubernetes 集群

### 1. 获取 `kubeberth` 二进制

::: code-group
```bash [在线一键安装（公网直连）]
curl -fsSL https://kubeberth.github.io/install.sh | sudo sh
```

```bash [国内网络加速安装（GH_PROXY）]
curl -fsSL https://kubeberth.github.io/install.sh | sudo GH_PROXY=https://ghfast.top/ sh
```

```bash [离线 / 内网环境安装]
# 1. 在可联网主机下载对应架构二进制（linux-amd64 / linux-arm64 / darwin-amd64 / darwin-arm64）或从源码构建：
#    make build-linux
# 2. 上传至目标服务器并赋予执行权限：
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
kubeberth version
```
:::

### 2. 启动控制平面（默认内置 SQLite）

```bash
kubeberth serve \
  --addr :8080 \
  --public-url http://<服务器IP或域名>:8080 \
  --kubeconfig ~/.kube/config \
  --db-driver sqlite \
  --db-dsn ./data/kubeberth.db
```

在浏览器打开 `http://<服务器IP或域名>:8080`，完成首次管理员账号初始化即可进入控制台。

::: tip 生产环境配置：HTTPS、外置数据库与一致性备份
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

- 测试或内网环境可使用 `--tls-self-signed` 自动生成自签名 ECDSA 证书；
- 若生产继续使用内置 SQLite，建议定期执行 `kubeberth backup --db-dsn /var/lib/kubeberth/kubeberth.db` 生成包含数据库与 `.kubeberth.key` 主密钥的一致性加密归档（权限 `0600`）。
:::

---

## 方式 B：空白 Linux 主机一键初始化

在尚未安装 Kubernetes 的 Linux 主机（Ubuntu / Debian / CentOS / Rocky Linux）上，先按上一步安装 `kubeberth` 二进制，再执行内置引导命令自动完成 **`k3s` + 官方 Gateway API v1.2.1 Experimental CRD + Envoy Gateway 控制器 + systemd 服务** 的全量初始化：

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

::: warning 中国大陆云服务器 `nip.io` 与 80 端口未备案提示
在火山引擎、阿里云、腾讯云等中国大陆公有云服务器上，未完成 ICP 备案的域名（包括 `<公网IP>.nip.io` 泛解析测试域名）通过 **80 / 443 端口** 访问时会被云厂商直接阻断拦截。

- **生产 / 正式测试环境**：请配置已完成 ICP 备案的企业泛域名（例如 `*.dev.yourcompany.com`）；
- **无备案域名快速验证**：建议在内网使用、通过 `kubectl port-forward` 本地联调，或使用非 80 端口配合网关访问。
:::

## 运行环境检查（`kubeberth doctor`）

部署完成后，执行内置诊断命令验证数据库、集群连通性、默认 `StorageClass` 与 Gateway API 控制器就绪情况：

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## 重置管理员密码

```bash
sudo kubeberth reset-password \
  --db-dsn /var/lib/kubeberth/kubeberth.db \
  --username admin \
  --password '<新密码>'
```

下一步：[集群管理员指南](./admin-handbook.md)
