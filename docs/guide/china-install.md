# 国内网络与离线安装

::: warning CNB 国内镜像同步提示
`v0.1.0-beta.3` 已发布至 [GitHub Releases](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.3)；截至 2026-12-22，[CNB 国内发布页](https://cnb.cool/kubeberth/releases/-/releases)暂未同步 `v0.1.0-beta.3` 标签（当前最新可见 `v0.1.0-beta.2`）。同步完成后即可直接运行下方命令；当前也可从 GitHub Release 或通过下方离线方式安装 `v0.1.0-beta.3`。
:::

以下命令安装 KubeBerth 测试版 **v0.1.0-beta.3**。请保留完整版本标签，确保安装脚本、二进制文件和校验清单来自同一次发布。请先在 [CNB 国内发布页](https://cnb.cool/kubeberth/releases/-/releases) 确认 `install.sh`、目标平台的二进制文件和 `sha256sums.txt` 均已同步。下方命令只从 CNB 下载这三项文件，不访问 GitHub 或 GitHub API。

支持 Linux/macOS、AMD64/ARM64，需要 `curl` 和 `sha256sum` 或 `shasum`。完整复制下方命令即可。它在独立 shell 和全新临时目录中下载、校验、安装，退出时仅清理本次临时目录，不会覆盖当前目录的文件或改变终端设置。

```sh
sh <<'KUBEBERTH_INSTALL'
set -eu
work_dir=$(mktemp -d "${TMPDIR:-/tmp}/kubeberth-install.XXXXXX")
trap 'rm -rf -- "$work_dir"' 0
trap 'exit 1' HUP INT TERM
cd "$work_dir"

# 1. 从 CNB 下载指定版本的安装脚本。
export KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download
export KUBEBERTH_VERSION=v0.1.0-beta.3
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
unset KUBEBERTH_OFFLINE_DIR KUBEBERTH_DOWNLOAD_DIR
curl -q -fLs --proto '=https' --proto-redir '=https' \
  --connect-timeout 10 --max-time 60 \
  "$KUBEBERTH_RELEASE_BASE/$KUBEBERTH_VERSION/install.sh" -o install.sh

# 2. 先核对脚本校验值。
printf '%s  install.sh\n' \
  32b469ce4ec00ea4914a686188f28d3a2f29b1391345fd1695bf31f2575d8d3c \
  > install.sh.sha256
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum -c install.sh.sha256
else
  shasum -a 256 -c install.sh.sha256
fi

# 3. 安装到个人目录并确认版本。
mkdir -p "$KUBEBERTH_INSTALL_DIR"
[ -w "$KUBEBERTH_INSTALL_DIR" ] || { echo '安装目录不可写。' >&2; exit 1; }
sh ./install.sh
"$KUBEBERTH_INSTALL_DIR/kubeberth" version
KUBEBERTH_INSTALL
```

执行后请确认版本输出包含 `kubeberth v0.1.0-beta.3`。默认安装到 `$HOME/.local/bin`，也可以预先设置 `KUBEBERTH_INSTALL_DIR` 指定其他可写目录。将安装目录加入 `PATH` 后即可直接运行 `kubeberth`。安装程序还会校验二进制文件的 SHA256 和程序头。下载或校验失败时保留原有安装。

这里只安装平台本体，不初始化集群或启动服务。k3s、网关、容器镜像和插件依赖需要单独准备，国内发行基址不会自动配置这些下载。

## 下载失败时怎么办

国内安装需要访问 `cnb.cool` 和 `asset.cnb.cool`，请检查 DNS、HTTPS 出口及系统时间。保留代码块中的国内基址和固定版本，重新执行完整代码块即可。显式国内源失败会退出，不会默默改用 GitHub；下载或校验失败也不会覆盖旧安装。

若网络持续缓慢，可按下文设置超时，或在联网工作站[生成完整离线包](#联网工作站一条命令生成完整离线包)后传入目标机。不要通过关闭 TLS 或跳过 SHA256 来绕过错误。企业正向代理和自建镜像的配置见后文。

只有未设置 `KUBEBERTH_RELEASE_BASE`、`GH_PROXY` 和离线目录时，安装器才默认先尝试 [GitHub 上的指定版本](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.3)，再回退到官方资产 API。API 下载仍可能跳到同一个资产域名，不保证能解决国内出口限制。解析 API 元数据需要 Python 3，上述 CNB 安装不需要 Python 3。

## 超时、低速检测与显式重试

默认不会自动重试同一 URL，所有请求和重试等待共用同一个总预算。显式指定 CNB 或自建镜像基址时，不会回退 GitHub。启动时会显示时限，超时后退出并保留旧安装，不会无限等待。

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

若接受慢速长等待，可在代码块内、执行安装程序前设置 `KUBEBERTH_DOWNLOAD_TIMEOUT=4800` 和 `KUBEBERTH_TOTAL_TIMEOUT=5400`，保留 TLS 和哈希校验。`Ctrl-C` 可取消安装并清理本次临时文件。

## 自建或国内镜像基址

以下高级示例假定你另行保存并校验了 `install.sh`；推荐代码块的临时副本会在退出时清理。无需搭建新服务；已有静态 HTTPS 站点或内网文件服务即可。基址契约如下，二进制和 `sha256sums.txt` 必须取自同一次官方 Release：

```text
<基址>/v0.1.0-beta.3/kubeberth-linux-amd64
<基址>/v0.1.0-beta.3/kubeberth-linux-arm64
<基址>/v0.1.0-beta.3/sha256sums.txt
```

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?设置可信 HTTPS 发行目录}" \
KUBEBERTH_VERSION=v0.1.0-beta.3 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

安装器只在基址后追加 `/<版本>/<文件>`，基址本身须包含镜像服务要求的路径前缀。安装器直接读取 `v0.1.0-beta.3` 目录，不查询 GitHub API。显式镜像失败会退出，不自动回退 GitHub。

## 显式 GitHub 代理与企业正向代理

GitHub 代理是 URL 前缀：`<代理>/https://github.com/<仓库>/releases/download/<版本>/<资产>`。选用你信任且允许使用的 HTTPS 代理，并从其文档确认这种路径受支持。脚本没有内置公共代理地址。

```sh
GH_PROXY="${TRUSTED_GH_PROXY:?设置可信 HTTPS 代理基址}" \
KUBEBERTH_VERSION=v0.1.0-beta.3 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

代理须支持按 `v0.1.0-beta.3` 标签下载发布文件。显式代理失败后不切换其他来源。`KUBEBERTH_RELEASE_BASE` 优先于 `GH_PROXY`，二者均优先于官方网络模式。

企业正向代理通过 curl 的标准环境配置传递，不改写资源 URL。由组织安全配置注入 `HTTPS_PROXY`，然后运行安装器；不要在聊天、命令示例或日志里写入代理凭据。

```sh
: "${HTTPS_PROXY:?先按组织规范配置 HTTPS_PROXY}"
export HTTPS_PROXY
KUBEBERTH_VERSION=v0.1.0-beta.3 sh ./install.sh
```

curl 同样遵循 `NO_PROXY`。企业 CA 可通过 `CURL_CA_BUNDLE` 指向管理员提供的证书文件，不要使用 `-k`。`curl -q` 禁止读取用户 `.curlrc`，避免其调试输出泄露地址。不要用 `sh -x` 调试含敏感环境的安装过程；sudo 也可能清理代理环境，优先下载到用户可写目录后再做管理员安装。

## 联网工作站一条命令生成完整离线包

在已取得源码的工作站运行，无需收费服务或上传文件。目标可与工作站架构不同，下载后不运行目标二进制。若尚无源码，先在这台工作站执行（这两步不是在受限服务器执行）：

```sh
git clone --depth 1 --branch v0.1.0-beta.3 https://github.com/kubeberth/kubeberth.git kubeberth-download
cd kubeberth-download
```

随后一条命令获取并校验完整安装包：

```sh
sh scripts/package-offline.sh linux amd64 v0.1.0-beta.3 ./kubeberth-linux-amd64-offline.tar.gz
```

ARM64 主机把 `amd64` 改为 `arm64`，同样支持 `darwin`。可以在命令前传入上述镜像、代理或 `KUBEBERTH_DOWNLOAD_MODE=api`。输出已存在时，脚本会拒绝覆盖。离线包会记录指定的版本，校验清单用于核对包内二进制文件。

通过已有的安全文件传输方式把压缩包带到内网主机，然后：

```sh
tar -xzf kubeberth-linux-amd64-offline.tar.gz
mkdir -p "$HOME/.local/bin"
KUBEBERTH_VERSION=v0.1.0-beta.3 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./kubeberth-offline/install-offline.sh
"$HOME/.local/bin/kubeberth" version
```

包内包括二进制、原始官方 `sha256sums.txt`、版本选择记录和两份安装入口。离线入口强制使用本地文件，不会运行 curl，也不会连接 GitHub。也可以直接使用：

```sh
KUBEBERTH_OFFLINE_DIR=./kubeberth-offline \
KUBEBERTH_VERSION=v0.1.0-beta.3 \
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
