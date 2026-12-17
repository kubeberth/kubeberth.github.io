# OpenAPI v1 & MCP Specification

Every **AI Access Pack** Bearer token authenticates consistently across all three KubeBerth interfaces:

1. **Scoped K8s Guardrail Proxy**: `/k8s-proxy/{clusterID}/t/{token}/*` (embedded in `kubeconfig.yaml`)
2. **AI Self-Service OpenAPI**: `/openapi/v1/*` (standard REST JSON)
3. **Streamable HTTP MCP Server**: `/mcp` (JSON-RPC 2.0, protocol `2024-11-05`)

Pass `Authorization: Bearer <KUBEBERTH_TOKEN>` on every HTTP request.

---

## 1. OpenAPI v1 Endpoints

| Method & Path | Description |
|---|---|
| `GET /openapi/v1/space` | Returns authorized Space quotas, cluster CPU arch, 4 guardrails, frozen/sleeping state, default registry, base domain, and approver contact |
| `GET /openapi/v1/space/diagnose` | Aggregated diagnostics: unhealthy Pods (`CrashLoopBackOff` / `ImagePullBackOff` / `OOMKilled` / `Pending`), Warning Events, **redacted** last 50 log lines, and Service endpoints |
| `GET /openapi/v1/secrets` | Blind Secret Vault metadata (**Secret names and key names only — never plaintext values**) |
| `POST /openapi/v1/requests` | Submit `storage`, `route` (`http` / `tcp`), or `quota` requests (Green/Yellow auto-provision; Red returns request ID and approver contact) |
| `GET /openapi/v1/requests` | List all resource requests in the current Space |
| `GET /openapi/v1/requests/{id}` | Poll a specific request for `claimName`, `accessUrl`, or rejection reason |
| `POST /openapi/v1/builds` | Trigger an in-cluster Kaniko source-to-image build (zero local Docker required) |
| `GET /openapi/v1/builds` | List Kaniko builds in the current Space |
| `GET /openapi/v1/builds/{id}` | Inspect build status and logs |
| `GET /openapi/v1/readiness` | Pre-delivery compliance audit (`:latest` tags, `hostPath`, missing probes, stateful PVC checks) |

### Example: `POST /openapi/v1/requests`

**Storage request:**

```json
{
  "type": "storage",
  "volumeName": "pg-data",
  "size": "10Gi",
  "reason": "PostgreSQL persistence for crm-dev"
}
```

**Native Gateway API HTTP route request:**

```json
{
  "type": "route",
  "protocol": "http",
  "serviceName": "crm-api",
  "servicePort": 8080,
  "subdomain": "crm-dev",
  "reason": "Expose dev preview API"
}
```

---

## 2. Streamable HTTP MCP Server (`/mcp`)

### Client Configuration (Cursor / Claude Code)

```json
{
  "mcpServers": {
    "kubeberth": {
      "url": "https://kb.yourcompany.com/mcp",
      "headers": {
        "Authorization": "Bearer <KUBEBERTH_TOKEN>"
      }
    }
  }
}
```

### Built-in MCP Tools (`tools/list`)

| Tool Name | Permission | Purpose |
|---|---|---|
| `get_space_context` | Read | Retrieve Space quotas, cluster arch, guardrails, frozen/sleeping state, Gateway status, bound registry, and approver contact |
| `inspect_space_resources` | Read | List live Deployments, Pods, Services, Gateway routes, PVCs, and readiness |
| `diagnose_space` | Read | Aggregate unhealthy Pods, redacted crash logs, Warning Events, and Service health |
| `list_vault_secrets` | Read | List Vault Secret names and key names without exposing plaintext values |
| `list_resource_requests` | Read | List pending, auto-approved, approved, and rejected requests |
| `list_space_builds` | `AllowWrite` | List in-cluster Kaniko builds |
| `check_delivery_readiness` | `AllowWrite` | Run pre-delivery compliance checks |

::: info Dynamic Tool Scoping
`tools/list` dynamically filters tools based on the caller token's permissions (`AllowWrite`). Expired or revoked tokens are immediately rejected with JSON-RPC error `-32001`.
:::

Next: [CLI Reference](./cli.md)
