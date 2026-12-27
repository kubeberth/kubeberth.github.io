# OpenAPI v1 and MCP reference

This reference covers OpenAPI / MCP in KubeBerth **v0.1.0-beta.6**. Check your installed version with `kubeberth version`.

Use OpenAPI for scripts and MCP for tool discovery and calls from AI clients. Apply native Kubernetes manifests using the access pack's `kubeconfig.yaml` through the [guardrail proxy](../guide/guardrail-proxy.md).

**Typical workflow**

Check scope and permissions → inspect resources → submit a request → check status → use the approved resource

## Verify access

Set `KB_API` to your platform URL followed by `/openapi/v1` and supply `KB_TOKEN` locally from the access pack. Test with a read-only request. Keep the access pack, credentials and generated configuration out of version control.

```bash
curl -sS "$KB_API/space" -H "Authorization: Bearer $KB_TOKEN"
```

A successful request returns HTTP 200. Check `space.namespace`, `permissions.allowWrite` and `space.directWritesRestricted`. If direct writes are restricted, inspect `space.frozen` and `space.productionReasons`. Resource requests also follow `cluster.approvalPolicy` and the approval requirements for production spaces.

## OpenAPI v1 endpoints

All paths below are relative to `/openapi/v1`. Use `Content-Type: application/json` for POST requests. Use a write-enabled grant for new requests and builds. Both operations are blocked in frozen spaces.

| Method and path | Purpose and response |
| --- | --- |
| `GET /space` | Space, cluster, team, quota, guardrails, approver, `aiKit` summary (beta.6), `allocated.volumes` and `allocated.routes` |
| `GET /ai-kit` | **(Beta 6)** Fetch the space team's bound Skills, credential-free `mcpTemplateJson`, `kitHash`, and rules-only sync archive (`syncPackB64`) with zero private credentials |
| `GET /space/diagnose` | Unhealthy Pods, recent logs, Warning events and Service endpoint health. See [redaction coverage](../guide/secret-vault.md) |
| `GET /secrets` | Secret metadata in `items`, omitting values |
| `POST /requests` | Request storage, a route, a quota change or an emergency NodePort |
| `GET /requests` | Space requests in `items`. Supports `?status=pending` |
| `GET /requests/{id}` | `status`, `riskTier`, `nextAction` and the detailed `request` |
| `POST /builds` | Start an in-cluster Kaniko build and return `build` |
| `GET /builds` | Space builds in `items` |
| `GET /builds/{id}` | `build` and `logs` |
| `GET /readiness` | Delivery checks. `ready` means no errors. Also inspect `warningCount` and `hazards` |

### Submit and track resource requests

This sample body for `POST /requests` requests an HTTP route. Enable a gateway on the cluster first. Use the Service port for `servicePort`. Add `leaseHours` to request a temporary preview.

```json
{
  "type": "route",
  "protocol": "http",
  "serviceName": "crm-api",
  "servicePort": 8080,
  "subdomain": "crm-dev",
  "reason": "Preview the CRM API"
}
```

- `route` requires the Service name, port and reason. HTTP also requires `subdomain`. TCP uses `protocol: "tcp"` and requires manual approval.
- `storage` uses `volumeName` and `size`. See the [storage request and response example](../guide/guardrail-proxy.md).
- `quota` requires at least one of `cpuLimit`, `memoryLimit`, `storageLimit` or `maxPods` in `targetQuota`.
- `nodeport` requires emergency NodePort support, `serviceName`, `servicePort` and `reason`.

New requests return HTTP 201. A duplicate pending request may return HTTP 200 and the existing record. Use `status` to decide what to do next.

| Status | Next step |
| --- | --- |
| `pending` | Save `request.id` and poll `GET /requests/{id}` or `get_request_status` |
| `approved` | Request approved and dispatched: use `request.claimName` or `request.accessUrl` and verify workload or route readiness in the space. Check `request.expiresAt` for temporary leases |
| `rejected` | Read `request.rejectReason` |
| `expired` | The preview lease ended. Submit a new request if access is still needed |

### Start a source build

Maintain container registries under **Platform Settings → Registries** and bind one to the space. Replace the sample repository with a Git URL accessible to the cluster and submit this JSON to `POST /builds`. `start_source_build` accepts the same fields. The example uses `imageTag` for the application image tag.

```json
{
  "appName": "crm-api",
  "gitUrl": "https://git.example.com/team/crm-api.git",
  "gitRef": "main",
  "dockerfilePath": "Dockerfile",
  "imageTag": "demo-20261219"
}
```

A successful submission means the build has started. Use `build.id` with `GET /builds/{id}` to verify the build status and target image.

## MCP tools

Follow the [client setup guide](../guide/ai-workflow.md) to configure a trusted client. Send JSON-RPC 2.0 requests to `/mcp` over Streamable HTTP. For remote access, use HTTPS and configure the MCP client to trust the platform certificate separately.

1. Call `initialize` with the space grant from the access pack. The server negotiates the protocol version with the client. It supports `2024-11-05`, `2025-03-26`, `2025-06-18` and `2025-11-25`. If you send the `MCP-Protocol-Version` header on subsequent requests, use the negotiated version. An unsupported header value returns HTTP 400.
2. Call `tools/list` to see the tools available to the grant. Start with `get_space_context` and check `member`, `space`, `namespace`, `permissions` and `directWritesRestricted`. The grant identifies the member. An invalid, revoked or expired grant or a disabled member account returns JSON-RPC error `-32001`.
3. After `tools/call`, check `result.isError` and the returned content. If the outcome of a write is unclear, check the original request or build before retrying.

If the client sends an `Origin` header, its scheme, host and port must match the configured public URL. A mismatch returns HTTP 403.

### Eight read-only base tools

Listed for every active space grant, including `readonly` (note: in released `v0.1.0-beta.3`, `list_space_builds` and `check_delivery_readiness` required `AllowWrite`; beta.6 exposes them as read-only base tools):

| Tool | Purpose |
| --- | --- |
| `get_space_context` | Inspect namespace, architecture, quota, guardrails, approval policy, registry and gateway settings |
| `inspect_space_resources` | Inspect workloads, Pods, Services, routes, PVCs and readiness |
| `diagnose_space` | Review issues, logs, events and Service endpoints |
| `list_vault_secrets` | Read Secret metadata in `secrets` (never plaintext values) |
| `list_resource_requests` | List space requests in `requests` |
| `list_space_builds` | List in-cluster Kaniko source builds in the space |
| `check_delivery_readiness` | Inspect delivery hazards and pre-promotion warnings |
| `get_request_status` | Provide `requestId` to check one request and its result |

### Three additional tools listed with AllowWrite

| Tool | Purpose |
| --- | --- |
| `request_storage` | Request managed storage with `volumeName` and `size` |
| `request_route` | Request an HTTP or TCP route with the parameters above, omitting `type` |
| `start_source_build` | Trigger an in-cluster Kaniko image build from Git |

::: info Route requests
Include a reason with each route request. HTTP routes also require a subdomain.
:::

Continue to the [CLI reference](./cli.md).

<span id="explicit-task-audit-v1-1-0-stable-release"></span>

## Explicit task audit {#task-audit}

Supply a non-sensitive label matching `[A-Za-z0-9][A-Za-z0-9._-]{0,63}`. Never include prompts, credentials, personal information or business payloads. Labels do not classify an actor as AI; unlabelled historical records remain available.

OpenAPI `POST /requests` and `POST /builds` accept `X-KubeBerth-Task-ID`. Every MCP tool accepts an optional `arguments.taskId`. If you also send the header, the two values must match. You can use the task ID to find audit records for both read and write calls. Write tools also forward the ID to OpenAPI. The Kubernetes proxy also accepts a separate `kubeberth-task/<id>` User-Agent product; malformed or conflicting labels return 400.

In the audit log, `source: mcp` identifies the channel. The member and task ID alone cannot establish which person or assistant made the call. A write tool records a start status of `102`, followed by the result under the same `requestId`. A tool status of `200` means the tool returned. Check the request, build or application outcome separately. MCP audit entries omit tool arguments, response bodies and prompts.

Native kubectl has no general `--user-agent` flag. Use the controlled server path with the existing access-pack authentication and CA. Set `KUBEBERTH_PROXY_URL` to the credential-free `https://platform/k8s-proxy/cluster-id` and `TASK_ID` to a non-sensitive label:

```bash
kubectl --kubeconfig="$KUBEBERTH_KUBECONFIG" \
  --server="$KUBEBERTH_PROXY_URL/tasks/$TASK_ID" \
  -n "$SPACE_NAMESPACE" create configmap audit-check --from-literal=check=ok
```

The proxy removes `/tasks/<taskId>` before forwarding. `--raw` ignores the server path prefix; use an HTTP client supporting explicit headers for raw API calls. Do not disable TLS verification or place credentials in URLs.

Console APIs use `/api/v1` and existing login sessions. Platform Admins and Operators (`admin` / `ops`) can open the global **Audit Log** (`#/audit`) in the left sidebar; Team Admins (`lead`) are scoped to their own team via `/api/v1/audit` (and inspect team space activity in **Spaces → Governance → Activity**). Regular member roles cannot access task audit endpoints. `GET /audit` and `/audit/export` accept `taskId`, `tokenId` (credential record ID, never its value), `spaceId`, and existing filters. `GET /audit/task` requires all three: `spaceId`, `tokenId`, `taskId`. Tasks join only within the same Space, issuing credential and label, with team/member checks. Same-name tasks from different members or credentials remain separate.

Details return `items` (audit records for proxy operations, MCP tool calls and request reuse), `timeline` (minimal request/build projections), `auditLimit: 500`, and `buildLimit: 100`. Timeline kinds are `request`, `approval`, `lease_expiry`, and `build`, with actual record `id`, `status`, `actor`, `createdAt`. Submission status is `submitted`, with a separate request `currentStatus`. Approval uses the recorded `reviewedAt` and decision. A real elapsed `expiresAt` produces `lease_elapsed_not_reclamation`, which does not prove resource reclamation. Missing timestamps do not generate events. Build state is a snapshot at the persisted `updatedAt`, not an invented history of build steps.

Identical resource requests still deduplicate. Reuse responses contain `reused: true`, the actual `requestId` and the current `taskId`. The original request and approval keep their ownership. The current task gets a separate audit with `verb: reuse`, `resource: requests`, and the actual request ID as `name`; it does not inherit the original approval. Timeline projections omit reason text, repository URLs and raw build errors.

Task labels are stored with the request, build or audit record. Records without labels remain unassociated. Audit lists and exports apply filters before limiting results. Large histories may take longer to scan. Lists return at most 200 matching audit events. Task details return at most 500 and use the 100 most recent builds in the space. These views do not merge credentials or provide an immutable history of every build step. See the [scope of environment verification](../guide/compatibility.md#integration-evidence).
