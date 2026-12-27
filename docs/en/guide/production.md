# Manage production applications

KubeBerth is currently in public beta and active preview evolution (with no GA release yet). Rehearse approvals, restarts, and configuration recovery on an isolated cluster first, and maintain independent backups of your application databases and persistent volumes.

The console **left sidebar no longer has a standalone Production menu** — production and non-production spaces are unified under **Spaces** (`#/spaces`, with environment filtering; legacy `#/production` links redirect automatically to `#/spaces?env=__prod__` or the target space). During an incident, open the protected space directly under **Spaces** to inspect live topology, workload health, warning events, container logs, and recent release activity even when local coding agents are offline. Always confirm the team, cluster, space, and workload name before acting.

## Which spaces are protected

KubeBerth protects a space as production (displaying the **Protected · AI write blocked** badge) whenever any of the following applies:

- A release track binds the space as its production target (including before the first deployment).
- A Platform Admin or Operator sets **Environment** to **Production** under **Spaces → Governance → Guardrails & Quota** and saves.
- The space resides on a cluster marked as a production cluster (setting space environment to development does not override cluster-level protection).

A development cluster can host protected production spaces. Including `prod` in a space name alone does not trigger protection. An additional write lock operates independently of environment detection — verify the protection basis before unbinding a release track, and explicitly mark the space as **Production** first if it must remain protected.

Protected spaces block direct workload writes through the tool guardrail proxy, skip scheduled auto-sleep, and prevent pausing the entire space; previously issued tool grants are re-evaluated against current space protection (only Platform Admins/Ops can issue `readonly` inspection grants on production spaces). Permitted resource requests require human approval, while additional write locks may block submission altogether. Independent cluster credentials and external pipelines remain governed by their own systems.

## Check live state after deployment

Open the protected space under **Spaces** and verify state across its tabs:

| Where to look | What you can confirm | What to check separately |
| --- | --- | --- |
| Overview (Workbench) / Release track | Live release version on the track, QA sign-off, and production apply time | Exact running container images and per-Pod readiness |
| Spaces → Overview | Dependency topology, **Service checks** (ready backend IPs and operator observations per Service), and **Production activity** | Real client reachability and critical business read/write flows |
| Spaces → Workloads / Diagnose | Desired/ready replicas and images for `Deployment` / `StatefulSet`, Warning events, and Pod logs | External DB/middleware dependencies and causal link to recent changes |
| Spaces → Governance → Snapshots | Snapshot timestamp, object count, and preview scope before restoring | Independent database/PVC backups and resources created after the snapshot |

Even when Pods report Ready, test the service from an actual caller. Gateway routes can exist before backends are healthy; if telemetry collection fails, restore visibility before concluding a rollout succeeded.

### Check Service backends and record an observation {#service-checks}

Inside a protected space, open **Overview** and inspect the **Service checks** card for each Service (a label selector mismatch can leave a Service with zero backends even when all workload replicas are Ready):

- Ready backend counts come from deduplicated ready IPs in Kubernetes `Endpoints`. If you see **No ready backends**, click **Diagnostics** to inspect Pods, Service selectors, ports, and readiness probes.
- Selectorless Services, `ExternalName` Services, and Services with `publishNotReadyAddresses` enabled report **Backend status unknown**; collection errors show **Service data unavailable**. Verify those paths independently rather than assuming zero or healthy traffic.

1. Test a critical business operation from an actual caller (`kubectl port-forward` exercises only a single selected Pod; KubeBerth does not generate synthetic business traffic).
2. A Platform Admin or Operator clicks **Record result** next to the Service and selects **Tested and passed** or **Report an issue** (recording a pass requires at least one ready backend; Team Admins have read visibility).
3. Confirm **Operator verified** or **Reported issue** along with the actor and timestamp. Recording an observation writes an audit entry without mutating cluster resources. Review recent events under **Production activity** or filter **Audit Log** (`#/audit`) as a Platform Admin.

Each observation binds to the Service and Endpoints versions observed at check time. Whenever either changes, older records stay in the audit trail while the live badge resets to **Awaiting verification** for a fresh check. If **History unavailable** appears, inspect the audit service first.

## Execute or request a production change

Initiating a rolling restart, replica scale, or managed YAML edit inside a protected space (**Workloads**, **Network**, or **Storage & Config**) automatically opens **Production preview**:

1. **Review the blast radius and quota pre-check**: Check affected objects, current vs. target replicas, or line-by-line YAML Diff, along with cluster capacity, rollout strategy, and single-replica downtime risks. In beta.6, production mutations run a quota pre-check and return `409 Conflict` when steady-state demand exceeds the space quota — expand the quota or lower limits before re-previewing. KubeBerth also checks for known external controllers or HPA ownership — if an external GitOps controller manages the object, make changes in that source system instead.
2. **Provide an audited reason and submit by role**: Enter the purpose or ticket ID (never include secrets, raw logs, or sensitive prompts):
   - **Platform Admins & Ops (`admin` / `ops`)**: Review the preview and confirm execution directly (managed YAML edits/deletes automatically capture a pre-change configuration snapshot).
   - **Team Admins (`lead`)**: Submit a change request for their team's space and share the request ID with a Platform Admin or Operator, who opens the item in **Approvals → Manual Queue** (`#/approvals`), verifies the live preview, enters a review reason, and approves execution (if quota shrinks before approval and triggers `409`, the cluster stays untouched and you can re-approve after expanding quota).
3. **Replay and concurrency protection**: Previews bind to the target object's revision. If cluster state changes before submission or approval, execution stops and prompts you to **Preview again**. While a release track has a `deploying` rollout in progress, manual production mutations on that space also return `409 Conflict`. On timeouts or uncertain outcomes, inspect **Workloads** and **Audit Log** before retrying.
4. **Audit follow-up**: Platform Admins and Operators verify actor, timestamp, reason, and outcome in **Audit Log** (`#/audit`); Team Admins review team history under **Spaces → Governance → Activity** and **Approvals → All Requests**.

## Understand snapshot restore limits (not a full rollback)

To restore saved space configuration, open **Spaces → Governance → Snapshots** (or choose **Restore pre-snapshot** on a live release in **Releases**), preview the affected objects, and supply an audited reason.

::: warning Configuration restore is not a full system rollback
- A space snapshot restore operates across the space and **reapplies only the `Deployment`, `StatefulSet`, `Service`, and `ConfigMap` manifests recorded in that snapshot** (no snapshot may exist prior to the first deployment).
- Snapshots **do not restore application databases, PVC volume data, Secret values, or gateway routes**, and **do not delete resources created after the snapshot**.
- Multi-object Kubernetes updates are not atomic; if a restore fails midway, inspect which objects updated, check database migration state, and test client reachability before deciding next steps. See [Compatibility and deployment checks](./compatibility.md).
:::

## Releases vs. manual production operations

Deliver new application versions through [QA sign-off and production approval in Releases](./releases.md). Use the reviewed preview workflow on this page for emergency restarts, scaling, or configuration snapshot restores. Neither path requires granting AI coding agents write access to production.
