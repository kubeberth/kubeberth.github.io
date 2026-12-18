# OpenAPI v1 and MCP reference

Use OpenAPI for scripts and MCP for tool discovery and calls from AI clients. Apply native Kubernetes manifests using the access pack's `kubeconfig.yaml` through the [guardrail proxy](../guide/guardrail-proxy.md).

**Typical workflow**

Check scope and permissions → inspect resources → submit a request → check status → use the approved resource

## Verify access

Set `KB_API` to your platform URL followed by `/openapi/v1` and supply `KB_TOKEN` locally from the access pack. Test with a read-only request. Keep the access pack, credentials and generated configuration out of version control.

```bash
curl -sS "$KB_API/space" -H "Authorization: Bearer $KB_TOKEN"
```

A successful request returns HTTP 200. Inspect `space.namespace`, `space.frozen` and `permissions.allowWrite`. Check `cluster.approvalPolicy` for resources requiring human approval.

## OpenAPI v1 endpoints

All paths below are relative to `/openapi/v1`. Use `Content-Type: application/json` for POST requests. Use a write-enabled grant for new requests and builds. Both operations are blocked in frozen spaces.

| Method and path | Purpose and response |
| --- | --- |
| `GET /space` | Space, cluster, team, quota, guardrails, approver, `allocated.volumes` and `allocated.routes` |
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
| `approved` | Use `request.claimName` or `request.accessUrl` and verify the workload or route. Check `request.expiresAt` for temporary leases |
| `rejected` | Read `request.rejectReason` |
| `expired` | The preview lease ended. Submit a new request if access is still needed |

### Start a source build

Bind a registry to the space. Replace the sample repository with a Git URL accessible to the cluster and submit this JSON to `POST /builds`. The current source version of `start_source_build` accepts the same fields.

```json
{
  "appName": "crm-api",
  "gitUrl": "https://git.example.com/team/crm-api.git",
  "gitRef": "main",
  "dockerfilePath": "Dockerfile",
  "imageTag": "v1.2.0"
}
```

A successful submission means the build has started. Use `build.id` with `GET /builds/{id}` to verify the build status and target image.

## MCP tools

Follow the [client setup guide](../guide/ai-workflow.md) to connect to `/mcp` on the platform. The server uses Streamable HTTP and JSON-RPC 2.0 and returns protocol version `2024-11-05` during initialization. Call `tools/list` to discover the tools available to the current grant. Expired and revoked grants return JSON-RPC error `-32001`.

### Six base tools

| Tool | Purpose |
| --- | --- |
| `get_space_context` | Inspect namespace, architecture, quota, guardrails, approval policy, registry and gateway settings |
| `inspect_space_resources` | Inspect workloads, Pods, Services, routes, PVCs and readiness |
| `diagnose_space` | Review issues, logs, events and Service endpoints |
| `list_vault_secrets` | Read Secret metadata in `secrets` |
| `list_resource_requests` | List space requests in `requests` |
| `get_request_status` | Provide `requestId` to check one request and its result |

### Five additional tools listed with AllowWrite

| Tool | Purpose |
| --- | --- |
| `request_storage` | Request storage with `volumeName` and `size` |
| `request_route` | Request an HTTP or TCP route with the parameters above, omitting `type` |
| `start_source_build` | Build an image from Git |
| `list_space_builds` | List builds in the space |
| `check_delivery_readiness` | Inspect hazards and `readyForHelmExport`, which requires zero hazards |

::: info Compatibility with v1.0.2
The v1.0.2 MCP build schema advertises `imageName` and `dockerfile`, which differ from the REST fields. Prefer the REST example above on that version. Include a reason for routes and a subdomain for HTTP. The REST and MCP resource request paths in v1.0.2 also differ in their write permission checks. Confirm the deployed version and grant policy.
:::

Continue to the [CLI reference](./cli.md).

## Explicit task audit (v1.1.0-rc.1, release candidate)

Supply a non-sensitive label matching `[A-Za-z0-9][A-Za-z0-9._-]{0,63}`. Never include prompts, credentials, personal information or business payloads. Labels do not classify an actor as AI; unlabelled historical records remain available.

OpenAPI `POST /requests` and `POST /builds` accept `X-KubeBerth-Task-ID`. Every MCP tool accepts optional `arguments.taskId`; write tools forward it to OpenAPI. Conflicting header and argument values are rejected. Read tools accept the label without creating a mutation timeline. The Kubernetes proxy also accepts a separate `kubeberth-task/<id>` User-Agent product; malformed or conflicting labels return 400.

Native kubectl has no general `--user-agent` flag. Use the controlled server path with the existing access-pack authentication and CA. Set `KUBEBERTH_PROXY_URL` to the credential-free `https://platform/k8s-proxy/cluster-id` and `TASK_ID` to a non-sensitive label:

```bash
kubectl --kubeconfig="$KUBEBERTH_KUBECONFIG" \
  --server="$KUBEBERTH_PROXY_URL/tasks/$TASK_ID" \
  -n "$SPACE_NAMESPACE" create configmap audit-check --from-literal=check=ok
```

The proxy removes `/tasks/<taskId>` before forwarding. The ordinary `create` command is covered by an actual kubectl regression. `--raw` ignores the server path prefix; use an HTTP client supporting explicit headers for raw API calls. Do not disable TLS verification or place credentials in URLs.

Console APIs use `/api/v1` and existing login sessions. Admin/ops may read audit; leads are restricted to their own team. Developer/QA roles cannot access task audit. `GET /audit` and `/audit/export` accept `taskId`, `tokenId` (credential record ID, never its value), `spaceId`, and existing filters. `GET /audit/task` requires all three: `spaceId`, `tokenId`, `taskId`. Tasks join only within the same Space, issuing credential and label, with team/member checks. Same-name tasks from different members or credentials remain separate.

Details return `items` (proxy/reuse audit), `timeline` (minimal request/build projections), `auditLimit: 500`, and `buildLimit: 100`. Timeline kinds are `request`, `approval`, `lease_expiry`, and `build`, with actual record `id`, `status`, `actor`, `createdAt`. Submission status is `submitted`, with a separate request `currentStatus`. Approval uses the recorded `reviewedAt` and decision. A real elapsed `expiresAt` produces `lease_elapsed_not_reclamation`, which does not prove resource reclamation. Missing timestamps do not generate events. Build state is a snapshot at the persisted `updatedAt`, not an invented history of build steps.

Identical resource requests still deduplicate. Reuse responses contain `reused: true`, the actual `requestId` and the current `taskId`. The original request and approval keep their ownership. The current task gets a separate audit with `verb: reuse`, `resource: requests`, and the actual request ID as `name`; it does not inherit the original approval. Timeline projections omit reason text, repository URLs and raw build errors.

Task fields are optional additions to existing JSON payloads; no DDL migration is required. SQLite/MySQL/PostgreSQL share the serialization path. SQLite reopen and legacy-record compatibility are tested; task-specific live MySQL/PostgreSQL integration is not established by this report. Separately, isolated dual-Store request/approval concurrency passed three consecutive runs each on PostgreSQL and MySQL 8.4; this does not cover task persistence or full-platform database deployment. See [bounded evidence](../guide/compatibility.md#integration-evidence). Label/credential filters scan authorized historical payloads before applying the result limit. The page lists up to 200 matching operations; task details return up to 500 audits and use the latest 100 Space builds on SQL. Cross-credential merging, a complete immutable approval history and resource-reclamation evidence are outside this contract.
