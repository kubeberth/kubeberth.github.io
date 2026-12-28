# 国内在线、国际在线与离线安装

三种方式相互独立，**不要混用**：

- **国内在线**（CNB）：中文首页默认启用，固定 `v0.1.1`（安装时仅需核对所用附件的 SHA256；参见[单次空白主机在线实测](./field-test.md#v0-1-1)）。
- **国际在线**（GitHub）：英文首页默认启用，固定 `v0.1.1`。
- **离线安装**（同目录 3 文件）：**仅安装平台控制面本体**；k3s、Gateway API 网关与镜像仓库按需单独准备（目前**仅网关相关镜像**完成了双架构离线内容校验与试导入，不包含完整 Git、Zot、构建器或语言依赖镜像）。

安装示例均固定 `v0.1.1`、显式写入用户目录 `$HOME/.local/bin`、先下载校验再执行并输出版本；完成后确认输出包含 `v0.1.1`，再继续查看[首次部署指南](/guide/first-deployment)。

## 1. 国内在线（CNB）

先从 [CNB `v0.1.1` 发行页](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.1)下载 `install.sh` 并校验 SHA256，再通过不含版本的 `KUBEBERTH_RELEASE_BASE` 在线安装平台控制面（6 个附件）：

```sh
curl -qfsSL --proto '=https' --proto-redir '=https' https://cnb.cool/kubeberth/releases/-/releases/download/v0.1.1/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
```

## 2. 国际在线（GitHub）

先下载 `install.sh` 并校验 SHA256，再执行安装到 `$HOME/.local/bin` 并输出版本：

```sh
curl -qfsSL --proto '=https' --proto-redir '=https' https://kubeberth.github.io/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
```

## 3. 离线安装（仅平台控制面）

在联网环境从 [GitHub Release `v0.1.1`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.1) 下载以下 **3 个同版文件** 并放入同一目录：

1. `install.sh`
2. `sha256sums.txt`
3. 对应平台二进制（例如 `kubeberth-linux-amd64`、`kubeberth-linux-arm64`、`kubeberth-darwin-amd64` 或 `kubeberth-darwin-arm64`）

拷贝到目标主机后，在该目录执行：

```sh
KUBEBERTH_OFFLINE_DIR="$PWD" KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
```

安装程序会在本地完成 SHA256 校验后再覆盖安装，无需外网访问。

---

## 高级选项（按需展开）

<details>
<summary>手动核对安装脚本 SHA256（高安全环境推荐）</summary>

```sh
sh <<'KUBEBERTH_INSTALL'
set -eu
work_dir=$(mktemp -d "${TMPDIR:-/tmp}/kubeberth-install.XXXXXX")
trap 'rm -rf -- "$work_dir"' 0
trap 'exit 1' HUP INT TERM
cd "$work_dir"

export KUBEBERTH_RELEASE_BASE=https://github.com/kubeberth/kubeberth/releases/download
export KUBEBERTH_VERSION=v0.1.1
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
unset KUBEBERTH_OFFLINE_DIR KUBEBERTH_DOWNLOAD_DIR

curl -q -fLs --proto '=https' --proto-redir '=https' \
  --connect-timeout 10 --max-time 60 \
  "$KUBEBERTH_RELEASE_BASE/$KUBEBERTH_VERSION/install.sh" -o install.sh

printf '%s  install.sh\n' \
  a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 \
  > install.sh.sha256
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum -c install.sh.sha256
else
  shasum -a 256 -c install.sh.sha256
fi

mkdir -p "$KUBEBERTH_INSTALL_DIR"
sh ./install.sh
"$KUBEBERTH_INSTALL_DIR/kubeberth" version
KUBEBERTH_INSTALL
```

</details>

<details>
<summary>下载超时、低速检测与重试参数</summary>

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `KUBEBERTH_CONNECT_TIMEOUT` | `10` | 连接超时（秒，1–300） |
| `KUBEBERTH_DOWNLOAD_TIMEOUT` | `300` | 单次请求超时（秒，1–86400） |
| `KUBEBERTH_TOTAL_TIMEOUT` | `600` | 总下载预算（秒，1–86400） |
| `KUBEBERTH_DOWNLOAD_RETRIES` | `0` | 临时网络/5xx 额外重试次数（0–3） |
| `KUBEBERTH_RETRY_DELAY` | `2` | 重试间隔（秒，0–30） |
| `KUBEBERTH_SPEED_TIME` | `20` | 持续低速检测窗口（秒） |
| `KUBEBERTH_SPEED_LIMIT` | `1024` | 最低速度门槛（字节/秒） |

显式指定 CNB 或自建镜像基址时，失败后会直接退出并保留原有安装，不会静默回退 GitHub。

</details>

<details>
<summary>自建内网镜像 / 企业正向代理</summary>

将同一版本的 `kubeberth-linux-amd64`、`kubeberth-linux-arm64`、`sha256sums.txt` 放到任意内网 HTTPS 目录 `<基址>/v0.1.1/` 下，然后执行：

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?设置可信 HTTPS 发行目录}" \
KUBEBERTH_VERSION=v0.1.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

若使用企业正向代理，直接导出标准 `HTTPS_PROXY`（以及可选的 `NO_PROXY` / `CURL_CA_BUNDLE`）即可；不要使用 `-k` 关闭 TLS 校验。

</details>

<details>
<summary>完全离线安装（从联网工作站打包）</summary>

在联网机器下载对应平台的二进制与 `sha256sums.txt` 放进同一目录 `offline/`，拷贝到离线服务器后执行：

```sh
export KUBEBERTH_OFFLINE_DIR=/path/to/offline
export KUBEBERTH_VERSION=v0.1.1
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
sh /path/to/offline/install.sh
```

安装程序会在本地完成 SHA256 校验后再覆盖安装，无需外网访问。

</details>
