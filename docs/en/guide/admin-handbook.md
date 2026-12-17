# Administrator & Team-Scale Onboarding Guide

This guide explains how platform engineers and SREs configure cluster policies, install core plugins, onboard 50–200+ team members via self-service templates, and manage day-2 governance.

---

## 1. Configure Cluster Policies & Gateway API

1. Open **Clusters** and confirm your cluster status is `connected`.
2. Open **Cluster Policy Settings** and configure:
   - **Base Wildcard Domain**: Enter your corporate wildcard domain (or `<PUBLIC_IP>.nip.io` in development environments for zero-DNS routing).
   - **Tri-Color Approval Policy**:
     - 🟢 **Auto-approve Dev PVC limit**: Recommended `10Gi` (subject to Space quota).
     - 🟢 **Auto-approve Dev HTTP routes**: Enabled for Services with healthy `Endpoints`.
     - 🟡 **Preview TTL Lease**: Recommended `24h` with automated background cleanup.
     - 🔴 **Mandatory Manual Approval for Non-Dev**: Keep enabled to protect Test/Prod.
3. Verify the Gateway API controller (`envoy-gateway`) and default `Gateway` object are active in **Plugin Center**.

---

## 2. Install Starter Plugins & Approval Notifications

- **In-Cluster Private Registry**: If you do not have an external Harbor/ACR registry, install the official `local-registry` plugin (online or air-gapped `.tgz`) to deploy CNCF Zot backed by PVC.
- **IM Approval Webhooks**: In **Approval Center → Notification Channels**, add your Feishu, DingTalk, or WeCom webhook URL and signing secret, then click **Send Test Message**.

---

## 3. Onboard Teams at Scale (Zero Manual kubeconfigs)

Instead of manually generating RBAC and kubeconfigs for every developer:

1. **Create a Team**: Set team-wide resource quotas and an approver contact (e.g., `Slack/Feishu @platform-lead`) displayed automatically when AI hits a Red-tier approval.
2. **Define Space Templates**: Configure standard sandbox limits (CPU, memory, storage, max active spaces per member, default guardrails, and Auto-Sleep schedule).
3. **Issue Time-Bounded Invite Codes**: Generate a team invite link (`https://<host>/#/portal?invite=kb-inv-...`) or connect corporate OIDC/SSO. Members self-vend sandboxes via `/portal` or `kubeberth login`.
4. **Delegate & Offboard Cleanly**: Assign `lead` roles to team leads so they handle team-level approvals. When a member leaves, click **Offboard & Revoke** to invalidate all of their kubeconfig tokens in under a second.

---

## 4. Day-2 Space Governance

Inside any Project Space workbench, the live 4-layer topology visualizes `Gateway Route → Service → Workload → PVC & Secret Vault` in real time:

- **Secret Vault**: Add API keys and DB credentials encrypted with AES-256-GCM; AI agents see keys only.
- **4 Independent Guardrails**: Toggle `BlockDirectPVC`, `BlockDirectExposure`, `BlockHostPath`, and `BlockStatefulDelete` per Space.
- **Snapshots & 10s Rollback**: Capture configuration snapshots before risky updates and roll back in one click.
- **Production Lock (`Freeze`)**: Turn a live Space read-only for all AI tokens immediately.
- **Auto-Sleep / Wake**: Scale idle Dev workloads down to `0` replicas on schedule to reclaim cluster compute.

Next: [Release Promotions & Helm Delivery](./releases.md)
