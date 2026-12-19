# Choose, install and verify plugins

Start with the services already in your cluster. If `init-cluster` installed Envoy Gateway, [configure the default Gateway](./admin-handbook.md) directly. If you already have an image registry, connect it under **Resources & Gateway → Registries → Add Registry**.

## Choose a plugin

Plugin packages have their own version numbers. The links below download the v0.1.0 plugin packages hosted on this site. Check the [catalog index](/plugins/index.json) for versions, image dependencies and SHA-256 checksums.

| Goal | Download | Verify the installation |
| --- | --- | --- |
| Expose HTTP or TCP routes | <a href="/plugins/envoy-gateway-0.1.0.tgz" download>envoy-gateway</a> | Check for a `GatewayClass` (default `eg`) under **Plugins → Raw detection results**. Verify the controller is ready, select the adapter and click **Bootstrap Default Gateway**. Request and test a route. |
| Run a Zot registry in the cluster | <a href="/plugins/local-registry-0.1.0.tgz" download>local-registry</a> | Check the volume and Deployment below and bind the registered registry to a space. |
| Build images from Git | <a href="/plugins/kaniko-builder-0.1.0.tgz" download>kaniko-builder</a> | Run a test build in **Spaces → Source Builds**. Confirm the image reached the selected registry. |
| Send approval notifications to Feishu, DingTalk or WeCom | <a href="/plugins/im-notifier-0.1.0.tgz" download>im-notifier</a> | Select **Approvals → Notification Channels → Send Test** and check the destination chat. |
| Export a Helm v3 Chart | <a href="/plugins/helm-delivery-0.1.0.tgz" download>helm-delivery</a> | Open Helm delivery in the sidebar, select a space with workloads, export a Chart and inspect its templates and image references. |

## Install from the online catalog

1. As an administrator, open **Plugins → Plugin Marketplace**. If the list is empty, check that the control plane can reach `https://kubeberth.github.io/plugins/index.json`. Use **Catalog Source** to specify an internal index.
2. Click **Install** or **Configure** for an existing plugin. Check the target cluster, parameters and image sources, then click **Install Now**. China image acceleration rewrites matching manifest image references using package mappings.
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
3. Open **Plugins → Import .tgz**, choose the file and cluster, adjust storage and mirror settings if needed, then click **Upload & Install**. Verify the result using the table above.

::: warning Before disconnecting the network
- **Envoy Gateway** still fetches the experimental Gateway API v1.2.1 CRDs and the Envoy Gateway v1.2.6 installation manifest from GitHub. For an isolated cluster, deploy these dependencies internally and register a `GatewayClass` first, or mirror the manifests internally, update the plugin declaration and rebuild the package.
- **Zot and Kaniko** need reachable image sources. Builds also require access to Git, base images and the destination registry. Check that mirror settings preserve your internal image URLs.
- **Approval notifications** require a webhook URL. The upload dialog currently lacks this field. Configure the channel through **Approvals → Notification Channels** and verify connectivity.
:::

## Develop and publish a plugin

Start with [kubeberth/plugins](https://github.com/kubeberth/plugins), the [schema](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md) and the [Zot example](https://github.com/kubeberth/plugins/tree/main/plugins/local-registry). In `plugin.yaml`, `installMode` selects how to install the plugin. Use `k8s-manifest` to apply manifests, `webhook-config` to configure notifications and `builtin-capability` to enable a built-in feature. Use `displayTier` and `uiSlots` to place entries in Plugins, a space or the sidebar.

From the plugin repository root, use Python 3 with PyYAML. Set `KB_PLUGIN_BASE_URL` to the URL of the directory that will host your packages and run the packaging script.

```bash
python3 scripts/build-index.py --base-url "${KB_PLUGIN_BASE_URL:?Set KB_PLUGIN_BASE_URL first}"
```

The script updates the root `index.json` and generates `dist/index.json` and `dist/*.tgz`. Publish the generated files together, point Catalog Source at the new index and verify that the control plane can reach each `packageUrl`.


[Platform release notes](./changelog.md) · [Environment compatibility](./compatibility.md) · [Browser walkthrough](../experience.md)
