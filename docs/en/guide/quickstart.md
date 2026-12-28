# Quickstart

New to KubeBerth? Follow [First deployment](./first-deployment.md) from setup to a working application. Already have an access pack? [Check access and deploy the example](./first-deployment.md#verify).


::: tip First launch: create the first platform administrator
With a fresh empty database and default startup settings, the first page is **Create First Platform Admin**. `admin` is an editable prefilled username, and there is **no built-in shared password**. Create the administrator to enter the console directly; use that existing account on later visits. If the connected database already contains an administrator, a sign-in page is expected; do not create another first administrator. Keep the console accessible only locally or through restricted access until initialization is complete.
:::

This guide installs the hosted online installer's pinned patch release **v0.1.1** ([GitHub Releases](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.1) · [CNB Releases](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.1); verify the SHA256 of the asset you download; see the [single blank Ubuntu 24.04 LTS AMD64 online trial](./field-test.md#v0-1-1)). The console consolidates usage/storage/routes/components under **Clusters**, **Repositories** (Image Registries / Source Repositories) and **Extensions** under **Platform Settings**, and notification channels under **Approvals** — follow [First deployment](./first-deployment.md) for current UI steps. Note: `init-cluster` does not install a gateway or bind a public endpoint by default; opt in explicitly when needed.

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
curl -qfsSL --proto '=https' --proto-redir '=https' https://cnb.cool/kubeberth/releases/-/releases/download/v0.1.1/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```

```bash [Global Online]
curl -qfsSL --proto '=https' --proto-redir '=https' https://kubeberth.github.io/install.sh -o install.sh &&
(printf '%s  install.sh\n' a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253 | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) &&
KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```

```bash [Offline]
# Directory must contain 3 matching v0.1.1 files: install.sh, sha256sums.txt, target binary (control plane only)
KUBEBERTH_OFFLINE_DIR="$PWD" KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" \
KUBEBERTH_VERSION=v0.1.1 sh ./install.sh &&
"$HOME/.local/bin/kubeberth" version
export PATH="$HOME/.local/bin:$PATH"
```
:::

For corporate HTTPS proxies, other architectures, and offline file preparation, see the [online & offline installation guide](./china-install.md). Download and verify files from [v0.1.1 Releases](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.1).

Check that the version is **v0.1.1**. Continue with either **2A** or **2B**. If your host requires a system-wide installation for systemd, install the verified executable in the path used by the service.

<span id="existing"></span>

## 2A. Existing development cluster

Check that the current context in `~/.kube/config` points to a development cluster. KubeBerth registers the host cluster as `host-cluster` with environment `dev` on first connection. For other environments, use **Clusters → Connect Cluster** in the console and select the correct environment explicitly.

```bash
"$HOME/.local/bin/kubeberth" serve \
  --addr 127.0.0.1:8080 \
  --public-url http://127.0.0.1:8080 \
  --kubeconfig ~/.kube/config \
  --db-dsn ./data/kubeberth.db
```

Keep this process running and open the [local console](http://127.0.0.1:8080). In a second terminal in the same directory, check the database and cluster used by this instance.

```bash
test -f ./data/kubeberth.db && test -s ./data/kubeberth.db &&
"$HOME/.local/bin/kubeberth" doctor --kubeconfig ~/.kube/config --db-dsn ./data/kubeberth.db
```

This address only works on your machine. Before inviting remote teammates, configure a reachable HTTPS URL as shown below.

<span id="empty-host"></span>

## 2B. Fresh Linux host

::: warning Check existing Gateways and CRDs first
Use 2A for an existing cluster. **The default command does not install a gateway** (`--with-envoy-gateway` defaults to `false` in `v0.1.1`). A host's k3s installation may already ship Gateway API `v1.7`, while bundled `v0.1.1` Envoy Gateway pairs with `v1.6.1` — **do not pick Envoy by default, and never downgrade CRDs or delete `safe-upgrades` protection policies**. CRD changes affect the entire cluster; see [compatibility checks](./compatibility.md#integration-evidence).
:::

Use this option only to create a new cluster on a host with systemd. First set `KB_HOST` to your server IP or hostname (no scheme or port):

```bash
export KB_HOST=server.example.com
```

The default command installs k3s and creates/starts `kubeberth.service` (without Envoy Gateway). Because the verified binary is still at `"$HOME/.local/bin/kubeberth"`, **run `--dry-run` from there first**:

```bash
"$HOME/.local/bin/kubeberth" init-cluster \
  --install-systemd \
  --public-host "${KB_HOST:?Set KB_HOST first}" \
  --dry-run
```

Review the dry run first (`no commands executed` confirms preview only). After verifying the target host has no data to preserve, install the verified binary to `/usr/local/bin/kubeberth` and run the **same flags** as administrator:

```bash
sudo mkdir -p /usr/local/bin &&
sudo install -m 0755 "$HOME/.local/bin/kubeberth" /usr/local/bin/kubeberth &&
sudo /usr/local/bin/kubeberth init-cluster \
  --install-systemd \
  --public-host "${KB_HOST:?Set KB_HOST first}"
```

**Service started does not mean all Pods are ready.** If k3s system components are still starting, recheck later. Inspect nodes and system Pods first, chain `sudo test -f` and `sudo test -s` to confirm the database is a non-empty regular file (avoiding directories or empty files), and then run `doctor` (`v0.1.1` `doctor` is read-only; keeping the path guard protects against creating an empty DB on older `v0.1.0` binaries):

```bash
sudo k3s kubectl get nodes &&
sudo k3s kubectl get pods -A &&
sudo test -f /var/lib/kubeberth/kubeberth.db &&
sudo test -s /var/lib/kubeberth/kubeberth.db &&
sudo /usr/local/bin/kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-driver sqlite \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

**Access the first-admin screen safely:** `kubeberth.service` listens on remote loopback `127.0.0.1:8080` by default. `--public-host` **only sets the advertised URL** and does not bind a public port (if `v0.1.0` logs print an external address, still use the local loopback tunnel below). **Do not expose port 8080 publicly.** On **your own computer**, set your real SSH target, forward local port `18080` to remote port `8080`, and browse to [http://127.0.0.1:18080](http://127.0.0.1:18080):

```bash
export KB_SSH_TARGET=user@server.example.com
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18080:127.0.0.1:8080 "$KB_SSH_TARGET"
```

## Optional gateway and bootstrap download sources

- **Optional gateway (do not pick Envoy by default):** Cluster-internal services do not need a gateway. In `v0.1.1`, `doctor` separates CRD existence from controller support and probes both `TCPRoute` `v1` and `v1alpha2`. For external exposure, explicitly check existing Gateway API CRD `bundle-version` annotations first; if empty or unknown, **do not install blindly**. On legacy `v0.1.0` binaries reporting a `TCPRoute` probe false positive, cross-check with `api-resources`:

```bash
sudo k3s kubectl get crd gateways.gateway.networking.k8s.io httproutes.gateway.networking.k8s.io \
  -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.metadata.annotations.gateway\.networking\.k8s\.io/bundle-version}{"\n"}{end}'
sudo k3s kubectl api-resources --api-group=gateway.networking.k8s.io
```

Then check the [plugin compatibility matrix](./plugins.md) (on `v1.7` clusters, select Traefik `v3.8.3` in **Clusters → Cluster Components**; pass `--with-envoy-gateway` explicitly only on clean clusters without `v1.7+` CRDs). **Never downgrade CRDs or remove protection policies.**
- **Download source limits:** `--china-mirror` only configures the k3s source and container registries — **it does not proxy GitHub manifests, does not mean air-gapped/offline support**, and does not inherit the installer's `GH_PROXY`.
  - `--github-release-proxy`: explicit trusted HTTP(S) prefix prepended to full GitHub Release URLs; no automatic third-party selection.
  - `--gateway-api-source` / `--envoy-gateway-source`: trusted manifest HTTP(S) URL or absolute target-host file path (only used when explicitly enabling an optional gateway), taking precedence over the proxy.
  - URLs reject embedded credentials, queries, and fragments; manifest download failures stop without switching sources. Local manifests exclude k3s installers and container images; see [offline installation](./china-install.md).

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
