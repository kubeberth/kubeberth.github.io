# China Online, Global Online & Offline Installation

These three methods are independent and should not be conflated:

- **China Online** (CNB): default on the Chinese homepage, pinned to `v0.1.1` (verify the SHA256 of the asset you download; see the [single blank-host online trial](./field-test.md#v0-1-1)).
- **Global Online** (GitHub): default on the English homepage, pinned to `v0.1.1`.
- **Offline** (3 files in one directory): **installs the control-plane binary only**; k3s, Gateway API gateways, and registries are prepared separately (**only gateway images** have dual-arch offline content verification — not Git, Zot, builders, or language dependencies).

All examples pin `v0.1.1`, explicitly install into `$HOME/.local/bin`, verify SHA256 before running, and print the version. Confirm `v0.1.1`, then continue to the [First deployment guide](/en/guide/first-deployment).

## 1. China Online (CNB)

Download `install.sh` from [CNB `v0.1.1` release](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.1), verify its SHA256, and install the platform control plane (6 assets) using `KUBEBERTH_RELEASE_BASE` without the version suffix:

```sh
curl -qfsSL --proto '=https' --proto-redir '=https' https://cnb.cool/kubeberth/releases/-/releases/download/v0.1.1/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
```

## 2. Global Online (GitHub)

Download `install.sh`, verify its SHA256, install into `$HOME/.local/bin`, and print the version:

```sh
curl -qfsSL --proto '=https' --proto-redir '=https' https://kubeberth.github.io/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
```

## 3. Offline (control plane only)

Download these **3 matching `v0.1.1` files** from [GitHub Release `v0.1.1`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.1) into one directory:

1. `install.sh`
2. `sha256sums.txt`
3. Target platform binary (for example `kubeberth-linux-amd64`, `kubeberth-linux-arm64`, `kubeberth-darwin-amd64`, or `kubeberth-darwin-arm64`)

Copy the directory to the target host and run inside it:

```sh
KUBEBERTH_OFFLINE_DIR="$PWD" KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
```

The installer verifies SHA256 checksums locally before replacing the binary.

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

Mirror `kubeberth-linux-amd64`, `kubeberth-linux-arm64`, and `sha256sums.txt` under `<BASE>/v0.1.1/` and run:

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?Set trusted HTTPS release base}" \
KUBEBERTH_VERSION=v0.1.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

For corporate proxies, export standard `HTTPS_PROXY` (and optional `NO_PROXY` / `CURL_CA_BUNDLE`) without disabling TLS checks.

</details>

<details>
<summary>Air-gapped offline installation</summary>

Download `install.sh`, your platform binary, and `sha256sums.txt` into a single directory on a connected workstation, copy it to the target host, and run:

```sh
export KUBEBERTH_OFFLINE_DIR=/path/to/offline
export KUBEBERTH_VERSION=v0.1.1
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
sh /path/to/offline/install.sh
```

The installer verifies SHA256 checksums locally before replacing the binary.

</details>
