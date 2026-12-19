# Manage production applications

**v0.1.0-beta.1** is a beta. Rehearse approval, restarts and recovery on an isolated cluster. Verify independent backups of the application and its persistent data.

When someone reports a production issue, open **Production** and check the team, cluster and space. Administrators and operators select **Manage applications**. Team leads select **View and request changes**. On-call staff can inspect running pods, diagnostics, logs and recent releases even when the local coding assistant is offline. Verify the workload name before acting.

## Which spaces are protected

KubeBerth treats a space as a production space if any of the following conditions apply.

- A release track uses the space as its production target. Protection starts before the first deployment.
- An administrator or operator opens the target space in **Spaces**, goes to **Guardrails & Quota**, sets **Environment** to **Production** and selects **Save Settings**.
- The cluster is marked as a production cluster. Setting the space to development leaves cluster-level protection in place.

A development cluster can host a production target. Including `prod` in a space name does not trigger protection. An additional write lock applies independently of the environment. Check **Protected by** before removing a release track binding. To keep the space protected, explicitly set its environment to **Production** first.

KubeBerth blocks direct workload changes through the tool proxy in protected spaces, skips scheduled sleep and prevents users from pausing the entire space directly. It checks previously issued tool grants against the current target. Resource requests that are still allowed require manual approval. An additional write lock may prevent submission. Follow the on-screen guidance to ask your team lead to request a change or use **Releases**. Separate cluster credentials and external pipelines remain under the control of their respective systems.

## Check the live state after deployment

| Where to look | What you can confirm | What to check separately |
| --- | --- | --- |
| Overview → Delivery progress | Check the version and production stage for the selected track. **Last production activity** in the Production list shows the latest outcome and time for linked tracks. | Which images are running and whether the pods are ready |
| Production → Runtime | Current images and desired, ready, updated and available replica counts for each Deployment or StatefulSet | External dependencies and critical application workflows |
| Events & logs | Warning events and Service endpoints in the space, plus logs for the selected pod | Whether the change caused the events |
| Restore | Snapshot time, object count and the scope of a proposed restore | Database and volume backups, plus resources created since the change |

Even when the pods look healthy, test the application endpoint from an actual client. Other entry points may exist even if no routes are listed. Installed gateway resources alone cannot confirm external access. If data collection fails, restore visibility before drawing conclusions. Missing values are unknown and should never be treated as zero.

## Execute or request a change

1. Confirm the target workload in **Runtime**. For a rolling restart, select **Preview restart**. To scale the workload, enter at least 1 under **Target replicas** and select **Preview scaling**.
2. Review the affected objects and replica counts in **Production preview**. Check available capacity, the update strategy and the risk of downtime with a single replica. KubeBerth checks for known external controllers and autoscalers that manage the workload. If another system controls writes to the application, make the change in that system.
3. Enter the purpose or a related ticket reference in **Reason for change (audited)**. Omit credentials, raw logs and user prompts.
   - An administrator or operator making a change directly checks the preview and selects **Confirm execution**.
   - As a team lead, select **Request change** in a space belonging to your team. Use **Review history** to track the request. Give the request ID and review notes to an administrator or operator.
   - An administrator or operator finds the change in **Approvals → Manual Queue** and selects **Preview and review**. Check the requester, target, scope and current state. Enter a reason and select **Approve and execute**.
4. If the target objects or request parameters differ from the preview, stop and select **Preview again**. Reject expired requests so the requester can check the current state and submit a new request. If an operation times out or the outcome is unclear, check **Runtime** and **Audit Log** before retrying.
5. In **Audit Log**, filter by space and action. Verify who performed the action, when, why and with what result. Check each stage separately, from request acceptance and configuration changes through replica readiness and application testing. You can return to the production space after switching pages or closing the window.

## Check the scope before restoring configuration

Select **Restore → Review restore scope**. Check the objects in the snapshot and give a reason. Administrators and operators select **Confirm execution**. Team leads select **Request change**. A restore applies to the entire space and may affect several applications. KubeBerth reapplies only the Deployments, StatefulSets, Services and ConfigMaps in the snapshot. A restore requires valid configuration. There may be no snapshots before the first deployment.

Snapshots exclude databases, volume data, Secrets and gateway routes. Restoring a snapshot leaves resources created after deployment in place. Updates across multiple objects are not guaranteed to be atomic. If a restore fails partway through, check which objects changed, the state of database migrations and whether clients can reach the application before deciding whether to continue. See [environment compatibility](./compatibility.md) for platform requirements.

## Releases and production operations

To deploy a new version, follow the [testing and production approval process](./releases.md). To restart or scale a workload or restore an existing configuration, use the manual change process on this page. Neither workflow requires granting the coding assistant write access to production.
