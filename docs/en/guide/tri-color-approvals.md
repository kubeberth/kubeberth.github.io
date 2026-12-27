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

Failed automatic provisioning sends the request to manual review. The cluster still needs sufficient quota, storage or gateway resources to fulfill an approved request. Team leads can review resource requests for their team’s non-production spaces. Administrators or operators review requests for production resources, [production releases](./releases.md) and [production changes](./production.md).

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

The screenshot below shows the pending review queue in **Approvals → Manual Queue**. Verify the requester, target space, version or resource spec, and any pre-check notices before deciding.

![Approvals manual queue view (beta.6 sample data)](/media/console/en/approvals.webp)

*Beta 6 sample data: approved production releases enter `executing` while replicas roll out, then settle to `approved` or `failed`. When quota exceeds target space limits, approval is blocked while Cancel and Reject remain available.*

1. Record the `request.id`. Use the contact details in `approver` to send the reviewer the ID, target space and purpose. The reviewer finds the ID in **Approvals → Manual Queue** and checks the applicant, space, claim name and capacity.
2. To grant the request, select **Approve**, check the storage class and provisioning method, then select **Approve & Provision**. To return it for changes, choose **Reject**, enter the reason and select **Confirm Reject**.
3. As the requester, pass the actual `request.id` to `get_request_status` or call `GET /openapi/v1/requests/{id}`. Avoid resubmitting while the request is pending. Once `approved`, reference `request.claimName` in the workload and verify PVC binding and Pod readiness. If `rejected`, read `request.rejectReason`.
4. In **Approvals → All Requests**, expand **View timeline** to review the decision and execution result. An administrator or operator can select **Check resource status** on the approved storage request to check whether the claim is bound.

See the [guardrail walkthrough](./guardrail-proxy.md) for a green-tier storage example.

## Example 2 · Publish a two-hour HTTP preview

First enable the gateway under **Clusters → Cluster Components** and initialize the default Gateway, check that the `crm` Service on port `80` is safe to share, and point the preview domain to the gateway. Set `KB_API` locally to the platform URL plus `/openapi/v1` and `KB_TOKEN` to the access pack authorization value.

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
- **Notifications** can go to Feishu, DingTalk or WeCom. Configure a channel under **Approvals → Notification Channels**, select **Send Test** and confirm receipt in the group. Check the decision in **All Requests**.

Continue to [using Cursor, Claude Code and MCP](./ai-workflow.md).
