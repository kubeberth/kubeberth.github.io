# Choose, install and verify plugins

Start with the services already in your cluster. If `init-cluster` installed Envoy Gateway, [configure the default Gateway](./admin-handbook.md) directly. If you already have a shared image registry, register it under **Platform Settings → Registries**, then bind it to the target **Space**.

## Choose by component ownership

Do not look for built-in builds, notifications, or gateways inside the legacy Plugin Center. In the current beta.6, each capability lives in its dedicated console area:

| Goal | Console location | Verify the installation |
| --- | --- | --- |
| Expose HTTP or TCP routes (`envoy-gateway`) | **Clusters → Cluster Components** (embedded offline) | Confirm `GatewayClass` (default `eg`) is ready, click **Initialize Default Gateway**, then request and test a route. |
| Run a Zot registry in the cluster (`local-registry`) | **Clusters → Cluster Components** (embedded offline) | Check the PVC and Deployment below, then bind the registered registry to a space. |
| Register a shared team registry | **Platform Settings → Registries** | Add the endpoint and credentials, then bind it under **Spaces → Governance → Guardrails & Quota**. |
| Build images from Git (Kaniko) | **Spaces → Select a non-production space → Workloads → Build from source** | Run a test build in a non-production space with a bound registry and confirm the image was pushed. |
| Send approval notifications to Feishu, DingTalk or WeCom | **Approvals → Notification Channels** | Add a webhook URL, select **Send Test**, and verify delivery in the destination chat. |
| Export a Helm v3 Chart | **Releases** or **Spaces** | Export the `.tgz` archive and verify templates and image references with `helm show chart` and `helm template`. |
| Optional third-party extensions (custom UI / AI tools) | **Platform Settings → Extensions** | Subscribe to a catalog source or upload a local `.tgz` via **More → Upload Local .tgz** into a target space; extension versions are independent of the platform release. |

## Cluster components and optional extensions

- **Cluster infrastructure components** (built-in **Traefik `v3.8.3`**, **Envoy Gateway `v1.10.1`**, and local Zot registry): install under **Clusters → Cluster Components**. Services running only inside the cluster **do not need a gateway**; external URLs require Gateway / `HTTPRoute` (existing gateways can be reused, switching default requires an explicit action, and legacy `Ingress` is read-only).
  - **`v0.1.0` bundled versions & compatibility requirements** (verified from source):
    - **Traefik `v3.8.3`** (package `0.1.0`): requires existing **Gateway API `v1.7`** Standard (refuses to write if missing); disables Dashboard, Ingress, IngressClass, and CRD provider; does not bundle CRDs.
    - **Envoy Gateway `v1.10.1`** (package `0.1.2`): pairs with **Gateway API `v1.6.1`** (including `safe-upgrades` admission policy); blocks writes on `v1.7+` clusters — **never downgrade CRDs or revoke `safe-upgrades`**.
    - **Envoy proxy image check**: **An offline-installable controller does not guarantee the Envoy proxy image can be pulled.** Verify both **tag and digest** references on **every node**; if missing, verify identical content before registering. **Only gateway images** have dual-arch (`AMD64`/`ARM64`) offline content verification and import tests (isolated ARM64 K3s runtime verified; AMD64 runtime pending); external Helm indexes remain unverified.

![Cluster Components compatibility check (tested UI from pre-release build)](/media/console/gw13-components-compat.png)

*Figure: Compatibility check on Gateway API `v1.7.1`, recommending Traefik `v3.8.3` and blocking incompatible Envoy Gateway `v1.10.1` (tested UI from pre-release build).*

![Default gateway ready & Zot arch guard (tested UI from pre-release build)](/media/console/gw13-components-ready.png)

*Figure: Default Traefik gateway ready after reload; ARM64 cluster blocks AMD64-only built-in Zot install (tested UI from pre-release build).*
- **Optional extensions**: open **Platform Settings → Extensions** to configure catalog sources under **More**, or upload a local `.tgz` package via **More → Upload Local .tgz** into a **target space** (click **Install Now**). Check the target space, parameters, image dependencies, and SHA-256 checksums before installing; see the [catalog index](/plugins/index.json) for independently versioned historical packages (gateway components are embedded in the platform binary and no longer listed in this public index).

![Optional extensions view under Platform Settings (beta.6 sample data)](/media/console/en/plugins.webp)

*Beta 6 sample data: manage optional extensions and catalog sources under **Platform Settings → Extensions**. Built-in gateways, registries, source builds, and approval notifications each have dedicated views.*

### Example — verify Zot (controlled internal single-tenant trial only)

**For production, connect an existing image registry reachable from every cluster node.** The built-in Zot package is for controlled internal, single-tenant trials only: it uses an AMD64 image, requests a `20Gi` persistent volume by default, and has **no authentication and no HTTPS by default — do not use it directly as a multi-tenant or production registry**. Check the default `StorageClass`, node architecture, node DNS resolution, and protocol first (never globally disable TLS verification or open arbitrary network access). Keep the default port `5000`. Run these read-only checks with an administrator context for the target cluster.

```bash
kubectl -n kubeberth-system get pvc kubeberth-registry-data
kubectl -n kubeberth-system rollout status deployment/kubeberth-registry --timeout=2m
kubectl -n kubeberth-system get service kubeberth-registry
```

Look for a `Bound` PVC, a successful Deployment rollout and a Service exposing `5000/TCP`. Bind the registry in **Spaces → Governance → Guardrails & Quota** and check `defaultRegistry` with `get_space_context`. **Distinguish binding succeeded from node can pull** — verify that every cluster node can resolve the registry endpoint, pull an image over the expected protocol, and start a Pod. Keep PVC deletion unchecked during uninstall to retain image data.

## Install on a private network

1. Download the package and index on a connected machine. For Zot, run `shasum -a 256 local-registry-0.1.0.tgz` and compare the result with the plugin’s `sha256` field before transferring the archive.
2. Review the dependencies below. The control plane must reach installation manifests and nodes must be able to pull workload images. Plugin archives do not include container images.
3. **Use the matching offline import path by component ownership**:
   - **Cluster components** (such as Zot `local-registry-0.1.0.tgz` or `envoy-gateway`): open **Clusters → Cluster Components → Import .tgz**, choose the `.tgz` file and **target cluster**, adjust parameters if needed, then upload and install (do not upload Zot into a space through **Platform Settings → Extensions**).
   - **Optional extensions** (custom UI / space extension archives): open **Platform Settings → Extensions → More → Upload Local .tgz**, choose the `.tgz` file and **target space**, then click **Install Now**.
   Verify the result using the table above.

::: warning Before disconnecting the network
- **Envoy Gateway** ships embedded offline inside KubeBerth and does **not** fetch YAML from GitHub at runtime. Cluster nodes still need to pull or preload the `envoyproxy/gateway` and `envoyproxy/envoy` container images.
- **Zot and Kaniko** require source and registry reachability from the build Pod/node: use an HTTPS Git URL (plain HTTP tarball URLs are not supported as a Kaniko context), and distinguish **Job created** from **build/push succeeded** by inspecting build status and logs.
- **Approval notifications** require a webhook URL. Configure channels through **Approvals → Notification Channels** and verify connectivity (not in the extension upload modal).
:::

## Develop and publish a plugin

Start with [kubeberth/plugins](https://github.com/kubeberth/plugins), the [schema](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md) and the [Zot example](https://github.com/kubeberth/plugins/tree/main/plugins/local-registry). In `plugin.yaml`, `installMode` selects how to install the plugin. Use `k8s-manifest` to apply manifests, `webhook-config` to configure notifications and `builtin-capability` to enable a built-in feature. Use `displayTier` and `uiSlots` to place entries in Plugins, a space or the sidebar.

From the plugin repository root, use Python 3 with PyYAML. Set `KB_PLUGIN_BASE_URL` to the URL of the directory that will host your packages and run the packaging script.

```bash
python3 scripts/build-index.py --base-url "${KB_PLUGIN_BASE_URL:?Set KB_PLUGIN_BASE_URL first}"
```

The script updates the root `index.json` and generates `dist/index.json` and `dist/*.tgz`. Publish the generated files together, point Catalog Source at the new index and verify that the control plane can reach each `packageUrl`.


[Platform release notes](./changelog.md) · [Environment compatibility](./compatibility.md) · [Browser walkthrough](../experience.md)
