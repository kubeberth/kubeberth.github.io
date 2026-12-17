# Why KubeBerth

If your team uses **Cursor, Claude Code, Antigravity, or internal AI coding agents** to build and deploy workloads on Kubernetes, this page helps you decide in 2 minutes whether **KubeBerth solves your exact operational concerns**.

---

## Five Real Problems Blocking AI-to-Kubernetes Adoption

| Your Concern | Why Existing Approaches Fall Short | How KubeBerth Solves It |
|---|---|---|
| **1. Giving AI a `kubeconfig` risks rogue mutations or data loss** | Standard Kubernetes RBAC cannot cleanly allow Deployment writes while blocking `NodePort`, `hostPath`, or accidental `StatefulSet` deletions — and a raw `403` simply stalls the AI agent. | The [Guardrail API Proxy](./guardrail-proxy.md) enforces per-token Impersonation and returns structured `403` responses with exact OpenAPI payloads, enabling AI agents to self-correct automatically. |
| **2. Database passwords and API keys leak into external LLMs** | Granting `Secret` read access or running raw `kubectl logs` pushes plaintext credentials directly into LLM context windows. | The [Blind Secret Vault](./secret-vault.md) blocks all direct Secret reads, exposes key names only for `secretKeyRef` wiring, and automatically redacts vaulted values (`***REDACTED***`) in diagnostic logs. |
| **3. Hard to balance fast Dev iteration with safe Prod delivery** | Strict manual tickets kill AI velocity; permissive clusters expose staging and production to drift and outages. | [Tri-Color Approvals](./tri-color-approvals.md) auto-approve compliant Dev requests in 0s, expire preview routes via TTL leases, and gate Test/Prod via IM approvals — paired with [Immutable Releases](./releases.md) and Production Lock. |
| **4. Onboarding 50–200 developers manually does not scale** | Hand-crafting namespaces, RoleBindings, and kubeconfigs per developer breaks down quickly, and offboarding leaves stale credentials behind. | [Space Templates & Self-Service Portal](./admin-handbook.md) let members claim guarded sandboxes via `/portal` or `kubeberth login`, delegate team approvals to `lead`s, and revoke all tokens in 1 click on offboarding. |
| **5. You do not want a heavy PaaS control plane or vendor lock-in** | Traditional PaaS platforms require dozens of pods, external databases, and proprietary app abstractions that cannot be exported cleanly. | Ships as a single static Go binary (`CGO_ENABLED=0`, `< 0.5s` start) with embedded SQLite, preserves 100% standard Kubernetes manifests, and exports white-box Helm v3 Charts. |

---

## Comparison Matrix

| Dimension | Raw `kubectl` + RBAC | Traditional Heavy PaaS | Pure GitOps (Argo CD / Flux) | **KubeBerth** |
|---|---|---|---|---|
| **Primary Role** | Low-level CLI | UI-driven application platform | Declarative Git sync engine | **AI-era Kubernetes governance & delivery plane** |
| **AI Tool Integration** | Raw `kubectl` only; no self-correction | Web forms break AI coding loops | Slow PR/CI feedback loops during dev | **Scoped `kubeconfig` + OpenAPI v1 + Streamable HTTP MCP** |
| **LLM Secret Protection** | None (Secrets & logs leak plaintext) | Not designed for AI blind-reference | Requires external secret tools; logs still leak | **Built-in Blind Vault + automatic `***REDACTED***` logs** |
| **Traffic Routing** | Manual CRD & controller management | Often tied to legacy Ingress | Manual Gateway YAML authoring | **100% native Gateway API (`HTTPRoute` / `TCPRoute`)** |
| **Dev → Prod Promotion** | Manual manifest copy & drift | Proprietary bundle formats | Strong Prod sync; lacks Dev sandbox governance | **Digest-locked releases, Prod Freeze, 10s rollback & Helm v3** |
| **Works With Argo CD?** | Complementary | Competing | Production GitOps specialist | **Complementary**: govern AI Dev in KubeBerth, export Helm to GitOps |

---

## Honest Scope Boundaries

To help you evaluate objectively, here is what KubeBerth intentionally **does not** try to replace:

- **Not a multi-master cluster lifecycle manager**: `kubeberth init-cluster` bootstraps single-node `k3s` + Envoy Gateway hosts quickly, while large HA production clusters should remain managed by EKS, GKE, AKS, ACK, or RKE2 and attached to KubeBerth.
- **Not a long-term observability stack**: KubeBerth includes lightweight metrics sampling for quota visibility and instant AI diagnostics; keep Prometheus / VictoriaMetrics / Grafana for long-term alerting and retention.
- **Zero proprietary app lock-in**: Every Deployment, Service, Gateway route, and exported Helm Chart is standard Kubernetes YAML that runs independently of KubeBerth.

Next: [Quickstart & Installation](./quickstart.md) · [Deep Dive: Guardrail Proxy](./guardrail-proxy.md)
