# Guardrail Proxy & Self-Correction Protocol

Giving AI coding assistants direct access to Kubernetes creates an engineering tension: **read-only credentials cannot ship software, while unrestricted write access invites rogue storage, unintended external exposure, and accidental data loss.**

KubeBerth resolves this through a zero-intrusion **Guardrail API Proxy**. AI agents keep using standard `kubectl` and native Kubernetes YAML, while every API request passes through per-token isolation, payload inspection, Production Freeze checks, and self-correcting guidance.

---

## 1. Request Pipeline & Per-Token RBAC Isolation

Every AI Access Pack embeds a scoped `kubeconfig.yaml` routed through KubeBerth:

```text
/k8s-proxy/{clusterID}/t/{token}/*
```

Each incoming request passes through five defense-in-depth checks:

1. **Token Verification**: Validates token hash, checks revocation status (1-click offboarding), and enforces expiration timestamps.
2. **Hard Namespace Boundary**: Rejects any request targeting a namespace outside the token's assigned Space, including cluster-scoped namespace listing.
3. **Production Lock (`Frozen`)**: When enabled on a Space, blocks all `create`, `update`, `patch`, `delete`, and `exec` mutations immediately.
4. **Structured Payload Inspection**: Decodes JSON, YAML, or Protobuf payloads to enforce the four toggleable Space Guardrails.
5. **Per-Token Kubernetes Impersonation**: Provisions an isolated namespace `Role`/`RoleBinding` per token and forwards upstream requests using Kubernetes `Impersonate-User`, preventing permission collisions between teammates sharing a Space.

---

## 2. Four Toggleable Space Guardrails

All four guardrails are enabled by default and can be toggled independently per Space:

| Guardrail | Blocked Operations | Risk Mitigated |
|---|---|---|
| **Block Direct PVC** (`BlockDirectPVC`) | `POST/PUT/PATCH persistentvolumeclaims` | Prevents unapproved volume sprawl, disk exhaustion, and unexpected cloud storage bills. |
| **Block Direct Exposure** (`BlockDirectExposure`) | `Ingress`, `Gateway`, `HTTPRoute`, `TCPRoute`, `TLSRoute`, plus `NodePort` / `LoadBalancer` Services | Prevents bypassing centralized Gateway API routing, hostname conflicts, or rogue cloud LBs. |
| **Block `hostPath` Mounts** (`BlockHostPath`) | Any `Pod`, `Deployment`, `StatefulSet`, `DaemonSet`, `Job`, or `CronJob` referencing `hostPath` | Prevents container escapes and mounting sensitive host paths (`/etc`, Docker sockets). |
| **Block Stateful Deletes** (`BlockStatefulDelete`) | `DELETE persistentvolumeclaims` and `DELETE statefulsets` | Prevents AI agents from wiping databases while trying to "reset" a failing deployment. |

---

## 3. Structured `403` Self-Correction Protocol

Standard Kubernetes RBAC returns an opaque denial that leaves AI agents retrying blindly or stalling. KubeBerth returns a standard Kubernetes `Status` payload (`HTTP 403`) embedding the exact OpenAPI endpoint and JSON request schema required to proceed compliantly.

### Example A: AI Attempts Direct PVC Creation

```bash
$ kubectl apply -f postgres-pvc.yaml
```

Actual response returned by the KubeBerth proxy:

```json
{
  "kind": "Status",
  "apiVersion": "v1",
  "status": "Failure",
  "code": 403,
  "message": "KubeBerth guardrail: direct PersistentVolumeClaim creation is disabled in this Space. Request managed storage via POST https://kb.yourcompany.com/openapi/v1/requests with {\"type\":\"storage\",\"volumeName\":\"<name>\",\"size\":\"20Gi\",\"reason\":\"...\"} and mount the approved claimName."
}
```

Cursor or Claude Code reads the `kubectl` stderr message and automatically issues the compliant OpenAPI request:

```bash
$ curl -X POST https://kb.yourcompany.com/openapi/v1/requests \
  -H "Authorization: Bearer $KUBEBERTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "storage",
    "volumeName": "pg-data",
    "size": "10Gi",
    "reason": "PostgreSQL persistence for crm-dev"
  }'
```

When the request satisfies Dev green-tier rules, KubeBerth provisions the PVC in milliseconds:

```json
{
  "id": "req-8f2a9c",
  "status": "auto_approved",
  "tier": "green",
  "claimName": "kb-crm-dev-pg-data"
}
```

The AI agent mounts `claimName: kb-crm-dev-pg-data` in its `StatefulSet` without human intervention, while the platform tracks quota consumption and resource ownership automatically.

### Example B: AI Attempts Direct `NodePort` Service Creation

```text
Error from server (Forbidden): KubeBerth guardrail: direct NodePort/LoadBalancer Service creation is disabled in this Space. Create a ClusterIP Service, use `kubectl port-forward` for local self-testing, and request managed external exposure via POST https://kb.yourcompany.com/openapi/v1/requests with {"type":"route","protocol":"http|tcp","serviceName":"<svc>","servicePort":80,"reason":"..."}.
```

---

## 4. Audit Trail & Resource Attribution

Every mutating call, `exec`, `port-forward`, and blocked `403` passes through an asynchronous side-channel recorder:

- **Per-Resource Attribution**: Tracks exactly which member and token created or last updated every Deployment, Service, and ConfigMap (searchable in the Console and exportable to CSV).
- **Zero Latency Impact**: Audit logging runs out-of-band without blocking `kubectl` streams.
- **Extensible Hooks**: Supports webhook-based `ProxyMiddleware` and `AuditSink` plugins for custom enterprise admission policies and SIEM streaming.

Next: [Blind Secret Vault & Log Redaction](./secret-vault.md)
