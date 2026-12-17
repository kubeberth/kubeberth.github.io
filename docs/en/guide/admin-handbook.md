# Administrator & Team-Scale Onboarding Guide

This guide explains how platform engineers and SREs configure cluster policies, install core plugins, onboard 50–200+ team members via self-service templates, and manage day-2 governance.

---

## 1. Configure Gateway & Tri-Color Approval Policy (`Clusters` / `Resources & Gateway`)

1. Open **Clusters** and confirm your cluster status is `connected`.
2. Click **Gateway & Tri-Color Approval Policy** on your target cluster and configure:
   - **Gateway Base Domain Suffix**: Enter your corporate wildcard domain (e.g. `dev.yourcompany.com`). In internal or overseas test clusters without custom DNS, use `<PUBLIC_IP>.nip.io`.
   - **Tri-Color Auto-Approval Rules**:
     - 🟢 **Auto-approve Dev PVC limit**: Recommended `10Gi` (enforced within Space quota).
     - 🟢 **Auto-approve Dev HTTP routes**: Enabled for Services with healthy `Endpoints`.
     - 🟡 **Preview TTL Lease**: Recommended `24h` with automated background cleanup via `LeaseSweeper`.
     - 🔴 **Mandatory Manual Approval for Non-Dev**: Keep enabled to protect Test and Prod.
3. **Initialize Default Gateway**: Confirm the `envoy-gateway` controller is active in **Plugin Center**, then open **Resources & Gateway** to initialize and verify the cluster's default `Gateway` bound to `GatewayClass` (`eg`).

::: warning Mainland China Cloud Port 80 Notice
On mainland China public clouds (Alibaba Cloud, Tencent Cloud, Volcengine), un-filed domains such as `<PUBLIC_IP>.nip.io` are blocked on ports 80/443. Use an ICP-filed wildcard domain, or test via internal endpoints, non-80 ports, or `kubectl port-forward`.
:::

---

## 2. Install Starter Plugins & IM Approval Channels (`Plugin Center` / `Approvals`)

- **In-Cluster Private Registry**: If you do not have an external Harbor/ACR registry, install the official `local-registry` plugin (online catalog or offline `local-registry-0.1.0.tgz` upload) to deploy CNCF Zot backed by PVC and register it automatically.
  - **Bind to a Space**: Open each target Space's **Guardrails & Quota** tab to bind the registered private registry so AI agents discover it via `get_space_context`.
- **IM Approval Webhooks**: In **Approvals → Notification Channels** (or via `im-notifier`), add your Feishu, DingTalk, or WeCom webhook URL and signing secret, then click **Send Test Message**.

---

## 3. Onboard Teams at Scale (`Teams & Access`)

Instead of manually issuing RBAC and kubeconfigs per developer:

1. **Create a Team**: Configure team-wide resource quotas and an approver contact (e.g., `Feishu @platform-lead`) shown automatically when an AI hits a Red-tier approval.
2. **Create Space Templates (`Self-Service Space Templates`)**: Click **New Space Template** and configure:
   - Template Name, Target Cluster, and Description;
   - CPU Limit, Memory Limit, and Storage Limit;
   - TTL (Days), Max Active Spaces per Member, and Default Token Preset (`deploy` / `edit` / `readonly`).
3. **Issue Team Invite Codes**: Generate invite codes (`kb-inv-...`) scoped by role (`pm` / `dev` / `qa`) and max uses, or connect corporate OIDC/SSO. Members self-vend sandboxes via `/portal` or `kubeberth login`.
4. **Delegate & Offboard Cleanly**: Assign `lead` roles to team leads to delegate approvals. When a member leaves, click **Offboard & Revoke** to invalidate all of their kubeconfig tokens immediately.

---

## 4. Day-2 Space Governance (`Project Spaces`)

Inside any Project Space workbench, the live 4-layer topology visualizes `Gateway Route → Service → Workload → PVC & Secret Vault` in real time:

- **Secret Vault**: Store API keys and DB credentials encrypted at rest with AES-256-GCM; AI agents inspect key names only.
- **Guardrails & Registry Binding**: Inside the Space's **Guardrails & Quota** tab, toggle `BlockDirectPVC`, `BlockDirectExposure`, `BlockHostPath`, and `BlockStatefulDelete` independently and bind the Space's default container registry.
- **Snapshots & 10s Rollback**: Capture configuration snapshots before risky updates and roll back in one click.
- **Production Lock (`Freeze`)**: Turn a live Space read-only for all AI tokens immediately.
- **Auto-Sleep / Wake**: Scale idle Dev workloads down to `0` replicas manually or on schedule to reclaim compute.

Next: [Release Promotions & Helm Delivery](./releases.md)
