# Quickstart

## Choose your path

| Role / environment | Start here |
| --- | --- |
| Invited developer | [AI access pack and permission checks](./ai-workflow.md); no control-plane installation needed |
| Administrator with a cluster | Follow 2A, then [team and space setup](./admin-handbook.md) |
| Administrator on a fresh Linux host | Review 2B with dry-run before applying changes |
| Restricted mainland China network | [Download, registry and offline preparation](./china-install.md) |
| Reviewer / acceptance tester | [Control scope and verification checklist (release candidate)](./control-scope.md) |

**v1.1.0-rc.1 is a published release candidate; v1.0.2 remains stable.** The stable install below does not include the candidate's controls. Check the [changelog](./changelog.md) before installation.


**Administrators** can start the console, connect a development cluster and invite their team. **Already invited?** [Get your AI access pack](./ai-workflow.md) and skip the control plane setup.

## 1. Install KubeBerth

Choose one option on the control plane host. The installer selects a binary for your operating system and CPU architecture and installs it in `/usr/local/bin` by default. SQLite is built in.

::: code-group
```bash [Online]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.0.2 sh
```

```bash [China download mirror]
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.0.2 GH_PROXY="${TRUSTED_GH_PROXY:?Set a trusted HTTPS proxy base}" sh
```

```bash [Offline · Linux AMD64]
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
```
:::

The mirror uses a third-party proxy for GitHub downloads. For offline installation, download the matching Linux or macOS binary for AMD64 or ARM64 from [GitHub Releases](https://github.com/kubeberth/kubeberth/releases), verify it against `sha256sums.txt` and transfer it to the host. To build from source, `make build-linux` produces `bin/kubeberth-linux-amd64`.

The current website installer defaults to a 10-second connection timeout, a 20-second low-speed window below 1 KiB/s, 300 seconds per request and a shared 600-second budget for downloads and fallback. It does not retry a URL by default. In `auto` mode, failed direct downloads can fall back to the official asset API, whose redirects can encounter the same network restriction. No third-party source is selected automatically. Checksum failure preserves the existing binary. For the observed roughly 22 KB/s server path, prefer a [workstation offline bundle or trusted mirror](./china-install.md).

Run `kubeberth version` to check the installation. Then choose **either A or B**.

## Stable release or release candidate?

The online commands above pin **v1.0.2**, the published stable release with [known access-security limits](./field-test.md#release-boundaries). The current installer can install an older binary; this does not patch that binary. `latest` selects a stable release and does not select an RC.

**v1.1.0-rc.1 is published as a prerelease; v1.0.2 remains stable.** Select the candidate explicitly:

```bash
curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.1.0-rc.1 sh
```

Verify `kubeberth version` and checksums. Use an isolated recovery copy for evaluation. The default `latest` remains stable v1.0.2. Read [release selection](./changelog.md) and [bounded evidence](./compatibility.md#integration-evidence); installer and binary versions are separate.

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

## 2B. Fresh Linux host

::: warning Existing Gateway installations
With an existing cluster, start with 2A. Inspect Gateway API CRDs, served versions, controllers, GatewayClass and shared Gateways before bootstrapping or installing a gateway plugin. CRD changes are cluster-wide and can affect other applications. The candidate bootstrap reuses complete CRDs and stops for missing versions; this is not proof of controller compatibility and does not establish released v1.0.2 behavior. Review [compatibility](./compatibility.md#in-development) first.
:::


Use this option only to create a new cluster on a host with systemd. Set `KB_HOST` to the server IP or hostname without a scheme or port. The bootstrap command installs k3s, the experimental Gateway API CRDs and Envoy Gateway, then starts KubeBerth as a service.

```bash
sudo kubeberth init-cluster \
  --with-envoy-gateway \
  --install-systemd \
  --public-host "${KB_HOST:?Set KB_HOST first}" \
  --dry-run
```

Review the planned changes, then remove `--dry-run` to apply them. Add `--china-mirror` for mainland China networks. Keep the management port local or restricted before creating the first administrator; do not expose the setup page publicly. Use an SSH tunnel to reach a remote host locally. Complete setup and HTTPS configuration before inviting teammates. Inspect the systemd listening address generated by your actual version. Check the paths used by the service.

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## Bootstrap download sources (v1.1.0-rc.1 release candidate)

These flags require the v1.1.0-rc.1 candidate; they are not promised for stable v1.0.2. `--china-mirror` configures the k3s source and container registries. It does not proxy Gateway API / Envoy GitHub manifests or inherit the installer's `GH_PROXY`.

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

Local manifests are not a complete offline cluster. Prepare k3s materials, controller/plugin/application images, registries and CA trust separately. API reachability does not establish release-asset redirect reachability; a downloaded manifest does not establish image pulls or CNI enforcement. Follow [restricted-network and offline installation](./china-install.md) and retest on the actual host network.

## 3. Verify setup and invite your team

1. On a new instance, complete **Create First Platform Admin**. Keep the console private during setup.
2. Look for `[ OK ] Database` and `[ OK ] Kubernetes API` in the `doctor` output. Open **Clusters** and verify the cluster and environment. The console can start even if the cluster connection fails.
3. If the default `StorageClass` is missing, configure storage before requesting dynamic volumes. Check the Gateway API and controller before requesting external routes.
4. [Create a team and a space template, then send an invitation](./admin-handbook.md). Members can now [check AI permissions in their space](./ai-workflow.md).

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
- Before a password reset, identify the running database and validate an isolated backup. Published v1.0.2 uses a password argument with process-list exposure risk; the v1.1.0-rc.1 candidate adds a standard-input method. Follow [CLI password reset and version boundaries](../reference/cli.md#kubeberth-reset-password), keeping actual passwords out of commands and history.


Continue reading: [platform changelog](./changelog.md) · [compatibility and upgrades](./compatibility.md) · [browser walkthrough](../experience.md)

The v1.1.0-rc.1 candidate makes `init-cluster --install-systemd` listen on `127.0.0.1:8080` by default. Register the first administrator locally or through an SSH tunnel, then configure HTTPS. `--public-host` changes output URLs, not the bind address. Inspect actual systemd configuration on released versions.

Use HTTP compatibility only for local loopback evaluation. Access URL paths can contain authorization material. Do not print, screenshot, share, log or paste complete access URLs into chat. Use HTTPS for teams and remote access.

[Field tutorial: storage approval to an HTTP response](./field-test.md)
