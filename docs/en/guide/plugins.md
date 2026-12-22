# Choose, install and verify plugins

Start with the services already in your cluster. If `init-cluster` installed Envoy Gateway, [configure the default Gateway](./admin-handbook.md) directly. If you already have an image registry, connect it under **Resources & Gateway → Registries → Add Registry**.

## Choose a plugin

Plugin packages have their own version numbers. The links below download the v0.1.0 plugin packages hosted on this site. Check the [catalog index](/plugins/index.json) for versions, image dependencies and SHA-256 checksums.

| Goal | Download | Verify the installation |
| --- | --- | --- |
| Expose HTTP or TCP routes | Embedded offline (`envoy-gateway v0.1.1`) | Go to **Clusters → Cluster Components** to deploy without fetching GitHub YAML. Once `GatewayClass` (default `eg`) is ready, click **Initialize Default Gateway** in Step 2, then request and test a route. |
| Run a Zot registry in the cluster | Embedded offline (`local-registry v0.1.0`) | Deploy from **Clusters → Cluster Components**, check the volume and Deployment below, and bind the registered registry to a space. |
| Build images from Git | <a href="/plugins/kaniko-builder-0.1.0.tgz" download>kaniko-builder</a> | Run a test build in **Spaces → Source Builds**. Confirm the image reached the selected registry. |
| Send approval notifications to Feishu, DingTalk or WeCom | <a href="/plugins/im-notifier-0.1.0.tgz" download>im-notifier</a> | Select **Approvals → Notification Channels → Send Test** and check the destination chat. |
| Export a Helm v3 Chart | <a href="/plugins/helm-delivery-0.1.0.tgz" download>helm-delivery</a> | Export a Helm chart from **Releases** or a space, and inspect its templates and pinned image digests. |

## Cluster components and Plugin Center

- **Cluster infrastructure components** (`envoy-gateway v0.1.1`, `local-registry v0.1.0`): install under **Clusters → Cluster Components**. Core manifests are embedded offline inside KubeBerth — no runtime GitHub YAML fetch required. Step 2 (**Initialize Default Gateway**) stays disabled with a hint until a `GatewayClass` / `HTTPRoute` CRD is detected.
- **Extensions** (custom UI pages, AI tools, notification integrations): install under **Plugin Center** by subscribing to any decentralized Helm repository (`index.yaml`) or uploading a local `.tgz` package.

1. As an administrator, open **Plugin Center → Plugin Sources** to add or enable a Helm repository URL (such as a team GitHub Pages or internal index).
2. Click **Install** or **Import**. Check the target cluster, parameters and image sources, then confirm installation.
3. After **Installed** appears, verify the actual capability using the table above. Pods may still be waiting for volumes or images after Kubernetes accepts a manifest.

### Example — verify Zot

The official package uses an AMD64 image and requests a `20Gi` persistent volume by default. Check node architecture and storage provisioning first. Keep the default port `5000`. Run these read-only checks with an administrator context for the target cluster.

```bash
kubectl -n kubeberth-system get pvc kubeberth-registry-data
kubectl -n kubeberth-system rollout status deployment/kubeberth-registry --timeout=2m
kubectl -n kubeberth-system get service kubeberth-registry
```

Look for a `Bound` PVC, a successful Deployment rollout and a Service exposing `5000/TCP`. Bind the registry in **Spaces → Guardrails & Quota** and check `defaultRegistry` with `get_space_context`. Keep PVC deletion unchecked during uninstall to retain image data.

## Install on a private network

1. Download the package and index on a connected machine. For Zot, run `shasum -a 256 local-registry-0.1.0.tgz` and compare the result with the plugin’s `sha256` field before transferring the archive.
2. Review the dependencies below. The control plane must reach installation manifests and nodes must be able to pull workload images. Plugin archives do not include container images.
3. Open **Plugin Center → Install Local Plugin**, choose the `.tgz` file and cluster, adjust parameters if needed, then click **Upload & Install**. Verify the result using the table above.

::: warning Before disconnecting the network
- **Envoy Gateway (`v0.1.1`)** ships embedded offline inside KubeBerth and does **not** fetch YAML from GitHub at runtime. Cluster nodes still need to pull or preload the `envoyproxy/gateway` and `envoyproxy/envoy` container images.
- **Zot and Kaniko** need reachable image sources. Builds also require access to Git, base images and the destination registry. Check that mirror settings preserve your internal image URLs.
- **Approval notifications** require a webhook URL. Configure channels through **Approvals → Notification Channels** and verify connectivity.
:::

## Develop and publish a plugin

Start with [kubeberth/plugins](https://github.com/kubeberth/plugins), the [schema](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md) and the [Zot example](https://github.com/kubeberth/plugins/tree/main/plugins/local-registry). In `plugin.yaml`, `installMode` selects how to install the plugin. Use `k8s-manifest` to apply manifests, `webhook-config` to configure notifications and `builtin-capability` to enable a built-in feature. Use `displayTier` and `uiSlots` to place entries in Plugins, a space or the sidebar.

From the plugin repository root, use Python 3 with PyYAML. Set `KB_PLUGIN_BASE_URL` to the URL of the directory that will host your packages and run the packaging script.

```bash
python3 scripts/build-index.py --base-url "${KB_PLUGIN_BASE_URL:?Set KB_PLUGIN_BASE_URL first}"
```

The script updates the root `index.json` and generates `dist/index.json` and `dist/*.tgz`. Publish the generated files together, point Catalog Source at the new index and verify that the control plane can reach each `packageUrl`.


[Platform release notes](./changelog.md) · [Environment compatibility](./compatibility.md) · [Browser walkthrough](../experience.md)
