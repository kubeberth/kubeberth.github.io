# CLI Reference

KubeBerth distributes all server, bootstrap, onboarding, diagnostics, and offline delivery workflows inside a single static binary (`kubeberth`).

---

## `kubeberth serve`

Start the KubeBerth Control Console, Kubernetes Guardrail Proxy, OpenAPI v1, and MCP server.

```bash
kubeberth serve [flags]
```

| Flag | Default | Description |
|---|---|---|
| `--addr` | `:8080` | HTTP / HTTPS listen address |
| `--public-url` | `""` | Public base URL embedded in generated `kubeconfig.yaml`, `SKILL.md`, and IM cards |
| `--kubeconfig` | Auto-detect | Host Kubernetes kubeconfig path (checks in-cluster, `KUBECONFIG`, then `~/.kube/config`) |
| `--db-driver` | `sqlite` | Metadata database driver: `sqlite` (embedded pure-Go), `postgres`, or `mysql` |
| `--db-dsn` | `./data/kubeberth.db` | SQLite file path or PostgreSQL / MySQL connection DSN |
| `--encryption-key` | Auto-managed | AES-256-GCM encryption key at rest (defaults to `KUBEBERTH_ENCRYPTION_KEY` or `.kubeberth.key`) |
| `--tls-cert` | `""` | Path to TLS certificate PEM file for native HTTPS |
| `--tls-key` | `""` | Path to TLS private key PEM file for native HTTPS |
| `--tls-self-signed` | `false` | Auto-generate a self-signed ECDSA certificate and enable HTTPS immediately |
| `--admin-user` | `admin` | Initial admin username (used only when `--admin-password` is provided) |
| `--admin-password` | `""` | Optional initial admin password (leave empty to complete first-boot setup in Web UI) |
| `--memory` | `false` | Ephemeral in-memory store for local testing |

---

## `kubeberth init-cluster`

Bootstrap a clean Linux host with `k3s` (`--disable traefik`), Kubernetes Gateway API v1.2.1 Experimental CRDs, Envoy Gateway controller, and an optional `systemd` unit.

```bash
sudo kubeberth init-cluster [flags]
```

| Flag | Default | Description |
|---|---|---|
| `--china-mirror` | `false` | Configure China containerd mirrors and Rancher CN k3s installer mirror |
| `--with-envoy-gateway` | `true` | Install Envoy Gateway controller and register `GatewayClass: eg` |
| `--install-systemd` | `false` | Install and enable `/etc/systemd/system/kubeberth.service` |
| `--public-host` | `""` | Public IP or hostname (used for `--public-url` and `.nip.io` wildcard guidance) |
| `--addr` | `:8080` | Listen address written into the systemd service |
| `--dry-run` | `false` | Print all 6 bootstrap steps without executing them |

---

## `kubeberth login`

Zero-manual CLI onboarding for teams: join via invite code, self-vend a guarded Dev Sandbox from a Space Template, and write local `kubeconfig.yaml`, `SKILL.md`, and `mcp.json`.

```bash
kubeberth login --server <URL> --invite <CODE> --username <USER> [flags]
```

| Flag | Default | Description |
|---|---|---|
| `--server` | Required | KubeBerth server URL |
| `--invite` | Required | Team invite code (`kb-inv-...`) |
| `--username` | Required | Member username |
| `--display-name` | `""` | Optional display name |
| `--password` | `""` | Optional portal login password (min 6 chars) |
| `--template` | First team template | Optional Space Template ID |
| `--space` | `<username>-dev` | Dev Sandbox name to create |
| `--output-dir` | `./.kubeberth` | Output directory for `kubeconfig.yaml`, `SKILL.md`, and `mcp.json` |

---

## `kubeberth doctor`

Verify database health, Kubernetes API connectivity, default `StorageClass`, `metrics-server`, and Gateway API `HTTPRoute` / `TCPRoute` CRDs and controller readiness.

```bash
kubeberth doctor --kubeconfig /etc/rancher/k3s/k3s.yaml --db-dsn /var/lib/kubeberth/kubeberth.db
```

---

## `kubeberth deliver`

Start **Zero-Login Standalone Delivery Mode** for air-gapped customer installations of offline OCI bundles and white-box Helm Charts.

```bash
kubeberth deliver --addr 127.0.0.1:8090 --bundle ./app-v1.0.0.tar.gz --kubeconfig ~/.kube/config
```

| Flag | Default | Description |
|---|---|---|
| `--addr` | `127.0.0.1:8090` | Local temporary Web UI listen address |
| `--bundle` | `""` | Path to a KubeBerth offline bundle (`.tar.gz`) or Helm Chart (`.tgz`) |
| `--kubeconfig` | Auto-detect | Target Kubernetes cluster kubeconfig path |

---

## `kubeberth backup`

Create a consistent `0600` backup archive of the embedded SQLite database (via `VACUUM INTO` without downtime) bundled with the AES-256-GCM encryption key (`.kubeberth.key`).

```bash
kubeberth backup \
  --db-dsn /var/lib/kubeberth/kubeberth.db \
  -o /backup/kubeberth-20261217.tar.gz
```

| Flag | Default | Description |
|---|---|---|
| `--db-dsn` | `./data/kubeberth.db` | Path to the SQLite database file |
| `-o`, `--out` | `kubeberth-backup-<timestamp>.tar.gz` | Output `.tar.gz` archive path (includes `kubeberth.db`, `.kubeberth.key`, and `manifest.json`) |

::: warning Store Backup Archives Securely
The archive contains `.kubeberth.key` (used to decrypt cluster kubeconfigs and Secret Vault entries). If you start `kubeberth serve` with an external `--encryption-key`, back up that key separately.
:::

---

## `kubeberth reset-password` & `kubeberth version`

```bash
# Reset console administrator password
kubeberth reset-password --db-dsn /var/lib/kubeberth/kubeberth.db --username admin --password '<NEW_PASSWORD>'

# Print binary version
kubeberth version
```
