# CLI reference

Administrators start the platform with `serve` and diagnose it with `doctor`. Team members use `login` to request a development space. See the [quick start](../guide/quickstart.md) for installation.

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
| `--memory` | `false` | Use an ephemeral store. Platform data disappears on exit |
| `--admin-user`, `--admin-password` | `admin`, empty | Used only when an initial password is supplied. Prefer creating the administrator in the browser on first launch |

Without `--kubeconfig`, `serve`, `doctor` and `deliver` check in-cluster configuration, the single file specified by `KUBECONFIG`, then `~/.kube/config`. Verify the target cluster before starting. The `--memory` option affects only platform storage.

## `kubeberth init-cluster`

Preview the bootstrap plan on a Linux host. By default it installs k3s with Traefik disabled, Gateway API v1.2.1 experimental CRDs and Envoy Gateway. If the command finds an existing k3s or RKE2 configuration, it skips k3s installation but still plans gateway changes.

```bash
kubeberth init-cluster --dry-run
```

Look for `no commands executed`. After checking the host and plan, run with administrator privileges and omit `--dry-run` to apply the changes.

| Flag | Default | Purpose |
|---|---|---|
| `--dry-run` | `false` | Preview the plan |
| `--china-mirror` | `false` | Use China installation mirrors and write containerd mirror configuration |
| `--with-envoy-gateway` | `true` | Install Envoy Gateway and register the `eg` `GatewayClass` |
| `--install-systemd` | `false` | Write and start `kubeberth.service`. Requires the binary at `/usr/local/bin/kubeberth` |
| `--public-host` | Empty | Host IP or domain for the service URL |
| `--addr` | `:8080` | Listen address written to the systemd service |

### Bootstrap source controls (v1.1.0-rc.1, release candidate)

| Flag | Default | Purpose |
| --- | --- | --- |
| `--github-release-proxy` | Empty | Explicit HTTP(S) prefix for complete GitHub release URLs; no automatic third-party fallback |
| `--gateway-api-source` | Empty | Trusted Gateway API manifest HTTP(S) URL or absolute target-host file, overriding the proxy |
| `--envoy-gateway-source` | Empty | Trusted Envoy manifest HTTP(S) URL or absolute target-host file, overriding the proxy |

These flags reject embedded URL credentials, queries and fragments. `--china-mirror` configures k3s/registry sources and does not proxy these GitHub manifests. The candidate defaults `--addr` to `127.0.0.1:8080`; the older `:8080` value above describes v1.0.2. Review [existing Gateway risks and download sources](../guide/quickstart.md) before initialization. A local manifest does not include container images or prove controller/CNI compatibility.

## `kubeberth login`

Ask your administrator to configure a team invite and a space template. Set the server base URL, invite and username in your local environment. This command joins the team, requests a development space and writes access files.

```bash
kubeberth login --server "$KB_SERVER" --invite "$KB_INVITE" --username "$KB_USERNAME"
```

After `Dev Sandbox Ready`, check access with the command below. A new space can return an empty list. If you see `No Space Templates configured yet`, ask your administrator to configure a template.

```bash
kubectl --kubeconfig ./.kubeberth/kubeconfig.yaml get pods
```

| Flag | Default | Purpose |
|---|---|---|
| `--server`, `--invite`, `--username` | Required | Server base URL, team invite and username |
| `--display-name` | Empty | Optional display name |
| `--password` | Empty | Optional portal password, at least six characters if set |
| `--template` | First available template | Space template ID |
| `--space` | `<username>-dev` | Development space name |
| `--output-dir` | `./.kubeberth` | Writes `kubeconfig.yaml`, `SKILL.md` and `mcp.json`, replacing existing files of the same names |

::: warning Protect the access pack
Add `.kubeberth/` to `.gitignore` and keep its contents private. Command arguments may appear in process listings. Consider the self-service portal on shared systems.
:::

## `kubeberth doctor`

Use the same database and cluster settings as `serve`. This example matches a k3s and systemd installation.

```bash
kubeberth doctor --kubeconfig /etc/rancher/k3s/k3s.yaml \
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

This command updates an account directly in the database and enables login. Check the database path, target username and backup first. Published v1.0.2 only supports `--password`, requiring at least six characters. Arguments can appear in process listings: keep actual passwords out of commands, history and script files.

**v1.1.0-rc.1 release candidate:** `--password-stdin` reads plain text to EOF, accepts a trailing LF/CRLF, and does not use JSON. Combining it with `--password` or supplying blank input is rejected. A successful reset revokes that target user's existing console sessions, leaving other users unaffected.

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

For recovery of an older release, validate database compatibility on an isolated backup first. Use the development CLI only for the verified operation; do not replace the release service or start a development service to upgrade the original database. Temporary development builds remained separate from the official v1.0.2 service in the [field test](../guide/field-test.md).

[Access files and candidate skill text](../guide/ai-workflow.md#skill-safety)
