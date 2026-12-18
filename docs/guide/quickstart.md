# 快速开始

## 按角色选择路径

| 角色 / 环境 | 从这里开始 |
| --- | --- |
| 已收到邀请的开发者 | [AI 接入包与权限验证](./ai-workflow.md)，无需安装控制平面 |
| 已有集群的管理员 | 先走 2A，再[创建团队与空间](./admin-handbook.md) |
| 空白 Linux 主机的管理员 | 走 2B，先 dry-run 检查再执行 |
| 国内受限网络 | [下载、镜像与离线准备](./china-install.md) |
| 审批人 / 验收者 | [管控范围与验证清单（候选版）](./control-scope.md) |

**v1.1.0-rc.1 候选版已发布，稳定版仍为 v1.0.2**；下方稳定版安装不包含候选版新增管控。安装前先核对[版本更新日志](./changelog.md)。


**平台管理员**按下方步骤启动控制台、接入开发集群，再为团队创建空间模板。**已收到邀请的成员**直接[领取 AI 接入包](./ai-workflow.md)，无需另装控制平面。

## 1. 安装 KubeBerth

在运行控制平面的主机上选择一种安装方式。安装脚本会根据操作系统和 CPU 架构下载二进制文件，默认安装到 `/usr/local/bin`。内置 SQLite，首次体验无需配置外部数据库。

::: code-group
```bash [在线安装]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.0.2 sh
```

```bash [国内下载加速]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.0.2 GH_PROXY="${TRUSTED_GH_PROXY:?请先设置可信 HTTPS 代理基址}" sh
```

```bash [离线安装 · Linux AMD64]
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
```
:::

国内加速选项通过第三方代理下载 GitHub 发布文件。离线安装时，先从 [GitHub Releases](https://github.com/kubeberth/kubeberth/releases) 下载匹配的 Linux / macOS、AMD64 / ARM64 文件并按 `sha256sums.txt` 校验，再传至目标主机。也可从源码运行 `make build-linux` 生成 `bin/kubeberth-linux-amd64`。

当前官网安装器默认连接超时 10 秒、低于 1 KiB/s 持续 20 秒时终止该请求、单次请求最多 300 秒，全部下载与回退共享 600 秒预算，默认不重试同一 URL。`auto` 模式直连失败后可回退官方资产 API，不自动选择第三方；API 重定向仍可能受相同网络限制。下载后校验同一发行版的 `sha256sums.txt`，失败保留旧安装。约 22 KB/s 的现场链路优先[工作站打离线包或可信镜像](./china-install.md)，不要反复等候直连。

执行 `kubeberth version` 确认能看到版本号。接下来 **A、B 任选其一**。

## 稳定版还是候选版？

上面的在线命令固定安装已发布稳定版 **v1.0.2**，使用前先读[已知接入安全限制](./field-test.md#release-boundaries)。当前安装器可安装旧二进制，但不会修复旧二进制自身的问题。`latest` 选择稳定版，不会自动选择 RC。

**v1.1.0-rc.1 已发布为预发布版，稳定版仍为 v1.0.2。** 显式安装候选版：

```bash
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.1.0-rc.1 sh
```

安装后核对 `kubeberth version` 和校验值，在隔离恢复副本评估。默认 `latest` 仍选择稳定版 v1.0.2。参照[版本选择](./changelog.md)和[有限范围证据](./compatibility.md#integration-evidence)，安装器与二进制版本需分别记录。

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
已有集群优先走 2A。初始化或安装网关插件前，检查 Gateway API CRD、served 版本、控制器、GatewayClass 和共享 Gateway。CRD 变更作用于整个集群，可能影响其他应用。候选版的初始化会复用完整 CRD、遇缺失版本停止，但这不证明控制器兼容，也不代表已发布 v1.0.2 具有相同行为。先读[兼容性说明](./compatibility.md#in-development)。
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

检查预览的主机变更，确认后移除 `--dry-run` 再执行。不需要国内镜像时可去掉 `--china-mirror`。首次管理员注册前，保持管理端口只对本机或受限网络开放；不要先向公网开放初始化页面。远程主机可通过 SSH 隧道访问本机控制台，完成注册与 HTTPS 配置后再邀请成员。先核对实际版本生成的 systemd 监听地址。该服务使用以下路径。

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## 引导下载源（v1.1.0-rc.1 候选版）

新增参数需使用 v1.1.0-rc.1 候选版，稳定版 v1.0.2 不据此保证支持。`--china-mirror` 配置 k3s 来源与容器仓库，不代理 Gateway API / Envoy 的 GitHub 清单，也不继承安装器 `GH_PROXY`。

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

清单离线不等于完整离线集群：k3s 安装材料、控制器/插件/业务镜像、镜像仓库与 CA 信任仍需分别准备。API 端点可达不证明发行附件重定向可达；下载完成也不证明镜像可拉取或 CNI 生效。参见[国内网络与离线安装](./china-install.md)，按目标主机实际网络复验。

## 3. 验证并邀请成员

1. 在全新实例的 **创建首个平台管理员** 页面完成注册。初始化前请限制控制台访问范围。
2. 确认 `doctor` 输出包含 `[ OK ] Database` 和 `[ OK ] Kubernetes API`。打开 **集群管理** 核对目标集群和环境。即使控制台已启动，也要检查集群是否已连接。
3. 若缺少默认 `StorageClass`，先配置存储再尝试动态创建存储卷。需要外部路由时，再检查 Gateway API 和控制器。
4. [创建团队、空间模板并发送邀请](./admin-handbook.md)。收到邀请的成员可[验证 AI 的空间权限](./ai-workflow.md)。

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
- 重置密码前先核对运行实例的数据库并验证隔离备份。已发布 v1.0.2 使用命令行密码参数，存在进程列表暴露风险；v1.1.0-rc.1 候选版新增标准输入方式。参照 [CLI 重置密码与版本边界](../reference/cli.md#kubeberth-reset-password)，不要将实际密码写入命令或历史。


继续阅读：[平台版本更新](./changelog.md) · [兼容性与升级](./compatibility.md) · [浏览器体验](../experience.md)

v1.1.0-rc.1 的 `init-cluster --install-systemd` 默认监听 `127.0.0.1:8080`，先本机或 SSH 隧道注册首管理员，再配置 HTTPS。`--public-host` 只影响输出 URL，不改变监听地址。已发布版本请检查实际 systemd 配置。

HTTP 兼容模式仅限本机回环体验：接入 URL 的路径可能携带授权信息。不要打印、截图、分享或记录完整接入 URL，也不要将其粘贴到对话中；团队与远程接入使用 HTTPS。

[实测教程：存储申请到一次 HTTP 响应](./field-test.md)
