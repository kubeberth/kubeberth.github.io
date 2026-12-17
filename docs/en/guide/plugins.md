# Plugin Catalog & Air-Gapped Install

KubeBerth uses a **lightweight core + 3-tier declarative plugin architecture**, decoupling infrastructure controllers, Space-level developer tools, and global extensions without bloating the control plane.

---

## 1. Three-Tier Plugin Display Model

| Tier | UI Placement | Examples |
|---|---|---|
| **Tier 1 · Infrastructure** | Configured once in Plugin Center; runs silently in the background without cluttering main navigation | Gateway controllers, private OCI registries, IM approval channels |
| **Tier 2 · Space Capability** | Injects a dedicated tab inside the Project Space workbench when enabled | In-cluster Kaniko source builder, white-box Helm export |
| **Tier 3 · Global Extension** | Mounted under the left sidebar's **Extensions** group (auto-collapses past 4 items) | Global artifact catalog, enterprise extensions |

---

## 2. Official Starter Plugins (Apache 2.0)

All official starter plugins live in **[kubeberth/plugins](https://github.com/kubeberth/plugins)**, with static catalog indexing published alongside these docs and container images dual-mirrored to **GHCR (`ghcr.io/kubeberth/*`)** (global) and **Aliyun ACR** (mainland China acceleration):

| Plugin ID | Tier | Offline Package | Capabilities |
|---|---|---|---|
| `envoy-gateway` | Tier 1 | `envoy-gateway-0.1.0.tgz` | Kubernetes Gateway API v1.2.1 Experimental CRDs + Envoy Gateway controller + `GatewayClass: eg` |
| `local-registry` | Tier 1 | `local-registry-0.1.0.tgz` | Lightweight in-cluster CNCF Zot OCI registry backed by PVC with automatic platform registration |
| `im-notifier` | Tier 1 | `im-notifier-0.1.0.tgz` | Feishu, DingTalk, and WeCom webhook cards with HMAC-SHA256 signing |
| `kaniko-builder` | Tier 2 | `kaniko-builder-0.1.0.tgz` | Zero-local-Docker in-cluster Kaniko container builds from Git |
| `helm-delivery` | Tier 2/3 | `helm-delivery-0.1.0.tgz` | White-box Helm v3 Chart capture, diff, and air-gapped OCI delivery bundles |

---

## 3. Online Catalog vs. Air-Gapped `.tgz` Upload

### Option 1: Online 1-Click Install

1. Open **Plugin Center → Online Catalog** (defaults to `https://kubeberth.github.io/plugins/index.json`; also supports custom private catalog URLs and auth tokens).
2. Select a plugin, fill in the generated form (enable **Use China Image Mirror** for clusters in mainland China), and click **Install**.

### Option 2: Air-Gapped Offline `.tgz` Upload

For isolated private networks without GitHub access:

1. Obtain the plugin `.tgz` archive (e.g., `local-registry-0.1.0.tgz`) or build `dist/*.tgz` locally from the plugins repo via `python3 scripts/build-index.py`.
2. Mirror required dependency images (`envoy-gateway:v1.2.6`, `envoy:distroless-v1.32.3`, `zot-linux-amd64:v2.1.2`, `kaniko-executor:v1.23.2`) into your internal registry.
3. Open **Plugin Center → Offline Import (`.tgz`)** and upload the archive to validate `plugin.yaml` and install cleanly.

---

## 4. Authoring Custom Plugins

Plugins are purely declarative (`plugin.yaml`, standard Kubernetes manifests, and optional webhooks) — no Go recompilation required. See [SCHEMA.md](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md) for the full specification.
