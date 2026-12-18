# Three approval tiers and Gateway API

A 5Gi storage request and a 20Gi request in the same space can take different paths. With a 10Gi automatic approval limit and enough quota, KubeBerth can create the smaller PVC automatically. The larger request goes to a reviewer.

**Submit a request → Check cluster policy → Provision or wait for review → Verify the resource**

## Which requests need review?

Before using `POST /openapi/v1/requests`, use an access pack with write permission and check that the space is unfrozen. The default policy requires human review on non-Dev **clusters**. Administrators can change this setting. The following examples assume a Dev cluster.

| Tier | Typical request | Action |
|---|---|---|
| Green `green` | Storage within both the automatic limit and available quota, or a healthy service with a simple subdomain when HTTP auto-approval is enabled | Try to provision immediately |
| Yellow `yellow` | HTTP preview on a simple subdomain with positive `leaseHours`, or a service awaiting readiness with HTTP auto-approval and a default lease enabled | Try to create a temporary route and schedule cleanup after expiry |
| Red `red` | Larger storage, quota changes, TCP routes, custom domains containing dots or permitted emergency NodePort requests | Queue for human review |

Failed automatic provisioning sends the request to manual review. The cluster still needs sufficient quota, storage or gateway resources to fulfill an approved request. [Production deployments](./releases.md) use a separate release track and always require review.

## Example 1 · Track a storage request {#storage-example}

Suppose the automatic limit is 10Gi and an AI assistant uses `request_storage` to request 20Gi. The equivalent OpenAPI request body is shown below.

```json
{
  "type": "storage",
  "volumeName": "pg-data",
  "size": "20Gi",
  "reason": "PostgreSQL development database"
}
```

A successful first submission includes the fields below. Use `riskTier` for the review path and `status` for the current outcome.

```json
{
  "riskTier": "red",
  "status": "pending",
  "nextAction": "wait_for_approval",
  "request": { "id": "req-0123456789" }
}
```

This local console screenshot uses the sample data above. Check the space, claim name and size before approving.

![Pending 20Gi request for pg-data in the Approvals view with Approve and Reject actions](./review-en.webp)

1. Contact the reviewer listed in `approver`. Reviewers can inspect the reason and approve or reject the request in **Approvals**.
2. Pass the actual `request.id` to `get_request_status` or call `GET /openapi/v1/requests/{id}`. Avoid resubmitting while the request is pending.
3. Once `approved`, reference `request.claimName` in the workload and verify PVC binding and Pod readiness. For a `rejected` request, check `request.rejectReason`.

See the [guardrail walkthrough](./guardrail-proxy.md) for a green-tier storage example.

## Example 2 · Publish a two-hour HTTP preview

Enable a gateway plugin, check that the `crm` Service on port `80` is safe to share, and point the preview domain to the gateway. Set `KB_API` locally to the platform URL plus `/openapi/v1` and `KB_TOKEN` to the access pack authorization value.

**This command requests external access. Approval can make the service publicly reachable.**

```bash
curl -sS "$KB_API/requests" \
  -H "Authorization: Bearer $KB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"route","protocol":"http","serviceName":"crm","servicePort":80,"subdomain":"crm-preview","leaseHours":2,"reason":"QA preview"}'
```

After a successful yellow-tier request, check `request.accessUrl` and `request.expiresAt`. The default lease is 24 hours and policy may cap explicit durations. KubeBerth scans for expired leases every five minutes. Verify that the external endpoint closes after expiry.

## Check routing and notifications

- **HTTP** uses `HTTPRoute` (`v1`) for hostname routing. Check DNS, the gateway port and the route's `Accepted` and `ResolvedRefs` conditions, then test the returned URL. A route can exist before its backend is ready.
- **TCP** uses `TCPRoute` (`v1alpha2`). By default, KubeBerth allocates a port from the port pool and updates the gateway listener on approval. The HTTP preview lease rules apply only to HTTP.
- **Notifications** can go to Feishu, DingTalk or WeCom. Set up and test a webhook under **Approvals → Notification Channels**. Check the current decision in Approvals at any time.

Continue to [using Cursor, Claude Code and MCP](./ai-workflow.md).
