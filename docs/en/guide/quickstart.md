# Quickstart

New to KubeBerth? Follow [First deployment](./first-deployment.md) from setup to a working application. Already have an access pack? [Check access and deploy the example](./first-deployment.md#verify).


::: tip First launch: create the first platform administrator
With a fresh empty database and default startup settings, the first page is **Create First Platform Admin**. `admin` is an editable prefilled username, and there is **no built-in shared password**. Create the administrator to enter the console directly; use that existing account on later visits. If the connected database already contains an administrator, a sign-in page is expected; do not create another first administrator. Keep the console accessible only locally or through restricted access until initialization is complete.
:::

This guide installs the hosted online installer's default stable release **v0.1.0** (keep the full tag in the commands below and verify the 6 platform-only release assets on [GitHub Releases](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) or [CNB Releases](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0); all 6 CNB assets passed byte-for-byte parity checks against GitHub and macOS ARM64 domestic install is verified). The console consolidates usage/storage/routes/components under **Clusters**, **Repositories** (Image Registries / Source Repositories) and **Extensions** under **Platform Settings**, and notification channels under **Approvals** — follow [First deployment](./first-deployment.md) for current UI steps. Note: `init-cluster` does not install a gateway or bind a public endpoint by default; opt in explicitly when needed.

## Choose your path

| Role / environment | Start here |
| --- | --- |
| Team member (view projects/logs or use on-demand local AI) | Sign in to **My Workspace** (`#/portal`) to inspect projects and logs; once granted, see [local AI onboarding](./ai-workflow.md) — no control-plane install needed |
| Administrator with a cluster | Follow 2A, then [team and space setup](./admin-handbook.md) |
| Administrator on a fresh Linux host | Review 2B with dry-run before applying changes |
| Restricted mainland China network | [Download, registry and offline preparation](./china-install.md) |
| Team Lead / Reviewer | [Control scope](./control-scope.md) |

<span id="install"></span>

## 1. Install KubeBerth

Choose one of the three independent installation methods below. Online options verify the installer before installing into `$HOME/.local/bin` (SQLite built in). Offline installs the control-plane binary only.

::: code-group
```bash [China Online]
curl -qfsSL --proto '=https' --proto-redir '=https' https://cnb.cool/kubeberth/releases/-/releases/download/v0.1.0/install.sh -o install.sh &&
(printf '%s  install.sh\n' 99a83d9826835977de444674f32d6bc66bc0fdfcfeb57dc1176b1d0478f31733 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.0 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```

```bash [Global Online]
curl -qfsSL --proto '=https' --proto-redir '=https' https://kubeberth.github.io/install.sh -o install.sh &&
(printf '%s  install.sh\n' 99a83d9826835977de444674f32d6bc66bc0fdfcfeb57dc1176b1d0478f31733 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.0 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```

```bash [Offline]
# Directory must contain 3 matching v0.1.0 files: install.sh, sha256sums.txt, target binary (control plane only)
KUBEBERTH_OFFLINE_DIR="$PWD" KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" \
KUBEBERTH_VERSION=v0.1.0 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```
:::

For corporate HTTPS proxies, other architectures, and offline file preparation, see the [online & offline installation guide](./china-install.md). Download and verify files from [v0.1.0 Releases](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0).

Check that the version is **v0.1.0**. Continue with either **2A** or **2B**. If your host requires a system-wide installation for systemd, install the verified executable in the path used by the service.

<span id="existing"></span>

## 2A. Existing development cluster

Check that the current context in `~/.kube/config` points to a development cluster. KubeBerth registers the host cluster as `host-cluster` with environment `dev` on first connection. For other environments, use **Clusters → Connect Cluster** in the console and select the correct environment explicitly.

```bash
kubeberth serve \
  --addr 127.0.0.1:8080 \
  --public-url http://127.0.0.1:8080 \
  --kubeconfig ~/.kube/config \
  --db-dsn ./data/kubeberth.db
```

Keep this process running and open the [local console](http://127.0.0.1:8080). In a second terminal in the same directory, check the database and cluster used by this instance.

```bash
"$HOME/.local/bin/kubeberth" doctor --kubeconfig ~/.kube/config --db-dsn ./data/kubeberth.db
```

This address only works on your machine. Before inviting remote teammates, configure a reachable HTTPS URL as shown below.

<span id="empty-host"></span>

## 2B. Fresh Linux host

::: warning Existing Gateway installations
Use 2A for an existing cluster. The bootstrap command reuses complete Gateway API CRDs and stops if required `served` versions are missing. Review existing controllers and shared Gateways before adding components. CRD changes affect the whole cluster. See [deployment constraints](./compatibility.md#in-development).
:::


Use this option only to create a new cluster on a host with systemd. Set `KB_HOST` to the server IP or hostname without a scheme or port. The bootstrap command installs k3s, the experimental Gateway API CRDs and Envoy Gateway, then starts KubeBerth as a service.

```bash
"$HOME/.local/bin/kubeberth" init-cluster \
  --with-envoy-gateway \
  --install-systemd \
  --public-host "${KB_HOST:?Set KB_HOST first}" \
  --dry-run
```

Review the dry run first. The generated systemd service starts `/usr/local/bin/kubeberth`. On a fresh Linux host, copy the verified binary there and run the reviewed command as administrator. If the destination already has an installation, check its data and backup first. Use the same source options for the actual run as for the preview.

```bash
sudo mkdir -p /usr/local/bin &&
sudo install -m 0755 "$HOME/.local/bin/kubeberth" /usr/local/bin/kubeberth &&
sudo /usr/local/bin/kubeberth init-cluster \
  --with-envoy-gateway \
  --install-systemd \
  --public-host "${KB_HOST:?Set KB_HOST first}"
```

The management service listens on `127.0.0.1:8080` by default. The `--public-host` flag changes the advertised URL. Use an SSH tunnel to create the first administrator on a remote host. Configure HTTPS before inviting other members. Verify the service using the same database and cluster paths.

```bash
sudo /usr/local/bin/kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## Bootstrap download sources

::: tip If K3s has just started
If the Gateway API check fails, inspect the status of the K3s jobs with `sudo k3s kubectl get jobs -n kube-system`. When the bundled Gateway API job completes, verify the CRDs with `sudo k3s kubectl get crd gateways.gateway.networking.k8s.io httproutes.gateway.networking.k8s.io`. Review the bootstrap plan again before retrying. Keep existing CRDs in place.
:::

`--china-mirror` configures the k3s source and container registries. It does not proxy Gateway API or Envoy manifests on GitHub or inherit the installer's `GH_PROXY`.

- `--github-release-proxy`: an explicit trusted HTTP(S) prefix prepended to a full GitHub Release URL. No automatic third-party selection or switching.
- `--gateway-api-source` / `--envoy-gateway-source`: a trusted manifest HTTP(S) URL or absolute file path on the **target host**, taking precedence over the proxy.
- URLs reject embedded credentials, queries and fragments. Manifest downloads use a 15-second connection timeout and 180-second total timeout; failure stops without switching sources.

Copy administrator-reviewed manifests to the target host, then preview using example paths:

```bash
"$HOME/.local/bin/kubeberth" init-cluster --china-mirror --with-envoy-gateway \
  --gateway-api-source /opt/kubeberth/manifests/gateway-api.yaml \
  --envoy-gateway-source /opt/kubeberth/manifests/envoy-gateway.yaml \
  --dry-run
```

Local manifests do not include k3s installation materials or controller, plugin and application images. Prepare those separately for disconnected hosts; see [offline installation](./china-install.md).

## 3. Verify setup and invite your team

1. On a new instance, complete **Create First Platform Admin**. Keep the console private during setup.
2. Look for `[ OK ] Database` and `[ OK ] Kubernetes API` in the `doctor` output. Open **Clusters** to check the cluster, environment, **Usage & Quotas**, and **Cluster Components** (Available Components and Default Gateway are managed independently; skip reinstalling a gateway if one is already detected).
3. If the default `StorageClass` is missing, configure storage before requesting dynamic volumes. Maintain container registries and team source repository catalogs under **Platform Settings → Repositories**, optional extensions under **Platform Settings → Extensions**, and approval bots under **Approvals → Notification Channels** (`#/approvals?tab=notifiers`).
4. Open **Spaces** to create a development space, then open **Teams & Access** to [configure team budgets, Team Skills/MCP, and invite links or on-demand AI grants](./admin-handbook.md). Members can sign in to **My Workspace** first to inspect projects and logs, and [verify local AI permissions](./ai-workflow.md) once granted.

::: tip Troubleshooting routes
When testing with a domain such as `nip.io` in mainland China, check domain requirements, cloud port restrictions and Gateway listener settings. Use a private network or `kubectl port-forward` to test the application separately.
:::

## Team deployment and maintenance

Access packs use `--public-url`, so choose an address your team can reach. The following example uses TLS and PostgreSQL. Replace the hostname and certificate paths and set `KB_DB_DSN` first. Changing the database driver does not migrate data from SQLite.

```bash
kubeberth serve \
  --addr :8443 \
  --public-url https://kb.example.com:8443 \
  --tls-cert /etc/ssl/kubeberth.crt \
  --tls-key /etc/ssl/kubeberth.key \
  --db-driver postgres \
  --db-dsn "${KB_DB_DSN:?Set KB_DB_DSN first}"
```

- MySQL is also supported. For testing, you can replace the certificate flags with `--tls-self-signed`. Make sure clients trust the certificate and that it covers the hostname in `--public-url`.
- For a private CA, use `serve --access-pack-ca` to include the public CA certificate in new kubectl configurations and `login --ca-file` for CLI login. [Configure trust separately](./compatibility.md#in-development) for MCP and OpenAPI clients.
- For SQLite, run [`kubeberth backup`](../reference/cli.md) with the actual database path. The compressed archive may contain both the database and `.kubeberth.key`. Encrypt the archive and restrict access.
- For account recovery, use the standard-input method described in [CLI password reset](../reference/cli.md#kubeberth-reset-password).


[Release notes](./changelog.md) · [Compatibility](./compatibility.md) · [Browser walkthrough](../experience.md)


Use HTTP only for loopback evaluation. Use HTTPS for remote access and keep access-pack files and complete access URLs private.

<!-- Preserve existing section links. -->
<span id="choose-and-verify-the-version"></span>
<span id="bootstrap-download-sources-v1-1-0-stable-release"></span>
