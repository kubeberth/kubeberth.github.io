# Administrator Guide

Cluster administrators configure infrastructure guardrails once in the KubeBerth Console, enabling teams to self-serve AI deployments safely.

## 1. Connect Clusters & Verify Gateway API

Navigate to **Clusters** to register existing Kubernetes clusters via `kubeconfig` (or use the cluster bootstrapped by `kubeberth init-cluster`). Confirm that the `GatewayClass` (default `eg`) and Envoy Gateway controller are healthy.

## 2. Install Core Plugins

Open **Plugin Center** to install starter plugins online or via air-gapped `.tgz` upload:

- **`envoy-gateway`**: Gateway API Experimental CRDs + Envoy Gateway controller.
- **`local-registry`**: In-cluster CNCF Zot OCI registry for private image storage.
- **`im-notifier`**: Signed webhooks for Feishu, DingTalk, or WeCom approval notifications.
- **`kaniko-builder`**: In-cluster container builds from Git without local Docker daemons.

## 3. Configure Space Templates & Self-Service Portal

To onboard teams at scale without issuing credentials manually:

1. Create **Space Templates** defining default CPU/memory quotas, storage limits, environment tier (`dev` / `test` / `prod`), and default container registry bindings.
2. Generate **Team Invite Codes** in **Self-Service Portal Settings** (or integrate corporate OIDC / SSO).
3. Share the portal URL (`https://<your-host>/portal`) or CLI login command (`kubeberth login`) with members.

## 4. Manage Vault Secrets & Tri-Color Approvals

- **Secret Vault**: Store database passwords, API keys, and TLS secrets per Space. Values are encrypted at rest with AES-256-GCM and exposed to AI agents solely as key names for `secretKeyRef`.
- **Approval Queue**: Review red-tier requests (Test/Prod changes, TCP routes, over-quota requests) in the Console or via IM notifications, with full audit logging and CSV export.
- **Auto-Sleep**: Configure idle schedules on Dev spaces to scale workloads down outside working hours and reclaim cluster compute.

Next: [AI Agent Integration & Deployment](./ai-workflow.md)
