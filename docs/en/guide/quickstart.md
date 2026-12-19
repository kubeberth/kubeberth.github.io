# Quickstart

New to KubeBerth? Follow [First deployment](./first-deployment.md) from setup to a working application. Already have an access pack? [Check access and deploy the example](./first-deployment.md#verify).


::: tip First launch: create the first platform administrator
With a fresh empty database and default startup settings, the first page is **Create First Platform Admin**. `admin` is an editable prefilled username, and there is **no built-in shared password**. Create the administrator to enter the console directly; use that existing account on later visits. If the connected database already contains an administrator, a sign-in page is expected; do not create another first administrator. Keep the console accessible only locally or through restricted access until initialization is complete.
:::

**v0.1.0-beta.1** is the first KubeBerth beta. There is no stable release yet. The installer defaults to this exact version, and the commands below pin it explicitly. Check the [GitHub release](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.1) or [CNB release](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0-beta.1) for the files you need before installing.

## Choose your path

| Role / environment | Start here |
| --- | --- |
| Invited developer | [AI access pack and permission checks](./ai-workflow.md); no control-plane installation needed |
| Administrator with a cluster | Follow 2A, then [team and space setup](./admin-handbook.md) |
| Administrator on a fresh Linux host | Review 2B with dry-run before applying changes |
| Restricted mainland China network | [Download, registry and offline preparation](./china-install.md) |
| Reviewer | [Control scope](./control-scope.md) |

Invited members can go straight to [AI onboarding](./ai-workflow.md).

<span id="install"></span>

## 1. Install KubeBerth

Choose one option on the control plane host. The installer selects a binary for your operating system and CPU architecture and installs it in `/usr/local/bin` by default. SQLite is built in. For mainland China, start with the [domestic download and offline guide](./china-install.md). The examples below use GitHub; the optional proxy must be supplied by your organization.

::: code-group
```bash [Online]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v0.1.0-beta.1 sh
```

```bash [Optional GitHub proxy]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v0.1.0-beta.1 GH_PROXY="${TRUSTED_GH_PROXY:?Set a trusted HTTPS proxy base}" sh
```

```bash [Offline · Linux AMD64]
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
```
:::

The optional proxy routes GitHub downloads through a third party you choose. For offline installation, download the Linux or macOS binary for the target architecture (AMD64 or ARM64) from the [GitHub release](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.1). Verify it against `sha256sums.txt` from the same release before transferring it to the host. To build from source, run `make build-linux` in the `v0.1.0-beta.1` source directory to generate `bin/kubeberth-linux-amd64`.

Run `kubeberth version` and check that the output includes `v0.1.0-beta.1`. For slow or restricted downloads, use the [domestic or offline guide](./china-install.md).

Then choose **2A or 2B**.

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
kubeberth doctor --kubeconfig ~/.kube/config --db-dsn ./data/kubeberth.db
```

This address only works on your machine. Before inviting remote teammates, configure a reachable HTTPS URL as shown below.

<span id="empty-host"></span>

## 2B. Fresh Linux host

::: warning Existing Gateway installations
Use 2A for an existing cluster. The bootstrap command reuses complete Gateway API CRDs and stops if required `served` versions are missing. Review existing controllers and shared Gateways before adding components. CRD changes affect the whole cluster. See [deployment constraints](./compatibility.md#in-development).
:::


Use this option only to create a new cluster on a host with systemd. Set `KB_HOST` to the server IP or hostname without a scheme or port. The bootstrap command installs k3s, the experimental Gateway API CRDs and Envoy Gateway, then starts KubeBerth as a service.

```bash
sudo kubeberth init-cluster \
  --with-envoy-gateway \
  --install-systemd \
  --public-host "${KB_HOST:?Set KB_HOST first}" \
  --dry-run
```

Review the planned changes, then remove `--dry-run` to apply them. Add `--china-mirror` for mainland China networks. Keep the management port local or restricted before creating the first administrator. Use an SSH tunnel to reach a remote host locally. Complete setup and HTTPS configuration before inviting teammates. The generated systemd service listens on `127.0.0.1:8080` by default. `--public-host` only changes the URL shown in the output. The listening address stays the same. Use the following paths to check the service configuration.

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## Bootstrap download sources

`--china-mirror` configures the k3s source and container registries. It does not proxy Gateway API or Envoy manifests on GitHub or inherit the installer's `GH_PROXY`.

- `--github-release-proxy`: an explicit trusted HTTP(S) prefix prepended to a full GitHub Release URL. No automatic third-party selection or switching.
- `--gateway-api-source` / `--envoy-gateway-source`: a trusted manifest HTTP(S) URL or absolute file path on the **target host**, taking precedence over the proxy.
- URLs reject embedded credentials, queries and fragments. Manifest downloads use a 15-second connection timeout and 180-second total timeout; failure stops without switching sources.

Copy administrator-reviewed manifests to the target host, then preview using example paths:

```bash
sudo kubeberth init-cluster --china-mirror --with-envoy-gateway \
  --gateway-api-source /opt/kubeberth/manifests/gateway-api.yaml \
  --envoy-gateway-source /opt/kubeberth/manifests/envoy-gateway.yaml \
  --dry-run
```

Local manifests do not include k3s installation materials or controller, plugin and application images. Prepare those separately for disconnected hosts; see [offline installation](./china-install.md).

## 3. Verify setup and invite your team

1. On a new instance, complete **Create First Platform Admin**. Keep the console private during setup.
2. Look for `[ OK ] Database` and `[ OK ] Kubernetes API` in the `doctor` output. Open **Clusters** and verify the cluster and environment. The console can start even if the cluster connection fails.
3. If the default `StorageClass` is missing, configure storage before requesting dynamic volumes. Check the Gateway API and controller before requesting external routes.
4. Open **Teams & Access** to [create a team and a space template, then send an invitation](./admin-handbook.md). Members can now [check AI permissions in their space](./ai-workflow.md).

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

- MySQL is also supported. For testing, replace the certificate flags with `--tls-self-signed` and configure clients to trust the certificate.
- For SQLite, run [`kubeberth backup`](../reference/cli.md) with the actual database path. The compressed archive may contain both the database and `.kubeberth.key`. Encrypt the archive and restrict access.
- For account recovery, use the standard-input method described in [CLI password reset](../reference/cli.md#kubeberth-reset-password).


[Beta release notes](./changelog.md) · [Compatibility](./compatibility.md) · [Browser walkthrough](../experience.md)


Use HTTP only for loopback evaluation. Use HTTPS for remote access and keep access-pack files and complete access URLs private.

<!-- Preserve existing section links. -->
<span id="choose-and-verify-the-version"></span>
<span id="bootstrap-download-sources-v1-1-0-stable-release"></span>
