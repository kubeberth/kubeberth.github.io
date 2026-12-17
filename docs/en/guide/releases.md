# Release Promotions & Helm Delivery

AI-assisted development thrives on rapid experimentation. KubeBerth isolates that velocity inside **Dev**, while enforcing deterministic, digest-locked **`Dev → Test → Prod` Release Promotions** and **white-box Helm v3 delivery** for production and customer environments.

---

## 1. Immutable Promotion Pipeline

```text
[ Dev Sandbox ]  ──(1. Audit & Cut v1.0.0)──▶  [ Test Space ]  ──(2. QA Verified)──▶  [ Prod Space ]
  AI Iteration                                  Digest-Locked                          🔴 IM Red-Tier Approval
  Green Auto-Approve                            Test Vault Overlay                     + Auto Snapshot + Freeze
                                                No Direct AI Writes                    + 10s Rollback
```

### Step 1: Pre-Delivery Readiness Audit

Run `GET /openapi/v1/readiness` (or MCP tool `check_delivery_readiness`) before cutting a release to catch:
- Mutable `:latest` container image tags;
- Prohibited `hostPath` volumes;
- Missing `livenessProbe` / `readinessProbe` definitions;
- Stateful workloads missing persistent storage.

### Step 2: Cut an Immutable Release

Click **Cut Release from Dev** (e.g. `v1.0.0`):
- Captures sanitized Deployments, StatefulSets, Services, ConfigMaps, Gateway API routes, and migration hooks;
- Pins every container image to its immutable **`sha256` digest** so Test and Prod run byte-for-byte identical binaries.

### Step 3: Per-Environment Overlays

Maintain clean per-environment differences for `Test` and `Prod` without duplicating manifests:
- Replica counts and CPU/memory resource limits;
- Environment-specific Gateway API hostnames;
- Isolated **Secret Vault** bindings and PVCs per environment;
- Ordered execution of database migration `InitContainer` / `Pre-Upgrade Job` hooks.

### Step 4: Red-Tier Prod Approval, Freeze & 10s Rollback

- **Dev → Test**: Review manifest diffs and promote in one click; mark **Verified** once QA signs off.
- **Test → Prod**: Automatically triggers a **Red-tier approval** sent to Feishu/DingTalk/WeCom. Upon approval, KubeBerth snapshots the running Prod state, rolls out the release, and enables **Production Lock (`Freeze`)**.
- **Instant Rollback**: Click **Rollback** on any prior snapshot to restore Production in seconds.

---

## 2. White-Box Helm v3 Export & Air-Gapped Delivery (`kubeberth deliver`)

KubeBerth never traps applications inside proprietary packaging:

1. **White-Box Helm v3 Chart (`.tgz`)**: Export clean, standard `Chart.yaml`, `values.yaml`, and `templates/` compatible with `helm install`, Argo CD, or Flux.
2. **Air-Gapped OCI Delivery Bundle (`.tar.gz`)**: Package the Helm Chart together with all pinned container images for offline private-cloud deployments.
3. **Zero-Login Standalone Installer (`kubeberth deliver`)**: Launch a temporary local delivery wizard directly on a customer jump host:

```bash
kubeberth deliver \
  --addr 127.0.0.1:8090 \
  --bundle ./crm-v1.0.0-offline.tar.gz \
  --kubeconfig ~/.kube/config
```

Open `http://127.0.0.1:8090` to import offline images, configure target namespace values, and install via Helm in one guided flow.

Next: [Official Plugin Catalog](./plugins.md)
