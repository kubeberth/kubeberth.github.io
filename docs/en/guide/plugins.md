# Official Plugin Catalog

All official starter plugins live in **[kubeberth/plugins](https://github.com/kubeberth/plugins)** under Apache 2.0 and support both **online 1-click install** (`index.json`) and **air-gapped offline `.tgz` upload**:

- **`envoy-gateway`** (Tier 1): Gateway API Experimental CRDs + Envoy Gateway controller + `GatewayClass: eg`
- **`local-registry`** (Tier 1): Lightweight in-cluster CNCF Zot OCI registry backed by PVC
- **`im-notifier`** (Tier 1): Feishu, DingTalk, and WeCom HMAC-signed approval notifications
- **`kaniko-builder`** (Tier 2): Zero-local-Docker in-cluster container builds from Git
- **`helm-delivery`** (Tier 2/3): White-box Helm v3 Chart capture, diff, and air-gapped OCI delivery bundles

All plugin container images are mirrored to both **`ghcr.io/kubeberth/*`** (global) and Aliyun ACR (mainland China acceleration).
