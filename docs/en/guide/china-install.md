# Installing on restricted networks and offline hosts

There are two downloads: obtaining `install.sh`, and the installer's download of the KubeBerth binary. `GH_PROXY` and `KUBEBERTH_RELEASE_BASE` configure the second step. Save the installer from the website, or transfer it from a workstation with the source checkout. No public proxy is selected automatically, and the installer does not upload host data.

For the observed server path of about 22KB/s, a 69MB binary takes roughly 53 minutes. Prefer a [complete offline bundle](#build-a-complete-offline-bundle-with-one-command) from a connected workstation, or a [trusted release mirror](#an-explicit-release-mirror), before attempting more server-side direct/API downloads.

## Server verification contract

This quick network attempt allows 60 seconds per request and a 90-second total budget, and fails after 20 seconds below 32KiB/s. It intentionally stops the observed slow path early; switch to a mirror or offline bundle on failure. Run from a directory containing `install.sh`. Success installs the explicit RC into a user directory without starting services or initializing a cluster:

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

This candidate is published. Default `latest` remains stable v1.0.2 and does not select the RC. Supported targets are Linux/macOS on amd64/arm64. Online downloads require curl; API metadata parsing additionally requires Python 3. Every path requires `sha256sum` or `shasum`. A missing or unwritable destination uses sudo; create a writable destination first to avoid elevation.

Default mode `KUBEBERTH_DOWNLOAD_MODE=auto` tries GitHub Release downloads first, then the official asset API. A working direct `latest` download does not depend on API quotas. GitHub's latest download endpoint selects a stable release; the API fallback also rejects draft and prerelease metadata. Request RCs explicitly, for example `KUBEBERTH_VERSION=v1.1.0-rc.1`.

API downloads select exact asset IDs and send `Accept: application/octet-stream`. They do not simply reuse `browser_download_url`. The [official GitHub API documentation](https://docs.github.com/en/rest/releases/assets#get-a-release-asset) allows either a streamed file or a redirect. Access to `api.github.com` therefore does not guarantee access to `release-assets.githubusercontent.com`: both download routes can encounter the same blocked destination. Rate limits, unreachable redirects and TLS failures stop installation and preserve the previous binary. Source URLs and raw curl diagnostics are suppressed because proxy URLs can contain credentials; TLS verification remains enabled.

## Timeouts, low-speed detection and explicit retries

By default the installer does not retry the same URL. `auto` mode can still fall back to the official API, but every request, fallback and retry wait shares one total budget. Limits are displayed at startup; failures preserve the previous installation instead of waiting indefinitely.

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

Only if you explicitly accept a slow transfer, increase the limits, for example 80 minutes per request within a 90-minute total budget. TLS, hash and executable-header checks remain enabled:

```sh
KUBEBERTH_DOWNLOAD_MODE=api \
KUBEBERTH_CONNECT_TIMEOUT=15 \
KUBEBERTH_DOWNLOAD_TIMEOUT=4800 KUBEBERTH_TOTAL_TIMEOUT=5400 \
KUBEBERTH_DOWNLOAD_RETRIES=1 KUBEBERTH_RETRY_DELAY=2 \
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

For the observed slow connection, prefer a mirror or offline bundle over larger limits. `Ctrl-C` stops an attempt early; unverified files never replace the old installation.

## An explicit release mirror

Use an existing trusted HTTPS static server; no new paid service or upload service is needed. Mirror the binary and original checksum manifest from the same official release using this layout:

```text
<base>/v1.1.0-rc.1/kubeberth-linux-amd64
<base>/v1.1.0-rc.1/kubeberth-linux-arm64
<base>/v1.1.0-rc.1/sha256sums.txt
```

```sh
KUBEBERTH_RELEASE_BASE="${RELEASE_BASE:?Set a trusted HTTPS release directory}" \
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

The installer adds only `/<version>/<asset>`, without a repository or `/releases/download/` prefix. To support `latest`, mirror operators must provide `<base>/latest/`, keep it stable-release-only, and update binaries and checksums together. This path does not query GitHub metadata. Prefer pinned versions for production.

## GitHub URL proxies and enterprise forward proxies

A GitHub proxy prepends a trusted URL to the original download URL: `<proxy>/https://github.com/<repository>/releases/download/<version>/<asset>`. Confirm this convention in your proxy's documentation. No specific public proxy is built in.

```sh
GH_PROXY="${TRUSTED_GH_PROXY:?Set a trusted HTTPS proxy base}" \
KUBEBERTH_VERSION=v1.1.0-rc.1 \
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" sh ./install.sh
```

For `latest`, the proxy path is `/https://github.com/<repository>/releases/latest/download/<asset>` and never requires API metadata. The proxy must preserve GitHub's stable-latest semantics. Explicit sources fail without switching to another source. `KUBEBERTH_RELEASE_BASE` takes precedence over `GH_PROXY`; both override the official network mode.

An enterprise forward proxy supplies network egress through curl's standard environment variables without rewriting download URLs. Have your organization configure `HTTPS_PROXY` securely; never paste proxy credentials into chat, examples or logs.

```sh
: "${HTTPS_PROXY:?Configure HTTPS_PROXY using your organization policy first}"
export HTTPS_PROXY
KUBEBERTH_VERSION=v1.1.0-rc.1 sh ./install.sh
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
sh scripts/package-offline.sh linux amd64 v1.1.0-rc.1 ./kubeberth-linux-amd64-offline.tar.gz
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
KUBEBERTH_VERSION=v1.1.0-rc.1 \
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
