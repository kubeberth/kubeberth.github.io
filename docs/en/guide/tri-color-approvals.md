# Tri-Color Approvals & Native Gateway API

Multi-team clusters fail when governance is binary: forcing human approval on every dev change kills velocity, while auto-approving everything puts external traffic and production at risk.

KubeBerth combines a **Tri-Color Approval Engine** with **100% native Kubernetes Gateway API** traffic management.

---

## 1. Tri-Color Decision Matrix

Every request submitted to `POST /openapi/v1/requests` (`storage`, `route`, or `quota`) is evaluated in real time against Space tier and cluster policies:

| Tier | Trigger Conditions | Automated Action | Turnaround |
|---|---|---|---|
| 🟢 **Green (Auto-Approve)** | `Dev` space requests within administrator-configured auto-approval bounds (e.g. PVC `≤ 10Gi`, within total Space quota, or HTTP route targeting a healthy Service). | Provisioned immediately in Kubernetes; returns `claimName` or `accessUrl`. | **< 100ms (zero waiting)** |
| 🟡 **Yellow (TTL Lease)** | Temporary development/demo preview routes requiring time-bounded external exposure. | Auto-approved with a TTL lease (default `24h`). Background `LeaseSweeper` reclaims expired routes and TCP listeners automatically. | **Instant + auto-cleanup** |
| 🔴 **Red (Manual Gate)** | 1. Any non-`Dev` environment (`Test` / `Staging` / `Prod`);<br>2. TCP port exposures (`TCPRoute`);<br>3. Over-quota storage or Space quota increase requests. | Enters approval queue and dispatches HMAC-signed approval cards to Feishu, DingTalk, or WeCom; returns request ID and approver contact to the AI. | **Provisioned on approval** |

::: tip Automated Pre-Flight Validation
Even Green-tier HTTP routes verify that the target Kubernetes `Service` has ready `Endpoints` before creating an `HTTPRoute`, preventing dead or misconfigured routes from polluting your gateway.
:::

---

## 2. 100% Native Kubernetes Gateway API

Kubernetes Ingress is frozen in favor of **Gateway API**. KubeBerth is built natively on Gateway API with zero legacy Ingress fallback:

```text
GatewayClass (e.g., eg / Envoy Gateway)
   └── Gateway (cluster-managed 80/443 & governed TCP port pool)
         ├── HTTPRoute (gateway.networking.k8s.io/v1)        → Hostname-based HTTP/HTTPS routing
         └── TCPRoute  (gateway.networking.k8s.io/v1alpha2)  → Controlled TCP port forwarding
```

### Built-in Gateway Automation

1. **Managed TCP Listener Sync**: Approving a `TCPRoute` automatically allocates a free port from the cluster's governed pool, patches the `Gateway` listener spec, and creates the `TCPRoute` — cleaning both up upon expiration or deletion.
2. **Zero-DNS Wildcard Development**: Set your cluster's `Base Domain` to `<PUBLIC_IP>.nip.io` when a corporate wildcard DNS record is unavailable to generate working preview URLs immediately.
3. **Live Controller Status**: The Console's 4-layer topology inspects actual `status.parents[].conditions` directly from Kubernetes to verify that Envoy Gateway has accepted and resolved every route.

---

## 3. Enterprise IM Approval Integrations

Configure webhooks in **Approval Center → Notification Channels** (or via the `im-notifier` plugin) to deliver signed interactive alerts to **Feishu / Lark**, **DingTalk**, or **WeCom** for:

- 🔴 Pending Red-tier storage, route, and quota requests (with requester, Space, justification, and target Service health);
- 🚀 `Test → Prod` production release approval requests;
- ⚠️ Approval and rejection decision receipts.

Next: [Cursor, Claude Code & MCP Tutorial](./ai-workflow.md)
