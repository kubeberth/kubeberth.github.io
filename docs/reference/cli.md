# CLI 命令行参考

本文介绍 KubeBerth **v0.1.1** 的 CLI。可用 `kubeberth version` 核对本地程序版本。

管理员用 `serve` 启动平台，用 `doctor` 检查环境。团队成员推荐在 **我的工作空间**（`/#/portal`）领取项目空间接入包，在服务端已配置空间模板时也可使用 `login` 命令。第一次安装请先看[快速开始](../guide/quickstart.md)。

## `kubeberth version`

查看本地二进制版本，使用 `--help` 确认当前版本支持的命令和参数。

```bash
kubeberth version
kubeberth --help
kubeberth serve --help
```

## `kubeberth serve`

启动控制台、Kubernetes 护栏代理、OpenAPI 和 MCP 服务。以下示例仅在本机监听，使用当前目录下的 SQLite 数据库。

```bash
kubeberth serve --addr 127.0.0.1:8080 --public-url http://127.0.0.1:8080
```

另开终端检查服务。返回 `"status":"ok"` 和 `"mode":"control"` 后，打开 `http://127.0.0.1:8080`。全新实例可在网页创建首位管理员。

```bash
curl -fsS http://127.0.0.1:8080/api/v1/health
```

| 参数 | 默认值 | 作用 |
|---|---|---|
| `--addr` | `:8080` | 监听地址。仅本地使用时请像示例一样指定回环地址 |
| `--public-url` | 空 | 写入接入包和通知的外部地址。团队使用时填写成员能访问的 HTTPS 地址 |
| `--kubeconfig` | 自动探测 | 读取宿主集群配置并尝试注册该集群 |
| `--db-driver` | `sqlite` | 支持 `sqlite`、`postgres`、`mysql` |
| `--db-dsn` | `./data/kubeberth.db` | SQLite 文件路径或外部数据库连接串 |
| `--encryption-key` | 自动管理 | 数据库敏感字段的加密主密钥。未指定时先读取 `KUBEBERTH_ENCRYPTION_KEY`，再使用本地 `.kubeberth.key` |
| `--tls-cert`、`--tls-key` | 空 | 成对提供 PEM 证书和私钥路径以启用 HTTPS |
| `--tls-self-signed` | `false` | 自动生成自签名证书，适合本地验证 |
| `--access-pack-ca` | 空 | 为新签发的 kubeconfig 指定平台 HTTPS 入口的 CA 公开证书 PEM 路径。自签名模式默认嵌入服务证书，可信反向代理可填 `system` 使用系统信任 |
| `--memory` | `false` | 临时内存存储，退出后丢失平台数据 |
| `--admin-user`、`--admin-password` | `admin`、空 | 仅设置初始密码时使用。建议在首次打开控制台时创建管理员 |

`serve`、`doctor` 和 `deliver` 未指定 `--kubeconfig` 时，依次尝试集群内配置、`KUBECONFIG` 指定的单个文件、`~/.kube/config`。启动前请确认目标集群，`--memory` 只影响平台存储。

## `kubeberth init-cluster`

在 Linux 主机预览初始化计划。`v0.1.1` 默认仅安装 k3s（禁用 Traefik）；Gateway API `v1.6.1` CRD + Envoy Gateway 与 `kubeberth.service` 均为可选（需显式传入 `--with-envoy-gateway` / `--install-systemd`）。若已检测到 k3s 或 RKE2 配置文件，会跳过 k3s 安装。**若集群已存在 Gateway API `v1.7` CRD，请勿传入 `--with-envoy-gateway`，禁止降级 CRD 或删除保护策略。**

```bash
"$HOME/.local/bin/kubeberth" init-cluster --dry-run
```

看到 `no commands executed` 表示只输出计划。确认目标主机与计划后，先安装到 `/usr/local/bin/kubeberth`，再以管理员权限用 `sudo /usr/local/bin/kubeberth init-cluster` 去掉 `--dry-run` 执行。

| 参数 | 默认值 | 作用 |
|---|---|---|
| `--dry-run` | `false` | 预览计划 |
| `--china-mirror` | `false` | 使用国内安装源并写入 containerd 镜像加速配置（不代理 GitHub 清单，不表示可完全离线） |
| `--with-envoy-gateway` | `false` | 可选安装 Gateway API `v1.6.1` CRD 和 Envoy Gateway 控制器（已有 `v1.7` CRD 时请跳过） |
| `--install-systemd` | `false` | 显式写入并启动 `kubeberth.service`，要求二进制位于 `/usr/local/bin/kubeberth` |
| `--public-host` | 空 | 主机 IP 或域名，仅用于通告地址（不改变回环监听） |
| `--addr` | `127.0.0.1:8080` | 写入 systemd 服务的监听地址 |

<span id="引导下载源-v1-1-0"></span>

### 引导下载源

| 参数 | 默认值 | 作用 |
| --- | --- | --- |
| `--github-release-proxy` | 空 | 完整 GitHub Release URL 的显式 HTTP(S) 前缀，不自动切换第三方 |
| `--gateway-api-source` | 空 | 可信 Gateway API 清单 HTTP(S) 地址或目标主机绝对文件路径，优先于代理 |
| `--envoy-gateway-source` | 空 | 可信 Envoy 清单 HTTP(S) 地址或目标主机绝对文件路径，优先于代理 |

这些参数拒绝 URL 内嵌凭据、查询和片段。`--china-mirror` 配置 k3s/仓库源，不代理这些 GitHub 清单。初始化前先看[已有 Gateway 风险和下载源说明](../guide/quickstart.md)。本地清单不包含容器镜像，也不证明控制器/CNI 兼容。

## `kubeberth login`

让管理员先配置团队邀请码和空间模板。请在项目目录之外的私有目录运行命令，将平台根地址、邀请码和用户名分别放入本地环境变量。远程接入请使用 HTTPS。命令会加入团队、申请开发空间，并写入接入文件。

```bash
kubeberth login --server "$KB_SERVER" --invite "$KB_INVITE" --username "$KB_USERNAME"
```

看到 `Dev Sandbox Ready` 后，用以下命令检查空间访问权限。新空间返回空列表也正常。当前控制台界面默认通过管理员创建项目空间并发放邀请/授权接入包；若服务端未通过 API 配置空间模板，命令会输出 `No Space Templates configured yet` 并引导你打开 `/#/portal`（**我的工作空间**）获取已分配空间的接入包。

```bash
kubectl --kubeconfig ./.kubeberth/kubeconfig.yaml get pods
```

| 参数 | 默认值 | 作用 |
|---|---|---|
| `--server`、`--invite`、`--username` | 必填 | 平台根地址、团队邀请码与用户名 |
| `--ca-file` | 空 | 登录时额外信任的 CA 公开证书 PEM 路径。保留 TLS 证书校验，MCP 和 OpenAPI 客户端需分别配置信任 |
| `--display-name` | 空 | 可选显示名 |
| `--password` | 空 | 可选的门户登录密码，设置时至少 6 个字符 |
| `--template` | 首个可用模板 | 空间模板 ID |
| `--space` | `<username>-dev` | 开发空间名称 |
| `--output-dir` | `./.kubeberth` | 写入 `kubeconfig.yaml`、`SKILL.md` 与 `mcp.json`（ beta.6 还会一并解压团队 `skills/*/SKILL.md`、`mcp/mcp.template.json` 与 `install-ai-env.sh`），已有同名文件会被覆盖 |

::: warning 保护接入包
将接入文件保存在只有本人可读的目录，避免上传、粘贴或交给助手读取。授权轮换或续期后，使用新接入包更新客户端。命令行参数可能出现在进程列表中，共享环境建议改用网页端的 **我的工作空间**（`/#/portal`）。
:::

## `kubeberth sync`（beta.6）

**beta.6 新增子命令**（旧版 `v0.1.0-beta.5` 二进制不包含此命令）。无需轮换 Token，拉取所属团队最新绑定的 Skill 规范与零明文 MCP 模板到本地目录。详见[团队 Skill 与 MCP 接入包](../guide/ai-kit.md)。

```bash
source ~/.kubeberth/spaces/<namespace>/kubeberth.env
kubeberth sync
```

| 参数 | 默认值 | 作用 |
|---|---|---|
| `--server` | 自动从 `KB_API` 解析根地址 | KubeBerth 平台根地址（例如 `https://kb.example.com`，**不要**带 `/openapi/v1` 后缀；若已 `source kubeberth.env` 可省略此参数） |
| `--token` | 读取 `KB_TOKEN` | 空间接入授权 Bearer Token（仅用于拉取规则，不会轮换凭据） |
| `--dir` | `~/.kubeberth/ai-kit` | 解压写入 `skills/*/SKILL.md`、`mcp/mcp.template.json`、`mcp/clients.md` 与 `install-ai-env.sh` 的目录 |
| `--ca-file` | 空 | 私有 HTTPS CA 公开证书 PEM 路径 |

## `kubeberth doctor`

使用与 `serve` 相同的数据库和集群配置。以下是 k3s 与 systemd 安装示例（`v0.1.1` 的 `doctor` 为只读诊断；保留 `test -f && test -s` 保护路径以兼容旧版 `v0.1.0`，避免误建空库）：

```bash
sudo test -f /var/lib/kubeberth/kubeberth.db &&
sudo test -s /var/lib/kubeberth/kubeberth.db &&
sudo /usr/local/bin/kubeberth doctor --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-driver sqlite --db-dsn /var/lib/kubeberth/kubeberth.db
```

检查输出中的 `[FAIL]` 和 `[WARN]`。诊断涵盖数据库、Kubernetes API、默认存储类、metrics-server、Gateway API 资源和控制器探测。部分失败仍返回零退出码。分享诊断信息前请移除连接串和内部地址。

## `kubeberth deliver`

使用目标集群配置加载 [Helm Chart 或离线包](../guide/releases.md)。这是免登录的临时服务，请保持本机监听，用完按 `Ctrl+C` 停止。

```bash
kubeberth deliver --addr 127.0.0.1:8090 \
  --bundle ./crm-1.0.0-offline.tar.gz --kubeconfig "$TARGET_KUBECONFIG"
```

在另一终端运行以下命令。`"mode":"delivery"` 表示交付服务已启动。加载文件后，仍需单独导入所需镜像、部署 Chart 并验证工作负载。

```bash
curl -fsS http://127.0.0.1:8090/api/v1/health
```

| 参数 | 默认值 | 作用 |
|---|---|---|
| `--addr` | `127.0.0.1:8090` | 临时服务监听地址 |
| `--bundle` | 空 | KubeBerth 离线包（`.tar.gz`）或 Helm Chart（`.tgz`）路径 |
| `--kubeconfig` | 自动探测 | 目标集群配置文件路径 |

## `kubeberth backup`

使用 `VACUUM INTO` 为 SQLite 元数据库生成一致性快照。请确认 `--db-dsn` 指向运行实例的数据库，输出路径使用新文件名。

```bash
kubeberth backup --db-dsn /var/lib/kubeberth/kubeberth.db
```

默认从 `./data/kubeberth.db` 读取数据，写入 `kubeberth-backup-<timestamp>.tar.gz`。可用 `-o` 或 `--out` 指定输出路径。成功后会打印 `Backup created` 和归档内容。

::: warning 单独保护备份
归档含 `kubeberth.db` 与 `manifest.json`，数据库旁存在 `.kubeberth.key` 时也会打包该文件。使用外部主密钥时需单独备份。平台元数据备份不含应用数据库和 PVC 数据。
:::

## `kubeberth reset-password`

该命令直接更新数据库中的账户并启用登录。先核对数据库路径、目标用户名与备份。新密码至少需要 6 个字符。命令行参数可能出现在进程列表中，避免将实际密码写入命令、历史或脚本文件。

`--password-stdin` 从标准输入读取纯文本直至 EOF，允许末尾带有 LF 或 CRLF。请直接传入文本，无需 JSON 编码。与 `--password` 同用或空白输入会被拒绝。重置成功后撤销该目标用户先前的控制台会话，不影响其他用户。

推荐由可信提示程序或凭据管理器通过进程管道输入。以下示例使用内存传值，不通过 shell；先将 `ISOLATED_DB` 设为隔离恢复数据库路径、`ADMIN_USERNAME` 设为目标账户。密码不会作为命令行参数、文件或输出保存。

```python
import getpass
import os
import subprocess

password = getpass.getpass("New password: ")
subprocess.run([
    "kubeberth", "reset-password",
    "--db-driver", "sqlite",
    "--db-dsn", os.environ["ISOLATED_DB"],
    "--username", os.environ["ADMIN_USERNAME"],
    "--password-stdin",
], input=(password + "\n").encode(), check=True)
```

恢复账户前，先在隔离环境中用数据库恢复副本验证 CLI。确保二进制文件、数据库和加密材料相匹配。

[接入资料与技能说明](../guide/ai-workflow.md#skill-safety)

<!-- Preserve existing section links. -->
<span id="引导下载源-v1-1-0-正式版"></span>
