# China Mirror & Offline Installation

::: warning Mirror availability notice
**CNB `v0.1.0` mirror sync is not yet verified.** Do not treat CNB as the default source. Prefer [GitHub Release `v0.1.0`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) or offline directory installation and verify the release checksums.
:::

On restricted networks, use a **trusted corporate HTTPS proxy** or **offline directory installation** (expanded below):

- Download `install.sh`, the target platform binary, and `sha256sums.txt` from GitHub Releases (`install.sh` defaults to `/usr/local/bin` when `KUBEBERTH_INSTALL_DIR` is unset, which may require elevated privileges; the examples below explicitly set `$HOME/.local/bin` and verify SHA256 automatically).
- Run `kubeberth version` to confirm `v0.1.0`, then continue to the [First deployment guide](/en/guide/first-deployment).
- This installs the control-plane binary only; k3s, Gateway API gateways, and registries are configured separately (**only gateway images** have dual-arch offline content verification — not Git, Zot, builders, or language dependencies).

---

## Advanced Options (Expand as Needed)

<details>
<summary>CNB mirror status (sync not yet verified)</summary>

CNB mirror sync for `v0.1.0` is not yet verified, so no online CNB install command is provided. Check the [CNB releases list](https://cnb.cool/kubeberth/releases/-/releases); until sync is verified, prefer [GitHub Release `v0.1.0`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) or offline directory installation below.

</details>

<details>
<summary>Verify install.sh SHA256 manually</summary>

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

Mirror `kubeberth-linux-amd64`, `kubeberth-linux-arm64`, and `sha256sums.txt` under `<BASE>/v0.1.0/` and run:

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?Set trusted HTTPS release base}" \
KUBEBERTH_VERSION=v0.1.0 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

For corporate proxies, export standard `HTTPS_PROXY` (and optional `NO_PROXY` / `CURL_CA_BUNDLE`) without disabling TLS checks.

</details>

<details>
<summary>Air-gapped offline installation</summary>

Download `install.sh`, your platform binary, and `sha256sums.txt` into a single directory on a connected workstation, copy it to the target host, and run:

```sh
export KUBEBERTH_OFFLINE_DIR=/path/to/offline
export KUBEBERTH_VERSION=v0.1.0
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
sh /path/to/offline/install.sh
```

The installer verifies SHA256 checksums locally before replacing the binary.

</details>
