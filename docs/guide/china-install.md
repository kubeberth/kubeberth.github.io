# 国内网络与离线安装

先区分两个下载：取得 `install.sh`，以及由它下载 KubeBerth 二进制。`GH_PROXY`、`KUBEBERTH_RELEASE_BASE` 是安装器的资源下载配置，不会替你取得安装脚本。可从官网保存脚本，或在联网工作站取得源码后将脚本传入服务器；不要反复尝试不明代理。安装器不自动选择第三方，也不上传主机数据。

已知服务器链路只有约 22KB/s 时，69MB 二进制约需 53 分钟，不建议在服务器上重复尝试直连或 API。优先在可联网工作站[生成完整离线包](#联网工作站一条命令生成完整离线包)，或直接配置[可信镜像基址](#自建或国内镜像基址)。两者都能跳过服务器的 GitHub 下载路径。

## 火山云服务器复验契约

以下是在已取得 `install.sh` 的目录执行的快速联网尝试：单次最多 60 秒，总预算 90 秒，连续 20 秒低于 32KiB/s 会失败。它刻意提前结束现场慢链路，失败后改用镜像或离线包。不要求 root；版本明确指定 RC，避免 `latest` 安装稳定版导致误判。

```sh
mkdir -p "$HOME/.local/bin"
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_DOWNLOAD_MODE=api \
KUBEBERTH_DOWNLOAD_TIMEOUT=60 KUBEBERTH_TOTAL_TIMEOUT=90 \
KUBEBERTH_SPEED_LIMIT=32768 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" \
sh ./install.sh
"$HOME/.local/bin/kubeberth" version
```

安装器支持 Linux/macOS、amd64/arm64，按目标机识别架构。在线需要 curl；官方 API 回退需要 Python 3；所有路径需要 `sha256sum` 或 `shasum`。安装目标目录不存在时会请求 sudo；不想提权时先执行 `mkdir -p "$HOME/.local/bin"`。上面的命令仅安装二进制，不会初始化集群或启动服务。

默认 `KUBEBERTH_DOWNLOAD_MODE=auto`：先走 GitHub Release 下载路径，失败才使用官方 API。`latest` 直连使用 GitHub 的稳定版端点，不依赖 API 配额；API 回退解析最新稳定版，并拒绝草稿和 RC。RC 必须显式指定 `KUBEBERTH_VERSION=v1.1.0-rc.1`。该候选版已发布；默认 `latest` 仍为稳定版 v1.0.2，不会自动选择 RC。

API 下载使用发行元数据中的精确资产 ID 和 `Accept: application/octet-stream`，**没有把 `browser_download_url` 换个名字再下载**。[GitHub 官方说明](https://docs.github.com/en/rest/releases/assets#get-a-release-asset)指出，API 可能直接返回文件，也可能重定向。`api.github.com` 可达不代表 `release-assets.githubusercontent.com` 可达；两条路径最终可能受同一出口限制。API 限流、重定向不可达或 TLS 失败都会终止，旧安装保留。安装器不会关闭证书校验，也不会输出可能携带凭据的源地址和 curl 原始错误。

## 超时、低速检测与显式重试

默认不会自动重试同一 URL。请求失败时，`auto` 模式仍可回退官方 API，但所有请求、回退和重试等待共用同一个总预算。启动时会显示时限，超时后退出并保留旧安装，不会无限等待。

| 环境变量 | 默认值 | 允许范围与含义 |
| --- | --- | --- |
| `KUBEBERTH_CONNECT_TIMEOUT` | `10` | 1–300 秒，建立连接时限 |
| `KUBEBERTH_DOWNLOAD_TIMEOUT` | `300` | 1–86400 秒，单次请求时限 |
| `KUBEBERTH_TOTAL_TIMEOUT` | `600` | 1–86400 秒，全部网络请求与重试等待预算 |
| `KUBEBERTH_DOWNLOAD_RETRIES` | `0` | 0–3，每个 URL 额外重试次数 |
| `KUBEBERTH_RETRY_DELAY` | `2` | 0–30 秒，重试间隔 |
| `KUBEBERTH_SPEED_TIME` | `20` | 1–300 秒，持续低速检测窗口 |
| `KUBEBERTH_SPEED_LIMIT` | `1024` | 1–1048576 字节/秒，低速门槛 |

配置使用十进制整数，不加前导零。单次请求的实际时限不超过剩余总预算。总预算仅约束下载阶段，不包含离线验证、解包或管理员安装。有限重试仅处理临时连接/传输错误和 HTTP 408、429、500、502、503、504；TLS/证书错误不重试。每次重试从头下载，不做断点续传。失败后重新执行命令也是从头开始；不要让任务调度器无限重跑。

只有明确接受慢速长等待时，才主动放宽限制，例如单次 80 分钟、总预算 90 分钟；仍保持 TLS、哈希和程序头校验：

```sh
KUBEBERTH_DOWNLOAD_MODE=api \
KUBEBERTH_CONNECT_TIMEOUT=15 \
KUBEBERTH_DOWNLOAD_TIMEOUT=4800 KUBEBERTH_TOTAL_TIMEOUT=5400 \
KUBEBERTH_DOWNLOAD_RETRIES=1 KUBEBERTH_RETRY_DELAY=2 \
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

对现场慢链路，更推荐下面的镜像或离线方案，而不是放大时限。`Ctrl-C` 可提前终止；尚未校验完成的文件不会替换旧安装。

## 自建或国内镜像基址

无需搭建新服务；已有静态 HTTPS 站点或内网文件服务即可。基址契约如下，二进制和 `sha256sums.txt` 必须取自同一次官方 Release：

```text
<基址>/v1.1.0-rc.1/kubeberth-linux-amd64
<基址>/v1.1.0-rc.1/kubeberth-linux-arm64
<基址>/v1.1.0-rc.1/sha256sums.txt
```

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?设置可信 HTTPS 发行目录}" \
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

不拼接仓库名或 `/releases/download/`。若使用 `latest`，镜像维护者须提供 `<基址>/latest/`，仅指向稳定版，并保证二进制与校验清单同步更新。安装器不访问 GitHub API 来解析这个目录。建议生产环境固定版本。

## 显式 GitHub 代理与企业正向代理

GitHub 代理是 URL 前缀：`<代理>/https://github.com/<仓库>/releases/download/<版本>/<资产>`。选用你信任且允许使用的 HTTPS 代理，并从其文档确认这种路径受支持。脚本没有内置公共代理地址。

```sh
GH_PROXY="${TRUSTED_GH_PROXY:?设置可信 HTTPS 代理基址}" \
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

`GH_PROXY` 的 `latest` 使用代理的 `/https://github.com/<仓库>/releases/latest/download/<资产>`，无需访问 API。代理必须保留 GitHub 对稳定版 latest 的语义。显式代理失败后不切换其他来源。`KUBEBERTH_RELEASE_BASE` 优先于 `GH_PROXY`，二者均优先于官方网络模式。

企业正向代理通过 curl 的标准环境配置传递，不改写资源 URL。由组织安全配置注入 `HTTPS_PROXY`，然后运行安装器；不要在聊天、命令示例或日志里写入代理凭据。

```sh
: "${HTTPS_PROXY:?先按组织规范配置 HTTPS_PROXY}"
export HTTPS_PROXY
KUBEBERTH_VERSION=v1.1.0-rc.1 sh ./install.sh
```

curl 同样遵循 `NO_PROXY`。企业 CA 可通过 `CURL_CA_BUNDLE` 指向管理员提供的证书文件，不要使用 `-k`。`curl -q` 禁止读取用户 `.curlrc`，避免其调试输出泄露地址。不要用 `sh -x` 调试含敏感环境的安装过程；sudo 也可能清理代理环境，优先下载到用户可写目录后再做管理员安装。

## 联网工作站一条命令生成完整离线包

在已取得源码的工作站运行，无需收费服务或上传文件。目标可与工作站架构不同，下载后不运行目标二进制。若尚无源码，先在这台工作站执行（这两步不是在受限服务器执行）：

```sh
git clone --depth 1 https://github.com/kubeberth/kubeberth.git kubeberth-download
cd kubeberth-download
```

随后一条命令获取并校验完整安装包：

```sh
sh scripts/package-offline.sh linux amd64 v1.1.0-rc.1 ./kubeberth-linux-amd64-offline.tar.gz
```

ARM64 主机把 `amd64` 改为 `arm64`。同样支持 `darwin`。可以在命令前传入上述镜像、代理或 `KUBEBERTH_DOWNLOAD_MODE=api`。输出已存在会拒绝覆盖。也支持 `latest`：直连或代理成功时记录选择器 `latest`，API 回退成功时记录解析出的固定版本；文件哈希固定包内实际字节。需要明确版本审计时直接指定版本。

通过已有的安全文件传输方式把压缩包带到内网主机，然后：

```sh
tar -xzf kubeberth-linux-amd64-offline.tar.gz
mkdir -p "$HOME/.local/bin"
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./kubeberth-offline/install-offline.sh
"$HOME/.local/bin/kubeberth" version
```

包内包括二进制、原始官方 `sha256sums.txt`、版本选择记录和两份安装入口。离线入口强制使用本地文件，不会运行 curl，也不会连接 GitHub。也可以直接使用：

```sh
KUBEBERTH_OFFLINE_DIR=./kubeberth-offline \
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

校验清单对目标文件名必须恰好有一条合法 SHA256，重复项、缺项、哈希不符、HTML 错误页面和错误程序头均拒绝。校验完成后，在目标文件系统暂存并原子替换，之前的安装不会因下载或校验失败被覆盖。SHA256 证明二进制与清单一致；通过镜像获取时仍须信任清单来源，不能把同源哈希当成数字签名。该包只包含 KubeBerth 安装材料，不包含 k3s 或容器镜像。

## 不同“镜像”解决不同问题

| 配置 | 作用 | 配置位置 |
| --- | --- | --- |
| 安装器资源基址 / GitHub 代理 | 下载 KubeBerth 二进制和校验清单 | 本文环境变量 |
| 企业正向代理 | 为 curl 提供网络出口 | `HTTPS_PROXY`、`NO_PROXY`、企业 CA |
| k3s 下载源 | 下载 k3s 安装脚本和发行材料 | 新主机 `init-cluster --china-mirror` |
| 容器镜像加速 | kubelet/containerd 拉取镜像 | `/etc/rancher/k3s/registries.yaml` |
| 插件镜像重写 | 替换插件清单中声明的镜像引用 | 插件安装的 `useChinaMirror` 设置及包内镜像声明 |

`init-cluster --china-mirror --dry-run` 会展示当前配置的 k3s 来源和容器仓库地址，审核后再去掉 `--dry-run`；它会写 containerd 配置，不能解决本安装器下载失败。插件来源及镜像声明应先审核；关闭 `useChinaMirror` 可保留上游镜像引用。这些设置不会互相继承，离线集群仍需单独准备 k3s、网关、插件和业务镜像。详见[快速开始](./quickstart)与[插件](./plugins)。
