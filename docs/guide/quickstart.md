# 快速开始

::: tip 第一次打开：创建首个平台管理员
全新空库、使用默认启动方式时，首次页面为 **创建首个平台管理员**。`admin` 只是可修改的预填用户名，**没有内置通用密码**。创建完成后直接进入控制台，之后使用已创建的账号登录。 如果所连接的数据库中已存在管理员，页面会显示登录，这是正常情况，不需要重新创建管理员。初始化完成前，保持控制台仅本机可访问，或限制在受控访问范围内。
:::

以下安装命令固定使用 **v1.2.0**。下载前请在 [GitHub Releases](https://github.com/kubeberth/kubeberth/releases) 或 [CNB 国内发行仓库](https://cnb.cool/kubeberth/releases) 确认所需附件齐全。

## 按角色选择路径

| 角色 / 环境 | 从这里开始 |
| --- | --- |
| 已收到邀请的开发者 | [AI 接入包与权限验证](./ai-workflow.md)，无需安装控制平面 |
| 已有集群的管理员 | 先走 2A，再[创建团队与空间](./admin-handbook.md) |
| 空白 Linux 主机的管理员 | 走 2B，先 dry-run 检查再执行 |
| 国内受限网络 | [下载、镜像与离线准备](./china-install.md) |
| 审批人 | [管控范围](./control-scope.md) |

已收到邀请的成员可直接[领取 AI 接入包](./ai-workflow.md)。

## 1. 安装 KubeBerth

在运行控制平面的主机上选择一种安装方式。安装脚本会根据操作系统和 CPU 架构下载二进制文件，默认安装到 `/usr/local/bin`。内置 SQLite，首次体验无需配置外部数据库。国内网络优先查看[国内下载与离线指南](./china-install.md)。下方示例使用 GitHub，可选代理需由使用方提供。

::: code-group
```bash [在线安装]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.2.0 sh
```

```bash [可选 GitHub 代理]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.2.0 GH_PROXY="${TRUSTED_GH_PROXY:?请先设置可信 HTTPS 代理基址}" sh
```

```bash [离线安装 · Linux AMD64]
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
```
:::

可选代理通过使用方指定的第三方地址下载 GitHub 发布文件。离线安装时，先从 [GitHub Releases](https://github.com/kubeberth/kubeberth/releases) 下载匹配的 Linux / macOS、AMD64 / ARM64 文件并按 `sha256sums.txt` 校验，再传至目标主机。也可从源码运行 `make build-linux` 生成 `bin/kubeberth-linux-amd64`。

执行 `kubeberth version`，固定版本安装应显示 `v1.2.0`。省略 `KUBEBERTH_VERSION` 时，安装器通过 GitHub `latest` 跟随未来稳定版。下载较慢或网络受限时，使用[国内源或离线安装](./china-install.md)。已有实例请先按[升级步骤](./changelog.md#升级与恢复)准备。

接下来 **2A、2B 任选其一**。

## 2A. 已有开发集群

先确认 `~/.kube/config` 的当前上下文指向开发集群。首次自动接入时，KubeBerth 将宿主集群登记为 `host-cluster`，环境标记为 `dev`。其他环境请在控制台的 **集群管理 → 接入新集群** 中明确选择环境。

```bash
kubeberth serve \
  --addr 127.0.0.1:8080 \
  --public-url http://127.0.0.1:8080 \
  --kubeconfig ~/.kube/config \
  --db-dsn ./data/kubeberth.db
```

保持进程运行，打开 [本机控制台](http://127.0.0.1:8080)。在同一工作目录另开终端，检查本次启动使用的数据库和集群。

```bash
kubeberth doctor --kubeconfig ~/.kube/config --db-dsn ./data/kubeberth.db
```

仅在本机体验时可使用上述地址。团队接入前请配置成员能访问的 HTTPS 地址，详见下方部署配置。

## 2B. 空白 Linux 主机

::: warning 集群已有 Gateway 时先核查
已有集群优先走 2A。v1.1.0 会复用完整的 Gateway API CRD，缺少所需 served 版本时停止。添加组件前检查现有控制器和共享 Gateway；CRD 变更影响整个集群。详见[部署限制](./compatibility.md#in-development)。
:::


仅在打算新建集群、使用 systemd 的主机上运行。先把服务器 IP 或域名设为环境变量 `KB_HOST`，不要带协议或端口。引导程序会安装 k3s、Gateway API 实验版 CRD 和 Envoy Gateway，并启动 KubeBerth 服务。

```bash
sudo kubeberth init-cluster \
  --china-mirror \
  --with-envoy-gateway \
  --install-systemd \
  --public-host "${KB_HOST:?请先设置 KB_HOST}" \
  --dry-run
```

检查预览的主机变更，确认后移除 `--dry-run` 再执行。不需要国内镜像时可去掉 `--china-mirror`。首次管理员注册前，保持管理端口只对本机或受限网络开放；不要先向公网开放初始化页面。远程主机可通过 SSH 隧道访问本机控制台，完成注册与 HTTPS 配置后再邀请成员。v1.1.0 生成的 systemd 服务默认监听 `127.0.0.1:8080`；`--public-host` 只改变输出 URL，不改变监听地址。该服务使用以下路径。

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## 引导下载源

v1.1.0 中，`--china-mirror` 配置 k3s 来源与容器仓库，不代理 Gateway API / Envoy 的 GitHub 清单，也不继承安装器 `GH_PROXY`。

- `--github-release-proxy`：显式可信 HTTP(S) 前缀，拼接完整 GitHub Release URL；不自动选择或切换第三方。
- `--gateway-api-source` / `--envoy-gateway-source`：各自指定可信清单 HTTP(S) 地址或**目标主机**绝对文件路径，优先于代理。
- URL 不接受内嵌凭据、查询参数或片段。清单下载设置 15 秒连接及 180 秒总超时；失败停止，不自动换源。

将管理员已审核的清单复制到目标主机后，可先预览（路径为示例）：

```bash
sudo kubeberth init-cluster --china-mirror --with-envoy-gateway \
  --gateway-api-source /opt/kubeberth/manifests/gateway-api.yaml \
  --envoy-gateway-source /opt/kubeberth/manifests/envoy-gateway.yaml \
  --dry-run
```

本地清单不包含 k3s 安装材料或控制器、插件和业务镜像。断网主机需分别准备这些内容，见[离线安装指南](./china-install.md)。

## 3. 验证并邀请成员

1. 在全新实例的 **创建首个平台管理员** 页面完成注册。初始化前请限制控制台访问范围。
2. 确认 `doctor` 输出包含 `[ OK ] Database` 和 `[ OK ] Kubernetes API`。打开 **集群管理** 核对目标集群和环境。即使控制台已启动，也要检查集群是否已连接。
3. 若缺少默认 `StorageClass`，先配置存储再尝试动态创建存储卷。需要外部路由时，再检查 Gateway API 和控制器。
4. 打开 **团队与权限**，[创建团队、开发环境模板并发送邀请](./admin-handbook.md)。收到邀请的成员可[验证 AI 的空间权限](./ai-workflow.md)。

::: tip 路由排查
在国内云环境使用 `nip.io` 等测试域名时，先核实域名、云平台端口策略与网关监听配置。可通过内网或 `kubectl port-forward` 单独验证应用。
:::

## 团队部署与维护

`--public-url` 会写入接入包，需使用成员可访问的地址。下面的示例使用 TLS 证书和 PostgreSQL，请替换域名、证书路径并预先配置 `KB_DB_DSN`。从 SQLite 切换到外部数据库不会自动迁移已有数据。

```bash
kubeberth serve \
  --addr :8443 \
  --public-url https://kb.example.com:8443 \
  --tls-cert /etc/ssl/kubeberth.crt \
  --tls-key /etc/ssl/kubeberth.key \
  --db-driver postgres \
  --db-dsn "${KB_DB_DSN:?请先设置 KB_DB_DSN}"
```

- 也支持 MySQL。测试时可用 `--tls-self-signed` 替代证书参数，客户端需信任该证书。
- 使用 SQLite 时，按实际路径运行 [`kubeberth backup`](../reference/cli.md)。备份是压缩归档，可能同时含有数据库与 `.kubeberth.key`，请加密保存并限制访问。
- 账户恢复请使用 v1.1.0 的标准输入方式，见 [CLI 重置密码](../reference/cli.md#kubeberth-reset-password)。


继续阅读：[平台版本更新](./changelog.md) · [兼容性与升级](./compatibility.md) · [浏览器体验](../experience.md)


HTTP 仅用于本机回环体验；远程接入使用 HTTPS。接入包和完整接入 URL 应由客户端私下保存，不要分享或写入日志。

<!-- Preserve existing section links. -->
<span id="选择并核对安装版本"></span>
<span id="引导下载源-v1-1-0-正式版"></span>
