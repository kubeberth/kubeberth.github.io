# 国内网络与离线安装

::: warning 国内渠道可用性说明
当前 **CNB 国内 `v0.1.0` 发行副本暂未核验同步**，请勿将其视作默认安装渠道。请优先使用 [GitHub Release `v0.1.0`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) 或离线目录安装，并核对发行页校验清单。
:::

受限网络下，建议优先通过 **可信 HTTPS 正向代理** 或 **联网工作站下载后离线导入**（详见下方展开项）：

- 在可访问 GitHub 的环境下载同版 `install.sh`、对应平台二进制与 `sha256sums.txt`（脚本未指定 `KUBEBERTH_INSTALL_DIR` 时默认 `/usr/local/bin`，可能需要管理员权限；下方示例均显式指定 `$HOME/.local/bin`，自动校验 SHA256）。
- 安装完成后运行 `kubeberth version`，确认输出包含 `v0.1.0` 后继续查看[首次部署指南](/guide/first-deployment)。
- 这里只安装平台控制面本体；k3s、Gateway API 网关与镜像仓库按需单独准备（目前**仅网关相关镜像**完成了双架构离线内容校验与试导入，不包含完整 Git、Zot、构建器或语言依赖镜像）。

---

## 高级选项（按需展开）

<details>
<summary>CNB 国内镜像状态（暂未核验同步）</summary>

CNB 国内 `v0.1.0` 发行副本暂未核验同步，暂不提供在线安装命令。可先查看 [CNB 发行列表](https://cnb.cool/kubeberth/releases/-/releases)；在确认同步完成前，请优先使用 [GitHub Release `v0.1.0`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) 或下方离线目录安装。

</details>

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
export KUBEBERTH_VERSION=v0.1.0
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
unset KUBEBERTH_OFFLINE_DIR KUBEBERTH_DOWNLOAD_DIR

curl -q -fLs --proto '=https' --proto-redir '=https' \
  --connect-timeout 10 --max-time 60 \
  "$KUBEBERTH_RELEASE_BASE/$KUBEBERTH_VERSION/install.sh" -o install.sh

printf '%s  install.sh\n' \
  99a83d9826835977de444674f32d6bc66bc0fdfcfeb57dc1176b1d0478f31733 \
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

将同一版本的 `kubeberth-linux-amd64`、`kubeberth-linux-arm64`、`sha256sums.txt` 放到任意内网 HTTPS 目录 `<基址>/v0.1.0/` 下，然后执行：

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?设置可信 HTTPS 发行目录}" \
KUBEBERTH_VERSION=v0.1.0 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

若使用企业正向代理，直接导出标准 `HTTPS_PROXY`（以及可选的 `NO_PROXY` / `CURL_CA_BUNDLE`）即可；不要使用 `-k` 关闭 TLS 校验。

</details>

<details>
<summary>完全离线安装（从联网工作站打包）</summary>

在联网机器下载对应平台的二进制与 `sha256sums.txt` 放进同一目录 `offline/`，拷贝到离线服务器后执行：

```sh
export KUBEBERTH_OFFLINE_DIR=/path/to/offline
export KUBEBERTH_VERSION=v0.1.0
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
sh /path/to/offline/install.sh
```

安装程序会在本地完成 SHA256 校验后再覆盖安装，无需外网访问。

</details>
