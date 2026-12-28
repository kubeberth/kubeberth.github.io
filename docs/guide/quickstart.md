# 快速开始

初次试用建议先看[首次部署指南](./first-deployment.md)。这里提供安装命令与服务配置。已有接入包的成员可以[直接验证权限和部署示例](./first-deployment.md#verify)。

::: tip 首次登录前创建管理员
全新空库、使用默认启动方式时，首次页面为 **创建首个平台管理员**。`admin` 只是可修改的预填用户名，**没有内置通用密码**。创建完成后直接进入控制台，之后使用已创建的账号登录。如果所连接的数据库中已存在管理员，页面会显示登录，这是正常情况，不需要重新创建管理员。初始化完成前，保持控制台仅本机可访问，或限制在受控访问范围内。
:::

本指南对应官网当前在线安装脚本默认固定的补丁版 **v0.1.1**（[GitHub 发布页](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.1) · [CNB 国内发布页](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.1)，安装时核对所用附件的 SHA256；已有[单次空白 Ubuntu 24.04 LTS AMD64 在线实测](./field-test.md#v0-1-1)）。控制台已将用量/存储/路由/组件收口到 **集群管理**，将 **仓库连接**（镜像仓库 / 源码仓库）与 **扩展** 收口到 **平台设置**，审批通知收口到 **审批中心**，操作路径请对照[首次部署指南](./first-deployment.md)。注意：`init-cluster` 默认不自动安装网关或绑定公网，需按需显式勾选。

## 按角色选择路径

| 角色 / 环境 | 从这里开始 |
| --- | --- |
| 普通成员（查看项目/日志或按需使用本地 AI） | 登录 **我的工作空间**（`#/portal`）查看项目与日志，获发授权后参考[本地 AI 接入指南](./ai-workflow.md)，无需安装控制平面 |
| 已有集群的管理员 | 先走 2A，再[创建团队与空间](./admin-handbook.md) |
| 空白 Linux 主机的管理员 | 走 2B，先 dry-run 检查再执行 |
| 国内受限网络 | [下载、镜像与离线准备](./china-install.md) |
| 团队负责人 / 审批人 | [管控范围](./control-scope.md) |

<span id="install"></span>

## 1. 安装 KubeBerth

在运行控制台的主机上选择以下三种独立方式之一安装。在线方式先校验脚本，再安装到个人目录 `$HOME/.local/bin`，内置 SQLite。离线方式仅安装平台控制面。

::: code-group
```bash [国内在线]
curl -qfsSL --proto '=https' --proto-redir '=https' https://cnb.cool/kubeberth/releases/-/releases/download/v0.1.1/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```

```bash [国际在线]
curl -qfsSL --proto '=https' --proto-redir '=https' https://kubeberth.github.io/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```

```bash [离线安装]
# 同目录需包含 3 个同版 v0.1.1 文件：install.sh、sha256sums.txt、对应平台二进制（仅平台控制面）
KUBEBERTH_OFFLINE_DIR="$PWD" KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" \
KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```
:::

可选企业 HTTPS 代理、其他架构与三文件离线准备步骤见[在线与离线安装指南](./china-install.md)。请从 [v0.1.1 发行页](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.1) 下载并核对文件。

确认输出包含 **v0.1.1**，再选择 **2A 或 2B**。若需由 systemd 托管，请将已验证的程序安装到服务配置使用的路径。

<span id="existing"></span>

## 2A. 已有开发集群

先确认 `~/.kube/config` 的当前上下文指向开发集群。首次自动接入时，KubeBerth 将宿主集群登记为 `host-cluster`，环境标记为 `dev`。其他环境请在控制台的 **集群管理 → 接入已有集群** 中明确选择环境。

```bash
"$HOME/.local/bin/kubeberth" serve \
  --addr 127.0.0.1:8080 \
  --public-url http://127.0.0.1:8080 \
  --kubeconfig ~/.kube/config \
  --db-dsn ./data/kubeberth.db
```

保持进程运行，打开 [本机控制台](http://127.0.0.1:8080)。在同一工作目录另开终端，检查本次启动使用的数据库和集群。

```bash
test -f ./data/kubeberth.db && test -s ./data/kubeberth.db &&
"$HOME/.local/bin/kubeberth" doctor --kubeconfig ~/.kube/config --db-dsn ./data/kubeberth.db
```

仅在本机体验时可使用上述地址。团队接入前请配置成员能访问的 HTTPS 地址，详见下方部署配置。

<span id="empty-host"></span>

## 2B. 空白 Linux 主机

::: warning 集群已有 Gateway 或 CRD 时先核查
已有集群优先走 2A。**默认命令不安装网关**（`v0.1.1` 中 `--with-envoy-gateway` 默认关闭）。主机 k3s 可能已自带 Gateway API `v1.7`，而 `v0.1.1` 内置 Envoy Gateway 配套 `v1.6.1`——**不要默认勾选 Envoy，禁止降级 CRD 或删除 `safe-upgrades` 保护策略**。CRD 变更会影响整个集群，详见[兼容性与部署检查](./compatibility.md#integration-evidence)。
:::

仅在打算新建集群、使用 systemd 的主机上运行。先设置环境变量 `KB_HOST`（替换为服务器 IP 或域名，不要带协议或端口）：

```bash
export KB_HOST=server.example.com
```

默认命令仅安装 k3s 并创建启动 `kubeberth.service`（不安装 Envoy Gateway）。此时二进制仍在 `"$HOME/.local/bin/kubeberth"`，**先用该路径执行预览**：

```bash
"$HOME/.local/bin/kubeberth" init-cluster \
  --china-mirror \
  --install-systemd \
  --public-host "${KB_HOST:?请先设置 KB_HOST}" \
  --dry-run
```

先核对预览（看到 `no commands executed` 表示仅输出计划）。确认目标位置没有需保留的旧数据后，先将已校验二进制安装到 `/usr/local/bin/kubeberth`，再以管理员身份用**相同参数**正式执行：

```bash
sudo mkdir -p /usr/local/bin &&
sudo install -m 0755 "$HOME/.local/bin/kubeberth" /usr/local/bin/kubeberth &&
sudo /usr/local/bin/kubeberth init-cluster \
  --china-mirror \
  --install-systemd \
  --public-host "${KB_HOST:?请先设置 KB_HOST}"
```

**服务启动不等于所有 Pod 已就绪**：k3s 系统组件若仍在启动，可稍后复查。先核对节点与系统 Pod 状态，再用 `sudo test -f` 与 `sudo test -s` 串联确认数据库是非空常规文件后运行 `doctor`（`v0.1.1` 的 `doctor` 为只读诊断；保留路径存在性保护兼容旧版 `v0.1.0` 避免误建空库）：

```bash
sudo k3s kubectl get nodes &&
sudo k3s kubectl get pods -A &&
sudo test -f /var/lib/kubeberth/kubeberth.db &&
sudo test -s /var/lib/kubeberth/kubeberth.db &&
sudo /usr/local/bin/kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-driver sqlite \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

**安全访问首次管理员页面**：`kubeberth.service` 默认仅监听远程主机回环地址 `127.0.0.1:8080`，`--public-host` **仅用于通告地址**，不会打开公网监听（若 `v0.1.0` 日志打印了外部地址，仍请以本机回环隧道为准）。**不要为初始化直接暴露公网端口**。请在**自己的电脑**上设置目标 SSH 账号与主机（替换为真实值），建立隧道将本机 `18080` 端口转发到远程服务 `8080` 端口，然后打开浏览器访问 [http://127.0.0.1:18080](http://127.0.0.1:18080)：

```bash
export KB_SSH_TARGET=user@server.example.com
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18080:127.0.0.1:8080 "$KB_SSH_TARGET"
```

## 可选网关与引导下载源

- **可选网关（不建议新人默认选 Envoy）**：仅集群内运行的服务无需网关。`v0.1.1` 的 `doctor` 将 CRD 存在性与控制器支持分开报告，并正确探测 `TCPRoute` 的 `v1`/`v1alpha2` 版本。需要对外入口时，先显式查询现有 Gateway API CRD 的 `bundle-version` 注解；若输出为空或版本未知，**不要盲目安装**。若使用旧版 `v0.1.0` 遇 `TCPRoute` 缺失误报，可再用 `api-resources` 交叉核对：

```bash
sudo k3s kubectl get crd gateways.gateway.networking.k8s.io httproutes.gateway.networking.k8s.io \
  -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.metadata.annotations.gateway\.networking\.k8s\.io/bundle-version}{"\n"}{end}'
sudo k3s kubectl api-resources --api-group=gateway.networking.k8s.io
```

对照[插件兼容矩阵](./plugins.md)选择兼容控制器（已有 `v1.7` 可在控制台 **集群管理 → 集群组件** 选用 Traefik `v3.8.3`；仅在确认无 `v1.7+` CRD 的空白集群上才按需考虑显式传入 `--with-envoy-gateway`）。**禁止降级 CRD 或删除保护策略。**
- **下载源边界**：`--china-mirror` 仅配置 k3s 来源与容器镜像加速，**不代理 GitHub 清单，也不表示内网可完全离线**，且不继承安装器的 `GH_PROXY`。
  - `--github-release-proxy`：显式可信 HTTP(S) 前缀，拼接完整 GitHub Release URL；不自动选择或切换第三方。
  - `--gateway-api-source` / `--envoy-gateway-source`：仅在显式启用可选网关时指定可信清单 HTTP(S) 地址或**目标主机**绝对文件路径，优先于代理。
  - URL 不接受内嵌凭据、查询参数或片段；清单下载超时失败即停止，不自动换源。本地清单不包含 k3s 安装材料或控制器、插件和业务镜像，断网环境见[离线安装指南](./china-install.md)。

## 3. 验证并邀请成员

1. 在全新实例的 **创建首个平台管理员** 页面完成注册。初始化前请限制控制台访问范围。
2. 确认 `doctor` 输出包含 `[ OK ] Database` 和 `[ OK ] Kubernetes API`。打开 **集群管理** 核对目标集群、环境、**用量与配额** 与 **集群组件**（可用组件与默认网关独立查看，已有可用网关无需重复安装）。
3. 若缺少默认 `StorageClass`，先配置存储再尝试动态创建存储卷；容器镜像仓库与团队源码仓库目录在 **平台设置 → 仓库连接** 维护，可选扩展在 **平台设置 → 扩展** 管理，审批通知机器人在 **审批中心 → 通知渠道**（`#/approvals?tab=notifiers`）统一配置。
4. 打开 **项目空间** 创建开发空间，再到 **团队与权限** [配置团队预算、团队 Skill/MCP 并邀请成员或按需签发 AI 接入包](./admin-handbook.md)。成员登录 **我的工作空间** 即可先查看项目与服务日志，获发授权后可[验证本地 AI 工具权限](./ai-workflow.md)。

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

- 也支持 MySQL。测试时可用 `--tls-self-signed` 替代证书参数。请确保客户端信任服务证书，且证书覆盖 `--public-url` 中的主机名。
- 使用私有 CA 时，`serve --access-pack-ca` 为新签发的 kubectl 配置指定 CA 公开证书，`login --ca-file` 用于 CLI 登录。MCP 和 OpenAPI 客户端需分别[配置信任](./compatibility.md#in-development)。
- 使用 SQLite 时，按实际路径运行 [`kubeberth backup`](../reference/cli.md)。备份是压缩归档，可能同时含有数据库与 `.kubeberth.key`，请加密保存并限制访问。
- 账户恢复请使用标准输入方式，见 [CLI 重置密码](../reference/cli.md#kubeberth-reset-password)。


[版本说明](./changelog.md) · [兼容性说明](./compatibility.md) · [浏览器体验](../experience.md)


HTTP 仅用于本机回环体验；远程接入使用 HTTPS。接入包和完整接入 URL 应由客户端私下保存，不要分享或写入日志。

<!-- Preserve existing section links. -->
<span id="选择并核对安装版本"></span>
<span id="引导下载源-v1-1-0-正式版"></span>
