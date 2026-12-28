# CLI reference

This reference covers CLI in KubeBerth **v0.1.0**. Check your installed version with `kubeberth version`.

Administrators start the platform with `serve` and diagnose it with `doctor`. Team members typically claim space access packs in **My Workspace** (`/#/portal`), or use `login` when space templates are configured via the server API. See the [quick start](../guide/quickstart.md) for installation.

## `kubeberth version`

Print the local binary version. Use `--help` to check the commands and flags available in your build.

```bash
kubeberth version
kubeberth --help
kubeberth serve --help
```

## `kubeberth serve`

Start the console, Kubernetes guardrail proxy, OpenAPI and MCP services. This example listens on loopback and uses a SQLite database under the current directory.

```bash
kubeberth serve --addr 127.0.0.1:8080 --public-url http://127.0.0.1:8080
```

In another terminal, check the service. Once you see `"status":"ok"` and `"mode":"control"`, open `http://127.0.0.1:8080`. Create the first administrator in the browser on a fresh installation.

```bash
curl -fsS http://127.0.0.1:8080/api/v1/health
```

| Flag | Default | Purpose |
|---|---|---|
| `--addr` | `:8080` | Listen address. Specify loopback for local use as shown above |
| `--public-url` | Empty | External address in access packs and notifications. For a team, use an HTTPS URL members can reach |
| `--kubeconfig` | Auto-detect | Read the host cluster configuration and attempt to register the cluster |
| `--db-driver` | `sqlite` | Accepts `sqlite`, `postgres` or `mysql` |
| `--db-dsn` | `./data/kubeberth.db` | SQLite path or external database connection string |
| `--encryption-key` | Managed automatically | Master key for sensitive database fields. Falls back to `KUBEBERTH_ENCRYPTION_KEY`, then a local `.kubeberth.key` file |
| `--tls-cert`, `--tls-key` | Empty | Supply both PEM paths for HTTPS |
| `--tls-self-signed` | `false` | Generate a self-signed certificate for local testing |
| `--access-pack-ca` | Empty | Path to the public CA certificate in PEM format for the platform HTTPS endpoint. New kubeconfigs embed the server certificate by default in self-signed mode. Use `system` for a reverse proxy trusted by the system |
| `--memory` | `false` | Use an ephemeral store. Platform data disappears on exit |
| `--admin-user`, `--admin-password` | `admin`, empty | Used only when an initial password is supplied. Prefer creating the administrator in the browser on first launch |

Without `--kubeconfig`, `serve`, `doctor` and `deliver` check in-cluster configuration, the single file specified by `KUBECONFIG`, then `~/.kube/config`. Verify the target cluster before starting. The `--memory` option affects only platform storage.

## `kubeberth init-cluster`

Preview the bootstrap plan on a Linux host. In `v0.1.0`, the default command installs k3s (with Traefik disabled) only; Gateway API `v1.6.1` CRDs + Envoy Gateway and `kubeberth.service` are optional and require explicit `--with-envoy-gateway` / `--install-systemd`. If an existing k3s or RKE2 config is detected, k3s installation is skipped. **Do not pass `--with-envoy-gateway` on clusters that already have Gateway API `v1.7` CRDs; never downgrade CRDs or remove protection policies.**

```bash
"$HOME/.local/bin/kubeberth" init-cluster --dry-run
```

Look for `no commands executed`. After checking the host and plan, install the binary to `/usr/local/bin/kubeberth`, then run `sudo /usr/local/bin/kubeberth init-cluster` without `--dry-run`.

| Flag | Default | Purpose |
|---|---|---|
| `--dry-run` | `false` | Preview the plan |
| `--china-mirror` | `false` | Use China installation mirrors and write containerd mirror config (does not proxy GitHub manifests or imply offline support) |
| `--with-envoy-gateway` | `false` | Optionally install Gateway API `v1.6.1` CRDs and Envoy Gateway controller (skip on clusters with `v1.7` CRDs) |
| `--install-systemd` | `false` | Explicitly write and start `kubeberth.service`. Requires the binary at `/usr/local/bin/kubeberth` |
| `--public-host` | Empty | Host IP or domain used only for the advertised URL (does not change loopback listen) |
| `--addr` | `127.0.0.1:8080` | Listen address written to the systemd service |

<span id="bootstrap-source-controls-v1-1-0"></span>

### Bootstrap source controls

| Flag | Default | Purpose |
| --- | --- | --- |
| `--github-release-proxy` | Empty | Explicit HTTP(S) prefix for complete GitHub release URLs; no automatic third-party fallback |
| `--gateway-api-source` | Empty | Trusted Gateway API manifest HTTP(S) URL or absolute target-host file, overriding the proxy |
| `--envoy-gateway-source` | Empty | Trusted Envoy manifest HTTP(S) URL or absolute target-host file, overriding the proxy |

These flags reject embedded URL credentials, queries and fragments. `--china-mirror` configures k3s/registry sources and does not proxy these GitHub manifests. Review [existing Gateway risks and download sources](../guide/quickstart.md) before initialization. A local manifest does not include container images or prove controller/CNI compatibility.

## `kubeberth login`

Ask your administrator to configure a team invite and a space template. Run the command in a private directory outside your project. Set the server base URL, invite and username in your local environment. Use HTTPS for remote access. This command joins the team, requests a development space and writes access files.

```bash
kubeberth login --server "$KB_SERVER" --invite "$KB_INVITE" --username "$KB_USERNAME"
```

After `Dev Sandbox Ready`, check access with the command below. A new space can return an empty list. Because the web console now centers on admin-created Project Spaces and space-bound invite links, if no space templates are configured via API the command prints `No Space Templates configured yet` and directs you to `/#/portal` (**My Workspace**) to download your assigned space pack.

```bash
kubectl --kubeconfig ./.kubeberth/kubeconfig.yaml get pods
```

| Flag | Default | Purpose |
|---|---|---|
| `--server`, `--invite`, `--username` | Required | Server base URL, team invite and username |
| `--ca-file` | Empty | Path to an additional public CA certificate in PEM format for login. TLS verification stays enabled. Configure trust separately for MCP and OpenAPI clients |
| `--display-name` | Empty | Optional display name |
| `--password` | Empty | Optional portal password, at least six characters if set |
| `--template` | First available template | Space template ID |
| `--space` | `<username>-dev` | Development space name |
| `--output-dir` | `./.kubeberth` | Writes `kubeconfig.yaml`, `SKILL.md`, and `mcp.json` (beta.6 also extracts bundled `skills/*/SKILL.md`, `mcp/mcp.template.json`, and `install-ai-env.sh`), replacing matching files |

::: warning Protect the access pack
Keep the files in a directory only you can read. Never upload or paste the files or give an assistant access to them. After rotating or renewing a grant, update your client with the new pack. Command arguments may appear in process listings. On shared systems, prefer **My Workspace** (`/#/portal`).
:::

## `kubeberth sync` (beta.6)

**New in beta.6** (not present in released `v0.1.0-beta.5` binaries). Sync your team's latest bound Skills and credential-free MCP templates locally without rotating your kubeconfig token. See [Team AI Kit](../guide/ai-kit.md).

```bash
source ~/.kubeberth/spaces/<namespace>/kubeberth.env
kubeberth sync
```

| Flag | Default | Purpose |
|---|---|---|
| `--server` | Derived from `KB_API` | KubeBerth server root URL (e.g. `https://kb.example.com`, **without** `/openapi/v1`; omit when `kubeberth.env` is sourced) |
| `--token` | Reads `KB_TOKEN` | Space grant Bearer token (read-only rule sync; does not rotate credentials) |
| `--dir` | `~/.kubeberth/ai-kit` | Target directory for `skills/*/SKILL.md`, `mcp/mcp.template.json`, `mcp/clients.md`, and `install-ai-env.sh` |
| `--ca-file` | Empty | Public CA certificate PEM path for private HTTPS verification |

## `kubeberth doctor`

Use the same database and cluster settings as `serve`. This example matches a k3s and systemd installation (**`v0.1.0` `doctor` opens and migrates the database**, so verify the target file exists first and do not accidentally create an empty database):

```bash
sudo test -f /var/lib/kubeberth/kubeberth.db &&
sudo test -s /var/lib/kubeberth/kubeberth.db &&
sudo /usr/local/bin/kubeberth doctor --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-driver sqlite --db-dsn /var/lib/kubeberth/kubeberth.db
```

Check the output for `[FAIL]` and `[WARN]`. Diagnostics cover the database, Kubernetes API, default storage class, metrics-server, Gateway API resources and controller detection. Some failures still return exit code zero. Remove any connection strings and internal addresses before sharing diagnostics.

## `kubeberth deliver`

Load a [Helm chart or offline bundle](../guide/releases.md) using the target cluster configuration. This temporary service requires no login. Keep it bound to loopback and press `Ctrl+C` when finished.

```bash
kubeberth deliver --addr 127.0.0.1:8090 \
  --bundle ./crm-1.0.0-offline.tar.gz --kubeconfig "$TARGET_KUBECONFIG"
```

Run the command below in another terminal. A response containing `"mode":"delivery"` means the service is running. After loading the file, import any required images, deploy the chart and verify the workloads separately.

```bash
curl -fsS http://127.0.0.1:8090/api/v1/health
```

| Flag | Default | Purpose |
|---|---|---|
| `--addr` | `127.0.0.1:8090` | Temporary service listen address |
| `--bundle` | Empty | Path to a KubeBerth offline bundle (`.tar.gz`) or Helm chart (`.tgz`) |
| `--kubeconfig` | Auto-detect | Target cluster configuration file |

## `kubeberth backup`

Create a consistent SQLite metadata snapshot using `VACUUM INTO`. Check the running instance's database path and choose a fresh output filename.

```bash
kubeberth backup --db-dsn /var/lib/kubeberth/kubeberth.db
```

By default the command reads `./data/kubeberth.db` and writes `kubeberth-backup-<timestamp>.tar.gz`. Set `-o` or `--out` to choose a different path. On success, the command prints `Backup created` and a list of archive contents.

::: warning Protect backup archives
The archive contains `kubeberth.db`, `manifest.json` and any `.kubeberth.key` found alongside the database. Back up external master keys separately. Platform metadata backups exclude application databases and PVC data.
:::

## `kubeberth reset-password`

This command updates an account directly in the database and enables login. Check the database path, target username and backup first. The new password must contain at least six characters. Command-line arguments may appear in process listings. Keep actual passwords out of commands, history and script files.

`--password-stdin` reads plain text until EOF and accepts a trailing LF or CRLF. Supply the text directly without JSON encoding. Combining it with `--password` or supplying blank input is rejected. A successful reset revokes that target user's existing console sessions, leaving other users unaffected.

Use a trusted prompt program or credential manager to supply input through a process pipe. This example passes the value in memory without a shell. Set `ISOLATED_DB` to an isolated restored database and `ADMIN_USERNAME` to the target account first. The password is not saved in arguments, files or output.

```python
import getpass
import os
import subprocess

password = getpass.getpass("New password: ")
subprocess.run([
    "kubeberth", "reset-password",
    "--db-driver", "sqlite",
    "--db-dsn", os.environ["ISOLATED_DB"],
    "--username", os.environ["ADMIN_USERNAME"],
    "--password-stdin",
], input=(password + "\n").encode(), check=True)
```

Before recovering an account, test the CLI against an isolated copy of the restored database. Keep the binary version, database and encryption material matched.

[Access files and skill text](../guide/ai-workflow.md#skill-safety)

<!-- Preserve existing section links. -->
<span id="bootstrap-source-controls-v1-1-0-stable-release"></span>
