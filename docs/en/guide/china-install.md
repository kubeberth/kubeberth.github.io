# China Mirror & Offline Installation

Check the [CNB mirror](https://cnb.cool/kubeberth/releases/-/releases) for `v0.1.0-beta.6` before using the command below. If the files are still syncing, use the [GitHub release](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.6) and follow the offline instructions below.

```sh
curl -fsSL https://cnb.cool/kubeberth/releases/-/releases/download/v0.1.0-beta.6/install.sh | KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download KUBEBERTH_VERSION=v0.1.0-beta.6 sh
```

- Installs to `$HOME/.local/bin` by default (override with `KUBEBERTH_INSTALL_DIR`) and verifies the binary SHA256 checksum automatically.
- Run `kubeberth version` to confirm `v0.1.0-beta.6`, then continue to the [First deployment guide](/en/guide/first-deployment).
- This installs the control-plane binary only; k3s, gateways, and registries are configured separately.

---

## Advanced Options (Expand as Needed)

<details>
<summary>Verify install.sh SHA256 manually</summary>

```sh
sh <<'KUBEBERTH_INSTALL'
set -eu
work_dir=$(mktemp -d "${TMPDIR:-/tmp}/kubeberth-install.XXXXXX")
trap 'rm -rf -- "$work_dir"' 0
trap 'exit 1' HUP INT TERM
cd "$work_dir"

export KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download
export KUBEBERTH_VERSION=v0.1.0-beta.6
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
unset KUBEBERTH_OFFLINE_DIR KUBEBERTH_DOWNLOAD_DIR

curl -q -fLs --proto '=https' --proto-redir '=https' \
  --connect-timeout 10 --max-time 60 \
  "$KUBEBERTH_RELEASE_BASE/$KUBEBERTH_VERSION/install.sh" -o install.sh

printf '%s  install.sh\n' \
  256a6a1539cf0ba0bc3209dffcf8636ba5b24f26b25ac9cd8f6919179a071c3b \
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
<summary>Timeout, slow-link, and retry variables</summary>

| Variable | Default | Description |
| --- | --- | --- |
| `KUBEBERTH_CONNECT_TIMEOUT` | `10` | Connect timeout (seconds) |
| `KUBEBERTH_DOWNLOAD_TIMEOUT` | `300` | Per-request timeout (seconds) |
| `KUBEBERTH_TOTAL_TIMEOUT` | `600` | Total download budget (seconds) |
| `KUBEBERTH_DOWNLOAD_RETRIES` | `0` | Extra retries on transient/5xx errors (0–3) |
| `KUBEBERTH_RETRY_DELAY` | `2` | Delay between retries (seconds) |
| `KUBEBERTH_SPEED_TIME` | `20` | Low-speed window (seconds) |
| `KUBEBERTH_SPEED_LIMIT` | `1024` | Low-speed floor (bytes/sec) |

Explicit mirror URLs fail closed and preserve your previous binary without silently falling back to GitHub.

</details>

<details>
<summary>Custom mirror or corporate HTTPS proxy</summary>

Mirror `kubeberth-linux-amd64`, `kubeberth-linux-arm64`, and `sha256sums.txt` under `<BASE>/v0.1.0-beta.6/` and run:

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?Set trusted HTTPS release base}" \
KUBEBERTH_VERSION=v0.1.0-beta.6 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

For corporate proxies, export standard `HTTPS_PROXY` (and optional `NO_PROXY` / `CURL_CA_BUNDLE`) without disabling TLS checks.

</details>

<details>
<summary>Air-gapped offline installation</summary>

Download `install.sh`, your platform binary, and `sha256sums.txt` into a single directory on a connected workstation, copy it to the target host, and run:

```sh
export KUBEBERTH_OFFLINE_DIR=/path/to/offline
export KUBEBERTH_VERSION=v0.1.0-beta.6
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
sh /path/to/offline/install.sh
```

The installer verifies SHA256 checksums locally before replacing the binary.

</details>
