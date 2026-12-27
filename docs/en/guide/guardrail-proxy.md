# Guardrail proxy and 403 responses

An assistant can deploy workloads with the `kubeconfig.yaml` in its access pack. When a guardrail blocks a managed resource, the proxy explains why and can suggest a request workflow.

**A typical storage request**

Direct PVC creation → 403 response → storage request → policy or human approval → workload mounts the approved claim


A [production target](./production.md) cannot receive direct tool writes, even with a previously issued development grant. A team lead may request an approved change. Use the release workflow to deliver tested versions. The space response includes `productionReasons` and `directWritesRestricted`, independent of the grant's original permission flags.

## What the proxy checks

With an access pack, `kubectl` connects to KubeBerth at `/k8s-proxy/{clusterID}`. The proxy forwards allowed operations to the Kubernetes API server. Independent credentials that connect directly to the cluster are outside this path.

1. **Identity and scope.** The proxy checks validity, expiry, revocation, cluster and namespace. Writes, deletes, container execution, port forwarding and Secret access have separate permissions.
2. **Production lock and resource policy.** A frozen space blocks create, update, patch, delete and `exec`. The proxy evaluates resource types and verbs and inspects relevant fields in JSON and YAML bodies.
3. **Cluster authorization.** Kubernetes Impersonation gives each grant its own identity backed by a separate namespaced `Role` and `RoleBinding`.

::: tip Protect the access pack
Prefer HTTPS and check certificate verification settings. HTTP compatibility mode includes credentials in the proxy URL. Keep full URLs, configuration files and raw access logs private.
:::

## Space guardrails

These four controls are enabled by default. Read `space.guardrails` from `GET /openapi/v1/space` to check the active settings.

| Setting | What it blocks | Recommended action |
| --- | --- | --- |
| `blockDirectPvc` | Direct PVC creation or updates | Request storage and use the returned claim name |
| `blockDirectExposure` | Direct changes to Ingress, Gateway, HTTPRoute, TCPRoute or TLSRoute, and NodePort or LoadBalancer Services | Use a ClusterIP Service and request a route |
| `blockHostPath` | Host directory mounts in Pods and common workloads | Use managed storage |
| `blockStatefulDelete` | Deleting a PVC or StatefulSet | Ask an administrator to review the impact and backups |

The proxy also checks Pods and common workloads for high-risk settings such as `privileged`, `hostNetwork`, `hostPID` and `hostIPC`.

## Optional workload restrictions

Administrators can allowlist Secret and ServiceAccount names or disable ServiceAccount automount per space. Empty enabled allowlists deny all corresponding references; an omitted account is checked as `default`. With these rules enabled, use complete native manifests with `kubectl create` or `kubectl replace`. PATCH and server-side apply are rejected when the proxy cannot safely inspect retained fields. See [control scope](./control-scope.md) for supported workloads and egress behavior.

## Request storage after a 403 {#storage-example}

Suppose a development space grants write access and blocks direct PVC creation. Applying a PVC manifest through the proxy returns HTTP 403. This example shows the Kubernetes `Status` response with an illustrative domain.

```json
{
  "kind": "Status",
  "apiVersion": "v1",
  "status": "Failure",
  "code": 403,
  "message": "KubeBerth guardrail: direct PersistentVolumeClaim creation is disabled in this Space. Request managed storage via POST https://kb.example.com/openapi/v1/requests with {\"type\":\"storage\",\"volumeName\":\"<name>\",\"size\":\"20Gi\",\"reason\":\"...\"} and mount the approved claimName."
}
```

Read `message` first. Contact the administrator if the grant lacks permission or the space is frozen. If the message suggests a storage request, use either the `request_storage` tool or the command below. Adjust the size to the workload.

Set `KB_API` to your platform URL followed by `/openapi/v1` and supply `KB_TOKEN` locally from the access pack. **This command submits a request and provisions storage on approval.**

```bash
curl -sS "$KB_API/requests" \
  -H "Authorization: Bearer $KB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"storage","volumeName":"pg-data","size":"5Gi","reason":"PostgreSQL data for development"}'
```

When the size satisfies the policy, quota is available and provisioning succeeds, an auto-approved response includes these fields.

```json
{
  "status": "approved",
  "riskTier": "green",
  "nextAction": "ready_to_use",
  "request": {
    "id": "req-0123456789",
    "autoApproved": true,
    "claimName": "pg-data"
  }
}
```

- **Approved.** Set `volumes[].persistentVolumeClaim.claimName` in the Pod spec to the returned `request.claimName`. Apply the workload and use `inspect_space_resources` to verify PVC binding and Pod readiness.
- **Pending.** Pass `request.id` to `get_request_status` or query `GET /openapi/v1/requests/{id}`. Wait for approval and avoid duplicate submissions.
- **Rejected.** Read `request.rejectReason` before revising the request.

## Request an external route

If the proxy blocks a `NodePort` or `HTTPRoute`, keep the `ClusterIP` Service. Use `kubectl port-forward` for local testing if permitted. For public HTTP traffic, check that a gateway is enabled and use `request_route` with the Service name, port, subdomain and reason.

After approval, test the application at `request.accessUrl`. See the [OpenAPI and MCP reference](../reference/openapi-mcp.md) for parameters.

## Auditing and resource ownership

Open **Spaces → Governance → Activity** (or the global **Audit Log** `#/audit` as a Platform Admin / Operator) to inspect writes, deletes, container execution, port forwarding and denied operations. Events identify the member, grant, resource, action, response status and duration. Proxy denials also record the reason.

![Global Audit Log view (beta.6 sample data)](/media/console/en/audit.webp)

*Beta 6 sample data: filter by source, outcome, or time range to trace guardrail 403 reasons, approval execution outcomes, and production change ownership.*

KubeBerth attributes successful creates and updates of named resources to the acting member. The console supports CSV export. Extensions can integrate custom policies and audit systems through `ProxyMiddleware` and `AuditSink`.

Continue to [Secret references and log redaction](./secret-vault.md).
