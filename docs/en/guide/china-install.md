# Installing on restricted networks and offline hosts

Before running the commands below, check the [CNB distribution repository](https://cnb.cool/kubeberth/releases) for the **v1.2.0** installer, binary for your platform and checksum manifest. The commands download all three files from CNB without contacting GitHub or its API.

Linux/macOS and AMD64/ARM64 are supported. You need `curl` and either `sha256sum` or `shasum`. Copy the entire block below. It downloads, verifies and installs in a separate shell using a fresh temporary directory, then removes only that temporary directory. It preserves files in your current directory and your terminal settings.

```sh
sh <<'KUBEBERTH_INSTALL' || printf '%s\n' 'Installation failed. See the error above.' >&2
set -eu
work_dir=$(mktemp -d "${TMPDIR:-/tmp}/kubeberth-install.XXXXXX")
trap 'rm -rf -- "$work_dir"' 0
trap 'exit 1' HUP INT TERM
cd "$work_dir"

# 1. Download the pinned installer from CNB.
export KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download
export KUBEBERTH_VERSION=v1.2.0
export KUBEBERTH_INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-$HOME/.local/bin}"
unset KUBEBERTH_OFFLINE_DIR KUBEBERTH_DOWNLOAD_DIR
curl -q -fLs --proto '=https' --proto-redir '=https' \
  --connect-timeout 10 --max-time 60 \
  "$KUBEBERTH_RELEASE_BASE/$KUBEBERTH_VERSION/install.sh" -o install.sh

# 2. Verify the installer before executing it.
printf '%s  install.sh\n' \
  9dec865b5b40f3fceae30201a2498aed70783d92832af8096611b02b11800528 \
  > install.sh.sha256
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum -c install.sh.sha256
else
  shasum -a 256 -c install.sh.sha256
fi

# 3. Install without sudo and confirm the version.
mkdir -p "$KUBEBERTH_INSTALL_DIR"
[ -w "$KUBEBERTH_INSTALL_DIR" ] || { echo 'Install directory is not writable.' >&2; exit 1; }
sh ./install.sh
"$KUBEBERTH_INSTALL_DIR/kubeberth" version
KUBEBERTH_INSTALL
```

The output `kubeberth v1.2.0` confirms completion. The default installation directory is `$HOME/.local/bin`; optionally set `KUBEBERTH_INSTALL_DIR` to another writable directory first. Add the installation directory to `PATH` to run `kubeberth` directly. The installer also verifies the binary's SHA256 and executable header; download or verification failures preserve the previous installation.

This installs only the platform binary, without initializing a cluster or starting services. k3s, gateways, container images and plugin dependencies need separate preparation; the domestic release base does not configure those downloads.

## If a download fails

The domestic path needs access to `cnb.cool` and `asset.cnb.cool`. Check DNS, HTTPS egress and your system clock. Retry the complete block, keeping its CNB release base and pinned version. An explicit domestic source fails without silently switching to GitHub. Download or verification failures preserve the previous installation.

For a persistently slow connection, adjust the timeouts below or [build a complete offline bundle](#build-a-complete-offline-bundle-with-one-command) on a connected workstation and transfer it to the target. Keep TLS and SHA256 verification enabled. Enterprise forward proxies and custom mirrors are covered below.

Only when no release base, `GH_PROXY` or offline directory is set does the installer default to GitHub Release downloads and then the official asset API. API downloads can redirect to the same asset host, so they do not guarantee a better path through a restricted network. Choosing that route additionally requires Python 3 for API metadata; the CNB installation above does not require Python 3.

## Timeouts, low-speed detection and explicit retries

By default the installer does not retry the same URL. Every request and retry wait shares one total budget. An explicit CNB or custom release base never falls back to GitHub. Limits are displayed at startup; failures preserve the previous installation instead of waiting indefinitely.

| Environment variable | Default | Range and meaning |
| --- | --- | --- |
| `KUBEBERTH_CONNECT_TIMEOUT` | `10` | 1–300 seconds to connect |
| `KUBEBERTH_DOWNLOAD_TIMEOUT` | `300` | 1–86400 seconds per request |
| `KUBEBERTH_TOTAL_TIMEOUT` | `600` | 1–86400 seconds for all network requests and retry waits |
| `KUBEBERTH_DOWNLOAD_RETRIES` | `0` | 0–3 additional attempts per URL |
| `KUBEBERTH_RETRY_DELAY` | `2` | 0–30 seconds between retries |
| `KUBEBERTH_SPEED_TIME` | `20` | 1–300 seconds for sustained low-speed detection |
| `KUBEBERTH_SPEED_LIMIT` | `1024` | 1–1048576 bytes/second low-speed threshold |

Use decimal integers without leading zeros. Each request's effective timeout is capped by the remaining total budget. The budget covers downloads, not offline verification, unpacking or administrator installation. Retries apply only to transient connection/transfer failures and HTTP 408, 429, 500, 502, 503 and 504. TLS/certificate failures are not retried. Every retry restarts the file; range/resume is not used. Rerunning the command also starts over; avoid unbounded scheduler retries.

For a slow transfer, set `KUBEBERTH_DOWNLOAD_TIMEOUT=4800` and `KUBEBERTH_TOTAL_TIMEOUT=5400` inside the block before running the installer. Retain TLS and hash verification. `Ctrl-C` cancels the attempt and cleans up its temporary files.

## An explicit release mirror

The examples below assume a separately saved and verified `install.sh`; the recommended block removes its temporary copy on exit. Use an existing trusted HTTPS static server; no new paid service or upload service is needed. Mirror the binary and original checksum manifest from the same official release using this layout:

```text
<base>/v1.2.0/kubeberth-linux-amd64
<base>/v1.2.0/kubeberth-linux-arm64
<base>/v1.2.0/sha256sums.txt
```

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?Set a trusted HTTPS release directory}" \
KUBEBERTH_VERSION=v1.2.0 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

The installer appends only `/<version>/<asset>` to the base; include any path prefix required by your mirror service in the base itself. Failure of an explicit mirror stops installation without falling back to GitHub. To support `latest`, mirror operators must provide `<base>/latest/`, keep it stable-release-only, and update binaries and checksums together. This path does not query GitHub metadata. Prefer pinned versions for production.

## GitHub URL proxies and enterprise forward proxies

A GitHub proxy prepends a trusted URL to the original download URL: `<proxy>/https://github.com/<repository>/releases/download/<version>/<asset>`. Confirm this convention in your proxy's documentation. No specific public proxy is built in.

```sh
GH_PROXY="${TRUSTED_GH_PROXY:?Set a trusted HTTPS proxy base}" \
KUBEBERTH_VERSION=v1.2.0 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

For `latest`, the proxy path is `/https://github.com/<repository>/releases/latest/download/<asset>` and never requires API metadata. The proxy must preserve GitHub's stable-latest semantics. Explicit sources fail without switching to another source. `KUBEBERTH_RELEASE_BASE` takes precedence over `GH_PROXY`; both override the official network mode.

An enterprise forward proxy supplies network egress through curl's standard environment variables without rewriting download URLs. Have your organization configure `HTTPS_PROXY` securely; never paste proxy credentials into chat, examples or logs.

```sh
: "${HTTPS_PROXY:?Configure HTTPS_PROXY using your organization policy first}"
export HTTPS_PROXY
KUBEBERTH_VERSION=v1.2.0 sh ./install.sh
```

curl also honors `NO_PROXY`. For enterprise TLS interception, point `CURL_CA_BUNDLE` at an administrator-provided CA file; do not use `-k`. The installer uses `curl -q` to avoid user `.curlrc` debug settings. Avoid `sh -x` with sensitive environment variables. sudo can clear proxy settings; download into a writable directory before performing an administrator installation.

## Build a complete offline bundle with one command

On the connected workstation, obtain a source checkout if needed (do not run these steps on the restricted target):

```sh
git clone --depth 1 https://github.com/kubeberth/kubeberth.git kubeberth-download
cd kubeberth-download
```

Then download and verify a complete bundle with one command:

```sh
sh scripts/package-offline.sh linux amd64 v1.2.0 ./kubeberth-linux-amd64-offline.tar.gz
```

Use `arm64` instead of `amd64` for ARM hosts; `darwin` is also supported. The workstation may use a different architecture: packaging never executes the downloaded binary. Set the same explicit mirror/proxy variables or `KUBEBERTH_DOWNLOAD_MODE=api` before this command if needed. Existing archives are never overwritten.

`latest` is supported. A successful direct/proxy download records the selector `latest`; API fallback records the resolved fixed version. The checksum fixes the actual bytes in either bundle. Specify a version directly when a named version is required for auditing.

Transfer the archive using your existing secure file transfer method. On the offline target:

```sh
tar -xzf kubeberth-linux-amd64-offline.tar.gz
mkdir -p "$HOME/.local/bin"
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./kubeberth-offline/install-offline.sh
"$HOME/.local/bin/kubeberth" version
```

The archive includes the verified binary, original `sha256sums.txt`, release selector record and both installer entry points. The offline wrapper forces local-file installation and never invokes curl or contacts GitHub. You may also use a local directory explicitly:

```sh
KUBEBERTH_OFFLINE_DIR=./kubeberth-offline \
KUBEBERTH_VERSION=v1.2.0 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

Exactly one valid checksum entry must match the target asset name. Missing/duplicate entries, hash mismatches, HTML error pages and invalid executable headers are rejected. Only after verification does installation stage on the destination filesystem and atomically replace the old binary. A checksum proves consistency with the manifest, not authenticity independently of its source; trust the mirror and transfer channel. This bundle includes KubeBerth installation files only, not k3s or container images.

## What each mirror setting controls

| Setting | Purpose | Configuration |
| --- | --- | --- |
| Installer release base / GitHub URL proxy | KubeBerth binary and release checksums | Environment variables above |
| Enterprise forward proxy | Network egress for curl | `HTTPS_PROXY`, `NO_PROXY`, enterprise CA |
| k3s download source | k3s installer and release materials | `init-cluster --china-mirror` on a new host |
| Container registry mirror | Image pulls by kubelet/containerd | `/etc/rancher/k3s/registries.yaml` |
| Plugin image rewriting | Image references declared in plugin manifests | Plugin `useChinaMirror` setting and package image declarations |

Review `init-cluster --china-mirror --dry-run` before removing `--dry-run`. It displays the currently configured k3s sources and container registry endpoints and writes containerd configuration when applied. It does not fix installer downloads. Review plugin sources and image declarations; disable `useChinaMirror` to retain upstream references. These settings are independent. Offline clusters also need separate k3s, gateway, plugin and workload image preparation. See [Quick Start](./quickstart) and [Plugins](./plugins).
